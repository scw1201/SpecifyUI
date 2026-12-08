"""Call a configured OpenAI-compatible chat-completions endpoint."""

import argparse
import base64
import json
import mimetypes
import os
from pathlib import Path
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


DEFAULT_MODEL = "qwen3.8-flash"


def model_name():
    return os.environ.get("SPECIFYUI_MODEL_NAME", DEFAULT_MODEL)


def image_part(path):
    media_type, _ = mimetypes.guess_type(path)
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return {"type": "image_url", "image_url": {"url": f"data:{media_type};base64,{encoded}"}}


def write_atomic(path, text):
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(text, encoding="utf-8")
    temporary.replace(path)


def read_response(request):
    started = time.monotonic()
    for attempt in (1, 2, 3):
        try:
            with urlopen(request, timeout=150) as stream:
                result = json.load(stream)
            return result, round(time.monotonic() - started, 2), attempt
        except HTTPError as error:
            if error.code not in {429, 500, 502, 503, 504} or attempt == 3:
                raise
        except (URLError, TimeoutError):
            if attempt == 3:
                raise
        time.sleep(attempt * 3)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("prompt", help="Prompt text, or - to read it from stdin")
    parser.add_argument("-i", "--image", action="append", type=Path, default=[])
    parser.add_argument("-o", "--output", type=Path, required=True)
    parser.add_argument("--max-tokens", type=int, required=True)
    args = parser.parse_args()
    endpoint = os.environ.get("SPECIFYUI_MODEL_URL")
    if not endpoint:
        parser.error("Set SPECIFYUI_MODEL_URL to the chat-completions endpoint.")
    if args.max_tokens <= 0:
        parser.error("The completion budget must be positive.")

    prompt = sys.stdin.read() if args.prompt == "-" else args.prompt
    content = [*[image_part(path) for path in args.image], {"type": "text", "text": prompt}] if args.image else prompt
    body = {
        "model": model_name(), "max_tokens": args.max_tokens, "stream": False,
        "enable_thinking": True, "reasoning_effort": "low",
        "messages": [{"role": "user", "content": content}],
    }
    headers = {"Content-Type": "application/json"}
    key = os.environ.get("SPECIFYUI_MODEL_API_KEY")
    if key:
        headers["Authorization"] = f"Bearer {key}"
    request = Request(endpoint, data=json.dumps(body).encode("utf-8"), headers=headers, method="POST")
    try:
        result, elapsed, attempts = read_response(request)
    except HTTPError as error:
        parser.exit(1, f"Model endpoint returned HTTP {error.code}.\n")
    except (URLError, TimeoutError, ValueError):
        parser.exit(1, "Model endpoint request failed or returned invalid JSON.\n")
    try:
        choice = result["choices"][0]
        usage = result["usage"]
        content = choice["message"]["content"]
        if not isinstance(content, str) or type(usage["completion_tokens"]) is not int:
            raise ValueError("Unexpected completion fields")
        receipt = {"finish_reason": choice["finish_reason"], "usage": usage, "model": result.get("model"),
                   "elapsed_seconds": elapsed, "attempts": attempts}
    except (KeyError, TypeError, IndexError, ValueError):
        parser.exit(1, "Model response is missing the required completion fields.\n")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    write_atomic(args.output, content)
    write_atomic(args.output.with_suffix(".response.json"), json.dumps(receipt, indent=2) + "\n")


if __name__ == "__main__":
    main()
