"""Install the pinned upstream avatar referenced by the dashboard fixture."""

import argparse
import hashlib
from pathlib import Path
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parent
TARGET = ROOT / "public/static/images/avatar/7.jpg"
URL = ("https://raw.githubusercontent.com/mui/material-ui/"
       "1d94055b267ba5f6f0edbcbe8a364d5d2a441385/docs/public/static/images/avatar/7.jpg")
SHA256 = "4464d7f9dd66ad3f65b12dc9fae04b7d88dba4b6f821d2b69e1c6cfbcfc79430"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, help="Use a local copy of the pinned upstream asset")
    parser.add_argument("--target", type=Path, default=TARGET, help="Asset path for the selected fixture runner")
    args = parser.parse_args()
    target = args.target
    if target.is_file():
        payload = target.read_bytes()
    elif args.source:
        payload = args.source.read_bytes()
    else:
        with urlopen(URL, timeout=60) as stream:
            payload = stream.read()
    if hashlib.sha256(payload).hexdigest() != SHA256:
        parser.error("Dashboard asset checksum mismatch.")
    if not target.is_file():
        target.parent.mkdir(parents=True, exist_ok=True)
        temporary = target.with_suffix(".tmp")
        temporary.write_bytes(payload)
        temporary.replace(target)
    print("Verified pinned dashboard asset")


if __name__ == "__main__":
    main()
