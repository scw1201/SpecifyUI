"""Prepare the shared frozen Redux and Material UI source fixtures."""

import argparse
import json
from pathlib import Path
from shutil import copyfile
import subprocess
import sys


ROOT = Path(__file__).resolve().parent
SHARED = ROOT.parent / "scoped_style"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--avatar", type=Path, help="Use a local copy of the pinned upstream avatar")
    args = parser.parse_args()
    cases = json.loads((ROOT / "cases.json").read_text())
    for case in cases:
        relative = Path("fixtures") / case["id"]
        for filename in ("App.jsx", "source.css"):
            source = SHARED / relative / filename
            target = ROOT / relative / filename
            if target.is_file():
                if target.read_bytes() != source.read_bytes():
                    parser.error(f"Fixture {target.name} for {case['id']} differs from the frozen source")
            else:
                copyfile(source, target)
    command = [sys.executable, str(SHARED / "prepare_assets.py"), "--target",
               str(ROOT / "public/static/images/avatar/7.jpg")]
    if args.avatar:
        command += ["--source", str(args.avatar)]
    subprocess.run(command, check=True)
    print(f"Prepared {len(cases)} frozen source fixtures")


if __name__ == "__main__":
    main()
