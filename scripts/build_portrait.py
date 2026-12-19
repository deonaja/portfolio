"""Turn a half-body photo into the dot grid the hero draws.

Usage:
    python scripts/build_portrait.py <photo.jpg> [--rows 150]

Writes:
    public/portrait-grid.json     {"w", "h", "data"}: base64 bytes, 255 = background,
                                  0-254 = tone-mapped luminance of the subject
    public/portrait-fallback.png  static halftone for visitors without JavaScript

Steps (explain these in an interview):
    1. Resize to a small grid and compute luminance per cell.
    2. Mark bright, low-saturation cells as background.
    3. Keep only the largest connected region (drops stray studio props).
    4. Stretch the subject's luminance between the 4th and 97th percentile.
"""
from __future__ import annotations

import argparse
import base64
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

BG_LUMINANCE = 0.86
BG_SATURATION = 0.07
LOW_PCT, HIGH_PCT = 0.04, 0.97
SITE = Path(__file__).resolve().parent.parent


def luminance_grid(photo: Path, rows: int) -> tuple[int, int, list[float]]:
    # Respect the camera's EXIF orientation, or phone photos come out sideways.
    img = ImageOps.exif_transpose(Image.open(photo)).convert("RGB")
    cols = round(img.width / img.height * rows)
    small = img.resize((cols, rows), Image.LANCZOS)
    lum: list[float] = []
    for r, g, b in small.get_flattened_data() if hasattr(small, "get_flattened_data") else small.getdata():
        value = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
        saturation = (max(r, g, b) - min(r, g, b)) / 255
        is_background = value > BG_LUMINANCE and saturation < BG_SATURATION
        lum.append(1.0 if is_background else value)
    return cols, rows, lum


def keep_largest_region(cols: int, rows: int, lum: list[float]) -> list[float]:
    label = [-1] * len(lum)
    best_label, best_size, next_label = -1, 0, 0
    for start in range(len(lum)):
        if lum[start] >= 1 or label[start] != -1:
            continue
        stack, size = [start], 0
        label[start] = next_label
        while stack:
            cell = stack.pop()
            size += 1
            x, y = cell % cols, cell // cols
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < cols and 0 <= ny < rows:
                    j = ny * cols + nx
                    if lum[j] < 1 and label[j] == -1:
                        label[j] = next_label
                        stack.append(j)
        if size > best_size:
            best_label, best_size = next_label, size
        next_label += 1
    return [v if (v < 1 and label[i] == best_label) else 1.0 for i, v in enumerate(lum)]


def tone_map(lum: list[float]) -> bytes:
    subject = sorted(v for v in lum if v < 1)
    if not subject:
        raise SystemExit("No subject found: the photo background may be too dark or busy.")
    lo = subject[int(len(subject) * LOW_PCT)]
    hi = subject[int(len(subject) * HIGH_PCT)]
    span = max(0.05, hi - lo)
    out = bytearray()
    for v in lum:
        out.append(255 if v >= 1 else int(max(0.0, min(1.0, (v - lo) / span)) * 254))
    return bytes(out)


def render_fallback(cols: int, rows: int, data: bytes, path: Path, cell: int = 6) -> None:
    canvas = Image.new("RGB", (cols * cell, rows * cell), (237, 238, 234))
    draw = ImageDraw.Draw(canvas)
    for i, byte in enumerate(data):
        if byte == 255:
            continue
        darkness = 0.1 + 0.9 * (1 - byte / 254) ** 0.8
        radius = darkness * cell * 0.56
        cx, cy = (i % cols) * cell + cell / 2, (i // cols) * cell + cell / 2
        draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=(14, 15, 15))
    canvas.save(path, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("photo", type=Path)
    parser.add_argument("--rows", type=int, default=150)
    args = parser.parse_args()
    if not args.photo.is_file():
        raise SystemExit(f"Photo not found: {args.photo}")

    cols, rows, lum = luminance_grid(args.photo, args.rows)
    data = tone_map(keep_largest_region(cols, rows, lum))

    public = SITE / "public"
    grid = {"w": cols, "h": rows, "data": base64.b64encode(data).decode("ascii")}
    (public / "portrait-grid.json").write_text(json.dumps(grid, separators=(",", ":")), encoding="utf-8")
    render_fallback(cols, rows, data, public / "portrait-fallback.png")
    print(f"grid {cols}x{rows}, {len(grid['data'])} base64 chars -> public/portrait-grid.json")


if __name__ == "__main__":
    main()
