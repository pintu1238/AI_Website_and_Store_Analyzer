from pathlib import Path

from PIL import Image

src = Path(
    r"C:\Users\pintu\.cursor\projects\c-Users-pintu-Desktop-AI-website-analyzer\assets\image-5b18098a-783e-4f8c-ba37-4e96575e0a91.png"
)
img = Image.open(src).convert("RGBA")
print("size", img.size)

w, h = img.size
pixels = img.load()


def is_content(x: int, y: int) -> bool:
    r, g, b, _a = pixels[x, y]
    return not (r < 25 and g < 25 and b < 25)


minx, miny, maxx, maxy = w, h, 0, 0
for y in range(h):
    for x in range(w):
        if is_content(x, y):
            minx = min(minx, x)
            miny = min(miny, y)
            maxx = max(maxx, x)
            maxy = max(maxy, y)

print("bbox", minx, miny, maxx, maxy)
crop = img.crop((minx, miny, maxx + 1, maxy + 1))
cw, ch = crop.size
print("crop", cw, ch)

out_dir = Path(__file__).resolve().parents[1] / "public" / "images" / "payments"
out_dir.mkdir(parents=True, exist_ok=True)
crop.save(out_dir / "_strip.png")

proj = []
cp = crop.load()
for x in range(cw):
    content = 0
    for y in range(ch):
        r, g, b, _a = cp[x, y]
        if not (r < 25 and g < 25 and b < 25):
            content += 1
    proj.append(content)

segments = []
in_seg = False
start = 0
for x, v in enumerate(proj):
    if v > ch * 0.05 and not in_seg:
        in_seg = True
        start = x
    elif v <= ch * 0.05 and in_seg:
        in_seg = False
        segments.append((start, x - 1))
if in_seg:
    segments.append((start, cw - 1))

print("segments", len(segments), segments)

names = [
    "amazon-pay",
    "amex",
    "apple-pay",
    "diners",
    "discover",
    "google-pay",
    "mastercard",
    "paypal",
    "shop-pay",
    "visa",
]

for i, (a, b) in enumerate(segments[:10]):
    pad = 2
    left = max(0, a - pad)
    right = min(cw, b + pad + 1)
    badge = crop.crop((left, 0, right, ch))
    # Normalize to white/brand card with fixed height
    target_h = 80
    scale = target_h / badge.height
    target_w = max(1, int(badge.width * scale))
    badge = badge.resize((target_w, target_h), Image.Resampling.LANCZOS)
    name = names[i] if i < len(names) else f"badge-{i}"
    path = out_dir / f"photo-{name}.png"
    badge.save(path)
    print("saved", path.name, badge.size)
