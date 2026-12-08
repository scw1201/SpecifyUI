"""Fetch and verify the pinned reference PNGs for the release cohort."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import io
import json
from pathlib import Path
from urllib.request import urlopen

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
MAC_ARIAL = Path("/System/Library/Fonts/Supplemental/Arial.ttf")


def verify_reference(payload, expected, identifier, *, rgb_hash=None, size=None):
    if hashlib.sha256(payload).hexdigest() == expected:
        return
    if rgb_hash:
        with Image.open(io.BytesIO(payload)) as image:
            if image.size == size and hashlib.sha256(image.convert("RGB").tobytes()).hexdigest() == rgb_hash:
                return
    raise ValueError(f"Reference checksum mismatch for {identifier}")


def store_reference(target, payload, expected, identifier, **verification):
    verify_reference(payload, expected, identifier, **verification)
    if not target.is_file():
        target.parent.mkdir(parents=True, exist_ok=True)
        temporary = target.with_suffix(".tmp")
        temporary.write_bytes(payload)
        temporary.replace(target)


def prepare(case, source_dir):
    target = ROOT / case["reference"]
    if target.is_file():
        payload = target.read_bytes()
    elif source_dir:
        payload = (source_dir / target.name).read_bytes()
    else:
        with urlopen(case["source_uri"], timeout=60) as stream:
            payload = stream.read()
    store_reference(target, payload, case["sha256"], case["case_id"])


def registry_model_input(case, source, font_path):
    target = ROOT / case["model_reference"]
    if target.is_file():
        payload = target.read_bytes()
    elif source:
        payload = source.read_bytes()
    else:
        with Image.open(ROOT / case["reference"]) as reference:
            image = reference.convert("RGB")
        draw = ImageDraw.Draw(image)
        font = ImageFont.truetype(str(font_path), 14)
        replacements = [
            ((1018, 398, 1238, 435), ["Registered Agent"]),
            ((1018, 445, 1238, 525), ["Street address on file", "City", "CO 80000"]),
            ((347, 690, 1249, 839), [
                "This public record lists a registered business and its status with the Secretary of State. The company details appear above.",
                "The record includes the date of registration, the current company status, and the type of business entity on file.",
                "A registered agent is listed for the business. The current mailing address is available in the official public record.",
                "The filing history includes annual reports and changes to the business registration. See the transactions below for details.",
                "Use the information in this registry to find the original filing and review changes to the recorded company details.",
                "The map and nearby businesses appear in their own sections farther down the page.",
            ]),
        ]
        for box, lines in replacements:
            draw.rectangle(box, fill="white")
            draw.multiline_text((box[0] + 8, box[1] + 7), "\n".join(lines), fill="#666666", font=font, spacing=7)
        stream = io.BytesIO()
        image.save(stream, format="PNG")
        payload = stream.getvalue()
    store_reference(target, payload, case["model_reference_sha256"], "the redacted model input",
                    rgb_hash=case["model_reference_rgb_sha256"], size=(case["width"], case["height"]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, help="Read the pinned PNGs from a local mirror")
    parser.add_argument("--case", action="append", default=[])
    parser.add_argument("--model-input", type=Path, help="Read the archived redacted model-input PNG")
    parser.add_argument("--redaction-font", type=Path, default=MAC_ARIAL, help="Arial TTF used for the archived redaction")
    args = parser.parse_args()
    cases = json.loads((ROOT / "manifest.json").read_text())["cases"]
    if set(args.case) - {case["case_id"] for case in cases}:
        parser.error("Case IDs must belong to the released dataset.")
    selected = [case for case in cases if not args.case or case["case_id"] in args.case]
    with ThreadPoolExecutor(max_workers=4) as executor:
        for future in [executor.submit(prepare, case, args.source_dir) for case in selected]:
            future.result()
    for case in selected:
        if "model_reference" in case:
            try:
                registry_model_input(case, args.model_input, args.redaction_font)
            except (OSError, ValueError) as error:
                parser.error(f"{error}. Use --model-input to supply the checksum-verified redacted PNG.")
    print(f"Verified {len(selected)} reference PNGs")


if __name__ == "__main__":
    main()
