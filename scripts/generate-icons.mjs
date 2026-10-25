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
const squareMarkup = roundSvg
  .toString()
  .replace(
    /<circle\s+cx="512"\s+cy="512"\s+r="512"\s+fill="#f8f5ee"\s*\/>/,
    '<rect width="1024" height="1024" fill="#f8f5ee" />',
  );

if (!squareMarkup.includes('<rect width="1024" height="1024" fill="#f8f5ee" />')) {
  throw new Error('icon.svg is missing the brand circle; PNG corners would be transparent.');
}

const squareSvg = Buffer.from(squareMarkup);

const pngSizes = [
  { name: 'favicon-16x16.png', size: 16 },
  { name: 'favicon-32x32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'android-chrome-192x192.png', size: 192 },
  { name: 'android-chrome-512x512.png', size: 512 },
];

for (const { name, size } of pngSizes) {
  await sharp(squareSvg, { density: 300 }).resize(size, size).png().toFile(join(publicDir, name));
  console.log(`Wrote ${name}`);
}

const faviconPaths = ['favicon-16x16.png', 'favicon-32x32.png'].map((name) =>
  join(publicDir, name),
);
writeFileSync(join(publicDir, 'favicon.ico'), await pngToIco(faviconPaths));
console.log('Wrote favicon.ico');

/** Open Graph / Twitter share image — 1200×630 (1.91:1). */
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const OG_ICON_SIZE = 260;
const brandBg = { r: 248, g: 245, b: 238 }; // #f8f5ee — --color-neutral
const brandPrimary = '#5b775f';
const brandSecondaryFg = '#3f4a41';

const ogBackground = await sharp({
  create: {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    channels: 3,
    background: brandBg,
  },
})
  .png()
  .toBuffer();

const ogIcon = await sharp(squareSvg, { density: 300 })
  .resize(OG_ICON_SIZE, OG_ICON_SIZE)
  .png()
  .toBuffer();

const ogTextSvg = Buffer.from(`
<svg width="${OG_WIDTH}" height="${OG_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <text
    x="${OG_WIDTH / 2}"
    y="470"
    text-anchor="middle"
    font-family="Segoe UI, Helvetica Neue, Arial, sans-serif"
    font-size="72"
    font-weight="600"
    fill="${brandPrimary}"
  >Verteae</text>
  <text
    x="${OG_WIDTH / 2}"
    y="530"
    text-anchor="middle"
    font-family="Segoe UI, Helvetica Neue, Arial, sans-serif"
    font-size="28"
    font-weight="400"
    fill="${brandSecondaryFg}"
  >Postura y movilidad diaria</text>
</svg>
`);

await sharp(ogBackground)
  .composite([
    {
      input: ogIcon,
      top: 90,
      left: Math.round((OG_WIDTH - OG_ICON_SIZE) / 2),
    },
    { input: ogTextSvg, top: 0, left: 0 },
  ])
  .png()
  .toFile(join(publicDir, 'og-image.png'));
console.log('Wrote og-image.png');
