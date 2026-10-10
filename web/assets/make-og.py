#!/usr/bin/env python3
"""Render the link-preview card. 1200x630, the game's own icon and palette.

Run from web/:  python3 assets/make-og.py
Needs Pillow and rsvg-convert. Writes client/public/og.png.
"""
import os, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

# bg/panel from globals.css, accent = muwGold, dim = tailwind gray-400 (the UI's secondary text)
CARDS = [
    dict(out="client/public/og.png", svg="assets/icon-source.svg", bg="#0a0d13", panel="#131a24",
         accent="#f2c14e", ink="#ffffff", dim="#9ca3af",
         title="muw.", sub="marvel ultimate war",
         lines=["Turn-based tactical combat on a 5x5 board",
                "draft three champions · online 1v1 · hotseat · vs AI"]),
]

def font(size, bold=False):
    for path in ("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if bold else
                 "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
                 "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf"):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()

for c in CARDS:
    W, H = 1200, 630
    im = Image.new("RGB", (W, H), c["bg"])
    d = ImageDraw.Draw(im)
    # a faint grid, the same texture the other ojee cards use
    for x in range(0, W, 40):
        d.line([(x, 0), (x, H)], fill=c["panel"], width=1)
    for y in range(0, H, 40):
        d.line([(0, y), (W, y)], fill=c["panel"], width=1)
    d.rectangle([56, 56, W - 56, H - 56], outline=c["accent"], width=2)

    with tempfile.TemporaryDirectory() as tmp:
        png = os.path.join(tmp, "glyph.png")
        subprocess.run(["rsvg-convert", "-w", "150", "-h", "150", c["svg"], "-o", png], check=True)
        glyph = Image.open(png).convert("RGBA")
    im.paste(glyph, (110, 150), glyph)

    d.text((110, 340), c["title"], font=font(84, True), fill=c["ink"])
    tw = d.textlength(c["title"], font=font(84, True))
    d.text((110 + tw + 16, 372), c["sub"], font=font(40), fill=c["accent"])
    for i, line in enumerate(c["lines"]):
        d.text((112, 442 + i * 40), line, font=font(26), fill=c["dim"] if i else c["ink"])
    d.text((112, H - 88), "ojee.net", font=font(22), fill=c["accent"])
    im.save(c["out"])
    print("wrote", c["out"])
