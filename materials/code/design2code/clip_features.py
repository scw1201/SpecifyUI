"""Compute unmasked CLIP image features using the pinned local model."""

import json
from pathlib import Path
import sys

from PIL import Image
import torch
from torch.nn import functional
from transformers import CLIPImageProcessor, CLIPVisionModelWithProjection


MODEL = "openai/clip-vit-base-patch32"
REVISION = "3d74acf9a28c67741b2f4f2ea7635f0aaf6f0268"


def main():
    manifest, output = map(Path, sys.argv[1:])
    images = json.loads(manifest.read_text())
    device = "mps" if torch.backends.mps.is_available() else "cpu"
    model = CLIPVisionModelWithProjection.from_pretrained(MODEL, revision=REVISION, local_files_only=True)
    model = model.eval().to(device)
    processor = CLIPImageProcessor.from_pretrained(MODEL, revision=REVISION, local_files_only=True, use_fast=False)
    vectors = {}
    with torch.inference_mode():
        for start in range(0, len(images), 10):
            group = images[start:start + 10]
            batch = []
            for value in group:
                with Image.open(value["path"]) as image:
                    batch.append(image.convert("RGB"))
            pixels = processor(images=batch, return_tensors="pt").pixel_values.to(device)
            vector_batch = functional.normalize(model(pixel_values=pixels).image_embeds).cpu().tolist()
            vectors.update((entry["key"], vector) for entry, vector in zip(group, vector_batch, strict=True))
    output.write_text(json.dumps({"model": MODEL, "revision": REVISION, "device": device, "vectors": vectors}))


if __name__ == "__main__":
    main()
