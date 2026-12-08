"""Reconstruct static public benchmark screenshots from shared SPEC facts."""

import json
import math
from pathlib import Path
import re
import subprocess
import sys

from jsonschema import Draft202012Validator, ValidationError
from PIL import Image


ROOT = Path(__file__).resolve().parent
CALL = ROOT.parent / "model_call.py"
SCHEMA = ROOT / "spec.schema.json"
VISION_TOKENS = 10000
CODE_TOKENS = 10000

FIELD_NAMES = {
    "Layout_Structure": "Layout structure",
    "Color_System": "Color system",
    "Shape_Language": "Shape language",
    "Usage_Scenario": "Usage scenario",
    "Section_Name": "Section name",
    "Data_Section_Id": "Section identifier",
    "Section_Position_on_Page": "Section position on the page",
    "Component_Layout_in_Section": "Component layout in the section",
    "Component_Type": "Component type",
    "Data_Component_Id": "Component identifier",
    "Function": "Function and visible content",
    "Component_Layout_Style": "Component layout and style",
}


def dump(path, value):
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")
    temp.replace(path)


def decode(path):
    raw = path.read_text().strip()
    fence = chr(96) * 3
    block = re.fullmatch(fence + r"[^\n]*\n(.*?)\n?" + fence, raw, re.S)
    return (block[1] if block else raw).strip()


def response(output, prompt, cap, images=()):
    meta = output.with_suffix(".response.json")
    if not (output.is_file() and meta.is_file()):
        args = [sys.executable, str(CALL), "--max-tokens", str(cap), "-o", str(output)]
        for image in images:
            args.extend(["-i", str(image)])
        result = subprocess.run(
            [*args, "-"], input=prompt, text=True, capture_output=True, timeout=535, cwd=ROOT,
        )
        output.with_suffix(".log").write_text(result.stdout + result.stderr)
        if result.returncode or not meta.is_file():
            raise RuntimeError(f"gateway failed for {output.name} ({result.returncode})")
    data = json.loads(meta.read_text())
    if data["finish_reason"] != "stop":
        raise RuntimeError(f"{output.name} finished with {data['finish_reason']!r}")
    return decode(output)


def design_fields(value):
    return "; ".join(f"{FIELD_NAMES[k]}: {v}" for k, v in value.items() if k in FIELD_NAMES)


def describe_color(data):
    return data if isinstance(data, str) else "; ".join(f"{name}: {value}" for name, value in data.items())


def linearize(spec):
    lines = [design_fields(spec["UI_Design_Specification"])]
    for index, section in enumerate(spec["Page_Composition"]["Sections"], 1):
        lines.append(f"Section {index}. {design_fields(section)}. Colors: {describe_color(section['Color_Scheme'])}")
        for number, component in enumerate(section["Contained_Components"], 1):
            lines.append(f"Component {number} in section {index}. {design_fields(component)}. Colors: {describe_color(component['Color_Scheme'])}")
    return "\n".join(lines)


def visual_inputs(case, directory):
    reference = ROOT / case["reference"]
    if case["height"] <= 1320:
        return [reference], ["Original reference screenshot"]
    images = directory / "vision_inputs"
    images.mkdir(exist_ok=True)
    with Image.open(reference) as img:
        img = img.convert("RGB")
        overview = img.copy()
        overview.thumbnail((1280, 1450), Image.Resampling.LANCZOS)
        overview_path = images / "overview.png"
        overview.save(overview_path)
        paths, labels = [overview_path], ["Image 1 is the scaled full-page overview."]
        tiles = math.ceil(img.height / 1050)
        for index in range(tiles):
            top = max(0, round(index * img.height / tiles) - 56)
            bottom = min(img.height, round((index + 1) * img.height / tiles) + 56)
            path = images / f"detail-{index+1}.png"
            img.crop((0, top, img.width, bottom)).save(path)
            paths.append(path)
            labels.append(f"Image {index+2} is the full-width crop y={top} to {bottom} of the original.")
    return paths, labels


def read_instance(raw, schema):
    spec = json.loads(raw)
    if isinstance(spec, dict) and spec.get("$schema") in (schema["$schema"], schema["$schema"] + "#"):
        del spec["$schema"]
    return spec


def validate_instance(spec, schema):
    Draft202012Validator(schema).validate(spec)
    sections = spec["Page_Composition"]["Sections"]
    if not sections:
        raise ValueError("Empty extracted section list")
    return sections


def save_instance(case_id, directory, spec, sections):
    (directory / "plain-description.txt").write_text(linearize(spec) + "\n")
    dump(directory / "shared.spec.json", spec)
    (directory / "extraction.failure.json").unlink(missing_ok=True)
    print(f"{case_id} extracted {len(sections)} regions", flush=True)
    return spec



def normalize_format(spec):
    """Preserve visual facts while fixing schema field types and misplaced ID keys."""
    changes = []
    global_fields = spec["UI_Design_Specification"]
    colors = global_fields["Color_System"]
    if isinstance(colors, dict) and colors and all(isinstance(value, str) for value in colors.values()):
        global_fields["Color_System"] = describe_color(colors)
        changes.append("Formatted Color_System mapping as its role/value descriptions")
    for index, section in enumerate(spec["Page_Composition"]["Sections"], 1):
        if "Data_Section_Id" not in section and "Data_Component_Id" in section:
            section["Data_Section_Id"] = section.pop("Data_Component_Id")
            changes.append(f"Used the section ID key for section {index}")
        normalize_color_lists(section, f"section {index}", changes)
        for number, component in enumerate(section["Contained_Components"], 1):
            if "Data_Component_Id" not in component and "Data_Section_Id" in component:
                component["Data_Component_Id"] = component.pop("Data_Section_Id")
                changes.append(f"Used the component ID key for component {number} in section {index}")
            normalize_color_lists(component, f"component {number} in section {index}", changes)
    return changes


def normalize_color_lists(item, location, changes):
    colors = item.get("Color_Scheme")
    if not isinstance(colors, dict):
        return
    for role, value in colors.items():
        if isinstance(value, list) and value and all(isinstance(color, str) for color in value):
            colors[role] = ", ".join(value)
            changes.append(f"Formatted the color list for {role} in {location}")


def recover_format(case, directory):
    schema = json.loads(SCHEMA.read_text())
    for attempt in (2, 1):
        raw = directory / f"vision-{attempt}.raw"
        meta = raw.with_suffix(".response.json")
        if not raw.exists() or not meta.exists() or json.loads(meta.read_text())["finish_reason"] != "stop":
            continue
        try:
            spec = read_instance(decode(raw), schema)
            changes = normalize_format(spec)
            sections = validate_instance(spec, schema)
        except (ValueError, ValidationError, KeyError, TypeError):
            continue
        dump(directory / "vision-format-recovery.json", {"source_attempt": attempt, "changes": changes})
        return save_instance(case["case_id"], directory, spec, sections)
    raise ValueError("No saved extraction passed schema validation after format normalization")

