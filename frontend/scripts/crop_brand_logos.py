"""Crop only the logo-card row from the Shop-by-brand reference, then split 6 ways."""
from pathlib import Path

from PIL import Image

src = Path(
    r"C:\Users\pintu\.cursor\projects\c-Users-pintu-Desktop-AI-website-analyzer\assets\image-3165a5ef-4ae6-4d35-aa16-4784823efe9e.png"
)
img = Image.open(src).convert("RGBA")
w, h = img.size
print("size", w, h)

# Logo cards sit in the lower portion. Use bottom ~45% of the image.
y0 = int(h * 0.52)
y1 = h
band = img.crop((0, y0, w, y1))
bw, bh = band.size
print("logo band", bw, bh, "from y", y0)

out = Path(__file__).resolve().parents[1] / "public" / "images" / "brands"
out.mkdir(parents=True, exist_ok=True)
band.save(out / "_logo_band.png")


def is_ink(r, g, b, a):
    if a < 8:
        return False
    return r < 235 or g < 235 or b < 235


# Trim horizontal whitespace / side padding
xs = []
for x in range(bw):
    for y in range(bh):
        if is_ink(*band.getpixel((x, y))):
            xs.append(x)
            break
x0 = max(0, min(xs) - 2) if xs else 0
x1 = min(bw - 1, max(xs) + 2) if xs else bw - 1
band = band.crop((x0, 0, x1 + 1, bh))
bw, bh = band.size
print("trimmed", bw, bh)
band.save(out / "_logo_band_trim.png")

names = ["apple", "boat", "noise", "sony", "jbl", "samsung"]
n = 6
slice_w = bw / n
for i, name in enumerate(names):
    # small gap between cards in source — inset each slice
    left = int(round(i * slice_w + 3))
    right = int(round((i + 1) * slice_w - 3))
    card = band.crop((max(0, left), 0, min(bw, right), bh))
    # white padded card
    pad = 10
    bg = Image.new("RGBA", (card.width + pad * 2, card.height + pad * 2), (255, 255, 255, 255))
    bg.paste(card, (pad, pad), card)
    th = 64
    tw = max(1, int(bg.width * (th / max(1, bg.height))))
    bg = bg.resize((tw, th), Image.Resampling.LANCZOS)
    bg.save(out / f"{name}.png")
    print("saved", name, bg.size)
