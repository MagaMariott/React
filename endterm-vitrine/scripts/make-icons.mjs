// Draws the app icons as PNG files with nothing but Node's zlib.
//   node scripts/make-icons.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "public", "icons");

const INK = [31, 27, 22];
const PAPER = [243, 238, 228];
const BRASS = [184, 137, 47];
const OXBLOOD = [138, 51, 36];

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function png(size, pixels) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 2; // RGB
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 3 + 1);
    raw[row] = 0;
    pixels.copy(raw, row + 1, y * size * 3, (y + 1) * size * 3);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// The drawing uses a 0..1 square. `inset` shrinks it for the maskable icon's safe zone.
function draw(size, inset) {
  const pixels = Buffer.alloc(size * size * 3);
  const scale = 1 - inset * 2;

  function colorAt(px, py) {
    const x = (px / size - inset) / scale;
    const y = (py / size - inset) / scale;
    const inRect = (x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

    // Display case: a brass frame on a plinth, with a paper-coloured interior.
    if (inRect(0.2, 0.8, 0.8, 0.88)) return BRASS; // plinth
    if (inRect(0.24, 0.14, 0.76, 0.8)) {
      if (!inRect(0.29, 0.19, 0.71, 0.8)) return BRASS; // frame
      // The object inside: a jar made of a body, a neck and a rim.
      const bodyX = (x - 0.5) / 0.15;
      const bodyY = (y - 0.58) / 0.17;
      if (bodyX * bodyX + bodyY * bodyY <= 1) return OXBLOOD;
      if (inRect(0.455, 0.34, 0.545, 0.46)) return OXBLOOD;
      if (inRect(0.425, 0.31, 0.575, 0.345)) return OXBLOOD;
      if (inRect(0.44, 0.745, 0.56, 0.775)) return OXBLOOD;
      return PAPER;
    }
    return INK;
  }

  // 3x3 supersampling keeps the curved edges smooth.
  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      const sum = [0, 0, 0];
      for (let sy = 0; sy < 3; sy += 1) {
        for (let sx = 0; sx < 3; sx += 1) {
          const color = colorAt(px + (sx + 0.5) / 3, py + (sy + 0.5) / 3);
          sum[0] += color[0];
          sum[1] += color[1];
          sum[2] += color[2];
        }
      }
      const offset = (py * size + px) * 3;
      pixels[offset] = Math.round(sum[0] / 9);
      pixels[offset + 1] = Math.round(sum[1] / 9);
      pixels[offset + 2] = Math.round(sum[2] / 9);
    }
  }
  return png(size, pixels);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "icon-192.png"), draw(192, 0));
writeFileSync(join(outDir, "icon-512.png"), draw(512, 0));
writeFileSync(join(outDir, "icon-maskable-512.png"), draw(512, 0.14));
writeFileSync(join(outDir, "apple-touch-icon.png"), draw(180, 0.06));
console.log("icons written");
