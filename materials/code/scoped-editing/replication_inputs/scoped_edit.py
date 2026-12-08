"""Prompts and validated edit records for the public-source paired run."""
import json
import re


def current_state(baseline):
    visible = {key: node for key, node in baseline["nodes"].items()
               if node and node["num"] == 1}
    by_serial = {node["ancestors"][0]: key for key, node in visible.items()}
    unnamed = {}

    def sibling_group(node):
        if len(node["ancestors"]) == 1:
            return "$root"
        serial = node["ancestors"][1]
        if serial in by_serial:
            return by_serial[serial]
        return unnamed.setdefault(serial, f"$group-{len(unnamed)+1}")

    return {
        key: {
            "parent": next((by_serial[n] for n in node["ancestors"][1:] if n in by_serial), None),
            "siblingGroup": sibling_group(node),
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
{"op":"relocate","node":"existing child","from":"source region","after":"preceding region or null","before":"following region or null"}
siblingGroup identifies an actual shared DOM parent, including unnamed parents. Use stack for intact sibling blocks: for example, to move the full controls block after a sibling list at page level, use {"op":"stack","owner":null,"members":["list","controls"],"gapPx":null}. Move the existing component invocations intact. Use relocate when the requested node must leave an existing named ancestor; from must be that actual ancestor in the DOM parent chain. After and before are placement anchors, with at least one present. A nearby heading is not an owner merely because it precedes the node. With no specified vertical gap set gapPx to null. Include only nodes participating in the target relationship. Set retain to an object mapping preserved DOM IDs to "fixed" (position and internals unchanged) or "flow" (may shift intact). Do not freeze an edited container's internals. Use raw IDs from DOM facts, without selectors, at-signs or extra prefixes."""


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
    for index, operation in enumerate(operations, 1):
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
            if members_valid(members) and (gap is None or gap_valid(gap)):
                if owner is None and len({state[child]["siblingGroup"] for child in members}) == 1:
                    continue
                if named(owner) and all(inside(owner, child) for child in members):
                    continue
        if kind == "relocate" and set(operation) == {"op", "node", "from", "after", "before"}:
            moving, source, prior, following = (operation[key] for key in ("node", "from", "after", "before"))
            peers = [peer for peer in (prior, following) if peer is not None]
            if named(moving) and (not named(source) or not inside(source, moving)):
                group = state[moving]["siblingGroup"]
                siblings = [peer for peer in peers if named(peer) and state[peer]["siblingGroup"] == group]
                hint = (f" {moving!r} and {', '.join(map(repr,siblings))} share an immediate parent; "
                        "a whole-block reorder uses stack, with owner null at page level."
                        if siblings else "")
                raise ValueError(f"Operation {index}: {source!r} does not contain {moving!r}. "
                                 f"Its nearest named ancestor is {state[moving]['parent']!r}.{hint}")
            if (named(moving) and named(source) and peers and all(map(named, peers))
                    and len(set([moving,*peers])) == len(peers)+1
                    and all(not inside(source, peer) for peer in peers)):
                continue
        raise ValueError(f"Operation {index}: invalid {kind!r} fields, anchor or ownership")
    return plan


def compiled_layout(plan):
    rules = {}
    for index, operation in enumerate(plan["operations"], 1):
        kind, gap = operation["op"], operation.get("gapPx")
        if kind not in ("split","stack") or gap is None:
            continue
        slot = "columns" if kind=="split" else "stack"
        selector = f'[data-spec-layout="{slot}-{index}"]'
        members = ",".join(f'{selector}>[data-spec="{key}"]' for key in operation["members"])
        if kind=="split":
            first, second = operation["tracks"]
            rules[index] = (
                f"{selector}{{display:grid;grid-template-columns:minmax(0,{first}) minmax(0,{second});"
                f"column-gap:{gap}px;align-items:start}}\n"
                f"{members}{{box-sizing:border-box;min-width:0;margin-inline:0;max-width:100%;"
                "align-self:start!important;margin-block-start:0!important}"
            )
        else:
            rules[index] = (
                f"{selector}{{display:grid;grid-template-columns:minmax(0,1fr);row-gap:{gap}px}}\n"
                f"{members}{{min-width:0;margin-block:0!important}}"
            )
    return rules


def code_prompt(task, state, source, styles, arm, plan, rules):
    serialized = plan if arm == "prompt" else json.dumps(plan, ensure_ascii=False)
    guidance = (
        'For each compiled record N, put data-spec-layout="columns-N" (split) or '
        'data-spec-layout="stack-N" (vertical stack with explicit gap) on the dedicated parent '
        'whose direct children are the measured data-spec boxes in the requested DOM order. '
        'Reuse an existing parent if it contains only the affected units. Keep other siblings '
        'outside that wrapper and avoid inline geometry overrides. The CSS controls the gap '
        'and cancels target margins that conflict with explicit border-box alignment.\n\n'
        + "\n".join(rules.values()) if rules else ""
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
