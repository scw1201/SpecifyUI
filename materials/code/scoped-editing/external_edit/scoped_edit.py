"""Prompts and validated edit records for the public-source paired run."""
import json
import re


def current_state(baseline):
    visible = {key: node for key, node in baseline["nodes"].items()
               if node and node["num"] == 1}
    by_serial = {node["ancestors"][0]: key for key, node in visible.items()}
    return {
        key: {
            "parent": next((by_serial[n] for n in node["ancestors"][1:] if n in by_serial), None),
            "box": [round(node[metric], 1) for metric in ("x", "y", "width", "height")],
            "display": baseline["signatures"][key]["style"][0],
        }
        for key in baseline["domOrder"] if (node := visible.get(key))
    }


def task_text(task):
    return "\n".join(f"{label}\n{task[key]}" for label, key in (
        ("编辑指令", "instruction"), ("允许联动", "allowed"), ("必须保留", "protected"),
    ))


SCOPE = """The original React implementation is authoritative. Apply the smallest edit that satisfies the request. Keep unrelated children, state, events, data and styles. Move intact subtrees where valid. If a node crosses a component boundary, preserve its lexical bindings, form association, keyed state-reset behavior and event handling. Permission to reflow only allows intact downstream motion. Judge widths by border boxes and leave all other spacing and styles intact."""
SCHEMA = """Return one JSON object with fields "operations" and "retain". Use only these operation records:
{"op":"split","members":["left","right"],"tracks":["2fr","1fr"],"gapPx":24}
{"op":"stack","owner":"existing owner or null for a page-wide stack","members":["first","second"],"gapPx":12}
{"op":"relocate","node":"existing child","from":"source region","after":"preceding region","before":"following region"}
Use stack for ordered regions or siblings, not relocation out of an owner. With no specified vertical gap set gapPx to null. Include only nodes participating in the target relationship. Set retain to an object mapping preserved DOM IDs to "fixed" (position and internals unchanged) or "flow" (may shift intact). Do not invent IDs or add free-text fields. Use raw IDs from DOM facts, without selectors, at-signs or extra prefixes."""


def plan_prompt(task, state, source, styles, arm):
    format_rule = SCHEMA if arm == "spec" else (
        "Return a concise plain-language plan. Identify the exact DOM IDs, local owners, "
        "sibling order, relative placement, gap and outer dimensions as needed. Identify "
        "the untouched or flow-only regions and behavior to preserve. No JSON, code or tools."
    )
    return (f"Plan one incremental React layout edit. Do not use tools.\n{SCOPE}\n{format_rule}"
            f"\n\n{task_text(task)}\n\nCurrent DOM facts in document order\n"
            + json.dumps(state, ensure_ascii=False) + f"\n\nOriginal React JSX\n{source}"
            f"\n\nOriginal fixture CSS\n{styles}")


def validate_plan(raw, state, arm):
    if arm == "prompt":
        if not raw.strip():
            raise ValueError("Empty prose plan")
        return raw

    def named(value):
        return isinstance(value, str) and value in state

    def inside(owner, child):
        parent = state[child]["parent"]
        while parent:
            if owner == parent:
                return True
            parent = state[parent]["parent"]
        return False

    def members_valid(members):
        return (isinstance(members, list) and len(members) >= 2 and all(map(named, members))
                and len(set(members)) == len(members)
                and not any(inside(a, b) for a in members for b in members if a != b))

    def gap_valid(gap):
        return type(gap) is int and 0 <= gap <= 256

    plan = json.loads(raw)
    if not isinstance(plan, dict) or set(plan) != {"operations", "retain"}:
        raise ValueError("Expected operations and retain")
    operations, retain = plan["operations"], plan["retain"]
    if not isinstance(operations, list) or not operations:
        raise ValueError("Expected at least one operation")
    if not isinstance(retain, dict) or not all(
        named(key) and value in ("fixed", "flow") for key, value in retain.items()
    ):
        raise ValueError("Retain must map known anchors to fixed or flow")
    for operation in operations:
        if not isinstance(operation, dict):
            raise ValueError("Invalid operation record")
        kind = operation.get("op")
        if kind == "split" and set(operation) == {"op", "members", "tracks", "gapPx"}:
            members, tracks = operation["members"], operation["tracks"]
            if (members_valid(members) and len(members) == 2 and isinstance(tracks, list)
                    and len(tracks) == 2 and all(isinstance(t, str) and re.fullmatch(r"[1-9][0-9]*(?:\.[0-9]+)?fr", t) for t in tracks)
                    and gap_valid(operation["gapPx"])):
                continue
        if kind == "stack" and set(operation) == {"op", "owner", "members", "gapPx"}:
            owner, members, gap = operation["owner"], operation["members"], operation["gapPx"]
            if (members_valid(members) and (gap is None or gap_valid(gap)) and (
                owner is None or named(owner) and all(inside(owner, child) for child in members)
            )):
                continue
        if kind == "relocate" and set(operation) == {"op", "node", "from", "after", "before"}:
            moving, source, prior, following = (operation[key] for key in ("node", "from", "after", "before"))
            if (all(map(named, (moving, source, prior, following))) and len({moving, prior, following}) == 3
                    and inside(source, moving) and not inside(source, prior) and not inside(source, following)):
                continue
        raise ValueError(f"Invalid {kind!r} operation, anchor or original ownership")
    return plan


def compiled_columns(plan):
    rules = {}
    for index, operation in enumerate(plan["operations"], 1):
        if operation["op"] != "split":
            continue
        first, second = operation["tracks"]
        selector = f'[data-spec-layout="columns-{index}"]'
        rules[index] = (
            f"{selector}{{display:grid;grid-template-columns:minmax(0,{first}) minmax(0,{second});"
            f"column-gap:{operation['gapPx']}px;align-items:start}}\n"
            f"{selector}>*{{box-sizing:border-box;min-width:0;margin-inline:0;max-width:100%}}"
        )
    return rules


def code_prompt(task, state, source, styles, arm, plan, columns):
    serialized = plan if arm == "prompt" else json.dumps(plan, ensure_ascii=False)
    guidance = (
        'For each split record N, attach data-spec-layout="columns-N" to the real common grid '
        'wrapping the two measured outer boxes. The supplied CSS defines track widths and gap. '
        'Do not override the compiled grid geometry. Correct only local style conflicts.\n\n'
        + "\n".join(columns.values()) if columns else ""
    )
    return (
        f"Implement one incremental React edit.\n{SCOPE}\n"
        "Return only JSON with replacements: [{old,new}, ...] (each old substring occurs "
        "exactly once when replaced), or a jsx field containing the updated module with a default "
        "export. Do not use tools or request external assets. Honor the user requirement if "
        "the plan omits something. The original fixture CSS below is already loaded.\n\n"
        f"{task_text(task)}\n\nPlan\n{serialized}\n\n{guidance}\n\nCurrent DOM facts in document order\n"
        + json.dumps(state, ensure_ascii=False) + f"\n\nOriginal React JSX\n{source}"
        f"\n\nOriginal fixture CSS\n{styles}"
    )
