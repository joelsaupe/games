"""Make a game's app icons: a colored badge with one to three letters.

Usage (from the repo root):
    python3 _template/make_icons.py <slug> "<letters>" <background> <accent>
    python3 _template/make_icons.py pond-hockey PH "#0f1216" "#6cace4"

It writes <slug>/icons/icon-192.png, icon-512.png, icon-maskable-512.png and
apple-touch-icon.png. It needs Pillow. Hand-drawn icons are fine too.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

FONTS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
]


def font(size):
    for path in FONTS:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def badge(size, text, bg, accent, scale):
    """Full-bleed background with a ring and letters. scale < 1 leaves room for masking."""
    img = Image.new("RGB", (size * 4, size * 4), bg)  # draw at 4x, then shrink for smooth edges
    d = ImageDraw.Draw(img)
    c, r = size * 2, size * 2 * scale
    w = max(4, int(r * 0.09))
    d.ellipse([c - r + w, c - r + w, c + r - w, c + r - w], outline=accent, width=w)
    f = font(int(r * (0.95 if len(text) == 1 else 0.7 if len(text) == 2 else 0.5)))
    d.text((c, c), text, fill=accent, font=f, anchor="mm")
    return img.resize((size, size), Image.LANCZOS)


def main():
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    slug, text, bg, accent = sys.argv[1:]
    out = os.path.join(slug, "icons")
    os.makedirs(out, exist_ok=True)
    badge(192, text, bg, accent, 0.86).save(os.path.join(out, "icon-192.png"))
    badge(512, text, bg, accent, 0.86).save(os.path.join(out, "icon-512.png"))
    badge(512, text, bg, accent, 0.68).save(os.path.join(out, "icon-maskable-512.png"))
    badge(180, text, bg, accent, 0.86).save(os.path.join(out, "apple-touch-icon.png"))
    print("Wrote icons to", out)


if __name__ == "__main__":
    main()
