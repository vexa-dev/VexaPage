/**
 * Calcula el relieve del logo metálico (public/img/vexa-relieve.webp) a partir de vexa-symbol.svg.
 * Solo hace falta si cambia el logo: npm i --no-save sharp && node scripts/relieve-logo.mjs
 * Rojo = profundidad, verde = silueta. Lo lee el shader de MetallicPaint.tsx.
 */
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const image = (name) => fileURLToPath(new URL(`../public/img/${name}`, import.meta.url));
const SIZE = 1000;
const OUTPUT = 640;
const ITERATIONS = 200;
const OMEGA = 1.85;

const { data } = await sharp(image("vexa-symbol.svg"))
  .resize(SIZE, SIZE, { fit: "contain", background: "#0000" })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const total = SIZE * SIZE;
const alpha = Buffer.alloc(total);
for (let i = 0; i < total; i++) alpha[i] = data[i * 4 + 3] < 20 ? 0 : data[i * 4 + 3];

const inside = (i) => alpha[i] > 25;
// Píxeles interiores que no tocan el borde de la silueta
const interior = [];
for (let y = 1; y < SIZE - 1; y++) {
  for (let x = 1; x < SIZE - 1; x++) {
    const i = y * SIZE + x;
    if (inside(i) && inside(i - 1) && inside(i + 1) && inside(i - SIZE) && inside(i + SIZE)) {
      interior.push(i);
    }
  }
}

// Ecuación de Poisson: la superficie se abomba hacia el centro del trazo
const height = new Float32Array(total);
for (let pass = 0; pass < ITERATIONS; pass++) {
  for (const i of interior) {
    const around = height[i + 1] + height[i - 1] + height[i + SIZE] + height[i - SIZE];
    height[i] = (OMEGA * (0.01 + around)) / 4 + (1 - OMEGA) * height[i];
  }
}

const max = height.reduce((a, b) => Math.max(a, b), 0) || 1;
const depth = Buffer.from(height.map((h) => Math.round(255 * (1 - (h / max) ** 2))));

const shrink = (channel) =>
  sharp(channel, { raw: { width: SIZE, height: SIZE, channels: 1 } })
    .resize(OUTPUT, OUTPUT, { kernel: "linear" })
    .extractChannel(0)
    .raw()
    .toBuffer();
const [red, green] = await Promise.all([shrink(depth), shrink(alpha)]);

const pixels = Buffer.alloc(OUTPUT * OUTPUT * 3);
for (let i = 0; i < OUTPUT * OUTPUT; i++) {
  pixels[i * 3] = red[i];
  pixels[i * 3 + 1] = green[i];
}
await sharp(pixels, { raw: { width: OUTPUT, height: OUTPUT, channels: 3 } })
  .webp({ lossless: true, effort: 6 })
  .toFile(image("vexa-relieve.webp"));
