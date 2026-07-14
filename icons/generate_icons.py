#!/usr/bin/env python3
"""
Generates icon16.png, icon48.png, and icon128.png for the RTL/LTR Layout
Tester extension: a blue rounded-square badge with a white bidirectional
arrow glyph (mirrors the "flip direction" concept), legible down to 16px.

Pure standard library (struct + zlib) — no Pillow/Cairo dependency, so this
runs anywhere Python 3 runs.

Usage: python3 generate_icons.py
"""
import struct
import zlib
import os

BG_COLOR = (10, 132, 255, 255)   # #0a84ff
FG_COLOR = (255, 255, 255, 255)  # white


def point_in_rounded_rect(x, y, w, h, radius):
    if radius <= 0:
        return 0 <= x < w and 0 <= y < h
    if not (0 <= x < w and 0 <= y < h):
        return False
    # Distance check against the four corner circles; straight edges pass automatically.
    corners = [
        (radius, radius),
        (w - radius, radius),
        (radius, h - radius),
        (w - radius, h - radius),
    ]
    in_corner_box = (x < radius or x >= w - radius) and (y < radius or y >= h - radius)
    if not in_corner_box:
        return True
    for cxr, cyr in corners:
        if (x - cxr) ** 2 + (y - cyr) ** 2 <= radius ** 2:
            return True
    return False


def point_in_triangle(px, py, ax, ay, bx, by, cx, cy):
    def sign(x1, y1, x2, y2, x3, y3):
        return (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3)

    d1 = sign(px, py, ax, ay, bx, by)
    d2 = sign(px, py, bx, by, cx, cy)
    d3 = sign(px, py, cx, cy, ax, ay)

    has_neg = (d1 < 0) or (d2 < 0) or (d3 < 0)
    has_pos = (d1 > 0) or (d2 > 0) or (d3 > 0)
    return not (has_neg and has_pos)


def draw_glyph(x, y, n):
    """Bidirectional arrow (<->) centered in an n x n canvas."""
    cy = n / 2.0
    shaft_half_h = max(1.0, n * 0.045)
    x1 = n * 0.20
    x2 = n * 0.80
    head_w = n * 0.20
    head_h = n * 0.16

    # Shaft
    if x1 <= x <= x2 and (cy - shaft_half_h) <= y <= (cy + shaft_half_h):
        return True

    # Left arrowhead, pointing left
    if point_in_triangle(
        x, y,
        x1, cy,
        x1 + head_w, cy - head_h,
        x1 + head_w, cy + head_h,
    ):
        return True

    # Right arrowhead, pointing right
    if point_in_triangle(
        x, y,
        x2, cy,
        x2 - head_w, cy - head_h,
        x2 - head_w, cy + head_h,
    ):
        return True

    return False


def render(n):
    radius = n * 0.22
    pixels = bytearray(n * n * 4)
    for y in range(n):
        for x in range(n):
            idx = (y * n + x) * 4
            if point_in_rounded_rect(x, y, n, n, radius):
                if draw_glyph(x + 0.5, y + 0.5, n):
                    r, g, b, a = FG_COLOR
                else:
                    r, g, b, a = BG_COLOR
            else:
                r, g, b, a = (0, 0, 0, 0)
            pixels[idx:idx + 4] = bytes((r, g, b, a))
    return pixels


def write_png(path, n, pixels):
    def chunk(tag, data):
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    sig = b"\x89PNG\r\n\x1a\n"
    ihdr = struct.pack(">IIBBBBB", n, n, 8, 6, 0, 0, 0)  # 8-bit RGBA, no interlace

    raw = bytearray()
    stride = n * 4
    for y in range(n):
        raw.append(0)  # filter type 0 (none) per scanline
        raw.extend(pixels[y * stride:(y + 1) * stride])
    idat = zlib.compress(bytes(raw), 9)

    with open(path, "wb") as f:
        f.write(sig)
        f.write(chunk(b"IHDR", ihdr))
        f.write(chunk(b"IDAT", idat))
        f.write(chunk(b"IEND", b""))


def main():
    out_dir = os.path.dirname(os.path.abspath(__file__))
    for size in (16, 48, 128):
        pixels = render(size)
        path = os.path.join(out_dir, f"icon{size}.png")
        write_png(path, size, pixels)
        print(f"wrote {path}")


if __name__ == "__main__":
    main()
