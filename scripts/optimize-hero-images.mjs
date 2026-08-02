import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const MAX_WIDTH = 2560;
const QUALITY = 82;

const SOURCES = ["hero-base", "hero-reveal"];

async function optimize(name) {
  const input = path.join(PUBLIC_DIR, `${name}.jpg`);
  const output = path.join(PUBLIC_DIR, `${name}.webp`);

  const info = await sharp(input)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(output);

  console.log(
    `${name}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`,
  );
}

await mkdir(PUBLIC_DIR, { recursive: true });
for (const name of SOURCES) {
  await optimize(name);
}
