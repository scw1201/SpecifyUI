"""Validate ordered edit operations using the effects of earlier placements."""

import json
import re

from scoped_edit import SCHEMA, plan_prompt as base_prompt, validate_plan as base_validate


def plan_prompt(task, state, source, styles, arm):
    prompt = base_prompt(task, state, source, styles, arm)
    if arm == "prompt":
        return prompt
    guidance = (
        " Operations execute in the listed order. If a later stack includes a node that has "
        "just been relocated, validate sibling membership in the planned DOM after that relocation. "
        "When both placement anchors are present, they must share an immediate parent."
    )
    return prompt.replace(SCHEMA,SCHEMA+guidance,1)


def validate_plan(raw, state, arm):
    if arm == "prompt":
        return base_validate(raw,state,arm)
    original = json.loads(raw)
    if (not isinstance(original,dict) or set(original)!={"operations","retain"} or
            not isinstance(original["operations"],list) or not original["operations"]):
        return base_validate(raw,state,arm)
    working = {key:dict(info) for key,info in state.items()}
    for index,operation in enumerate(original["operations"],1):
        record = {"operations":[operation],"retain":original["retain"]}
        try:
            base_validate(json.dumps(record),working,arm)
        except ValueError as error:
            diagnostic = re.sub(r"^Operation 1: ", "", str(error))
            raise ValueError(f"Operation {index}: {diagnostic}") from error
        if operation["op"]!="relocate":
            continue
        anchors = [working[key] for key in (operation["before"],operation["after"]) if key is not None]
        placements = {(anchor["parent"],anchor["siblingGroup"]) for anchor in anchors}
        if len(placements)!=1:
            raise ValueError(f"Operation {index}: placement anchors do not share an immediate parent")
        (destination,) = placements
        destination_parent, destination_group = destination
        node = operation["node"]
        parent = destination_parent
        while parent:
            if parent==node:
                raise ValueError(f"Operation {index}: cannot relocate an ancestor into its own subtree")
            parent=working[parent]["parent"]
        working[node].update(parent=destination_parent,siblingGroup=destination_group)
    return original
