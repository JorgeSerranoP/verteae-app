import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pngToIco from 'png-to-ico';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, '..', 'public');
const roundSvg = readFileSync(join(publicDir, 'icon.svg'));

/**
 * PNG assets must fill the full square with the brand background.
 * Transparent corners (from a circular SVG) render as black on Android splash
 * screens, favicon.ico, and many browser surfaces.
 */
const squareSvg = Buffer.from(
  roundSvg
    .toString()
    .replace(
      '<circle cx="512" cy="512" r="512" fill="#f8f5ee" />',
      '<rect width="1024" height="1024" fill="#f8f5ee" />',
    ),
);

const pngSizes = [
  { name: 'favicon-16x16.png', size: 16 },
  { name: 'favicon-32x32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'android-chrome-192x192.png', size: 192 },
  { name: 'android-chrome-512x512.png', size: 512 },
];

for (const { name, size } of pngSizes) {
  await sharp(squareSvg, { density: 300 })
    .resize(size, size)
    .png()
    .toFile(join(publicDir, name));
  console.log(`Wrote ${name}`);
}

const faviconPaths = ['favicon-16x16.png', 'favicon-32x32.png'].map((name) =>
  join(publicDir, name),
);
writeFileSync(join(publicDir, 'favicon.ico'), await pngToIco(faviconPaths));
console.log('Wrote favicon.ico');
