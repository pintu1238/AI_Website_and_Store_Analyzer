import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const input = process.argv[2];
const output = process.argv[3];
if (!input || !output) {
  console.error("Usage: node remove-hero-bg.mjs <input> <output.png>");
  process.exit(1);
}

const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const pixels = new Uint8Array(data);

const isBg = (i) => {
  const r = pixels[i];
  const g = pixels[i + 1];
  const b = pixels[i + 2];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max - min;
  return max >= 238 && sat <= 28;
};

const visited = new Uint8Array(width * height);
const remove = new Uint8Array(width * height);
const stack = [];

const push = (x, y) => {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const idx = y * width + x;
  if (visited[idx]) return;
  const pi = idx * 4;
  if (!isBg(pi)) return;
  visited[idx] = 1;
  remove[idx] = 1;
  stack.push(idx);
};

for (let x = 0; x < width; x++) {
  push(x, 0);
  push(x, height - 1);
}
for (let y = 0; y < height; y++) {
  push(0, y);
  push(width - 1, y);
}

while (stack.length > 0) {
  const idx = stack.pop();
  const x = idx % width;
  const y = (idx - x) / width;
  push(x - 1, y);
  push(x + 1, y);
  push(x, y - 1);
  push(x, y + 1);
}

for (let idx = 0; idx < width * height; idx++) {
  if (!remove[idx]) continue;
  const pi = idx * 4;
  pixels[pi + 3] = 0;
}

// Soften outer edge (1px ring into subject)
for (let y = 1; y < height - 1; y++) {
  for (let x = 1; x < width - 1; x++) {
    const idx = y * width + x;
    if (remove[idx]) continue;
    const pi = idx * 4;
    if (pixels[pi + 3] === 0) continue;
    let touch = 0;
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const ni = (y + dy) * width + (x + dx);
      if (remove[ni]) touch++;
    }
    if (touch >= 1 && isBg(pi)) {
      pixels[pi + 3] = Math.min(pixels[pi + 3], 200);
    } else if (touch >= 2) {
      pixels[pi + 3] = Math.min(pixels[pi + 3], 235);
    }
  }
}

fs.mkdirSync(path.dirname(output), { recursive: true });
await sharp(pixels, { raw: { width, height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(output);
console.log(`Wrote transparent PNG: ${output} (${width}x${height})`);