"""Measure broad flat colors and solid image-placeholder rectangles from the input pixels."""

from itertools import groupby

import numpy as np
from PIL import Image


def measure(path):
    with Image.open(path) as image:
        rgb = np.array(image.convert("RGB"), dtype=np.uint32)
    colors = (rgb[:, :, 0] << 16) | (rgb[:, :, 1] << 8) | rgb[:, :, 2]
    height, width = colors.shape
    palette, counts = np.unique(colors[::4, ::4], return_counts=True)
    dominant = [f"#{palette[i]:06x}" for i in np.argsort(-counts)[:8]]

    # Sample columns across each row and require that a band also touches both edges.
    edge = colors[:, 1]
    sampled = colors[:, np.linspace(1, width - 2, num=49, dtype=int)]
    uniform = (edge == colors[:, -2]) & (np.mean(sampled == edge[:, None], axis=1) >= 0.7)
    bands = []
    start = 0
    for color, indices in groupby(np.where(uniform, edge.astype(np.int32), -1)):
        span = len(list(indices))
        bands.append((int(color), start, span))
        start += span
    prominent = sorted((band for band in bands if band[0] >= 0 and band[2] >= 36), key=lambda band: -band[2])[:14]
    band_text = [f"y={y}..{y+span-1} color=#{color:06x}" for color, y, span in sorted(prominent, key=lambda band: band[1])]

    # The JPEG placeholder rasterizes as #0000fe in the official reference PNGs.
    # Group identical blue horizontal runs over consecutive rows to get solid interiors.
    mask = np.pad((colors == 0x0000FE) | (colors == 0x0000FF), ((0, 0), (1, 1)))
    by_row, at_x = np.nonzero(mask[:, :-1] != mask[:, 1:])
    rectangles = []
    active = {}
    for index in range(0, len(by_row), 2):
        left, right = int(at_x[index]), int(at_x[index + 1])
        if right - left < 32:
            continue
        y = int(by_row[index])
        key = (left, right)
        start, end = active.get(key, (y, y - 1))
        if y > end + 1:
            rectangles.append((left, start, right - left, end - start + 1))
            start = y
        active[key] = (start, y)
    rectangles.extend((left, start, right - left, end - start + 1) for (left, right), (start, end) in active.items())
    large = sorted((box for box in rectangles if box[3] >= 26 and box[2] * box[3] >= 1400),
                   key=lambda box: -(box[2] * box[3]))[:22]
    blue_text = [f"x={x}, y={y}, w={w}, h={h}, color=#{colors[y+h//2, x+w//2]:06x}"
                 for x, y, w, h in sorted(large, key=lambda box: (box[1], box[0]))]

    facts = ["Common exact pixel colors, most frequent first: " + ", ".join(dominant)]
    if band_text:
        facts.append("Broad horizontal color bands touching both sides: " + " | ".join(band_text))
    if blue_text:
        facts.append("Solid benchmark-blue rectangles observed in the screenshot: " + " | ".join(blue_text))
    return "\n".join(facts)
