import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'client', 'public', 'images');
const LOGO_PATH = path.resolve(__dirname, '..', 'client', 'public', 'logo.png');

const SPLASH_SIZES = [
  { width: 1290, height: 2796, label: 'iPhone 14 Pro Max / 16 Plus' },
  { width: 1179, height: 2556, label: 'iPhone 14 Pro / 15 Pro' },
  { width: 1170, height: 2532, label: 'iPhone 14 / 15' },
  { width: 1284, height: 2778, label: 'iPhone 14 Plus / 8 Plus' },
  { width: 1242, height: 2688, label: 'iPhone XS Max / 11 Pro Max' },
  { width: 828, height: 1792, label: 'iPhone 11 / XR' },
  { width: 1125, height: 2436, label: 'iPhone X / XS / 11 Pro' },
  { width: 750, height: 1334, label: 'iPhone 8 / SE (3rd gen)' },
];

function hexToRgb(hex) {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

const COLOR_START = hexToRgb('#7c3aed');
const COLOR_END = hexToRgb('#4f46e5');

async function generateSplash({ width, height, label }) {
  console.log(`Generating ${width}x${height} (${label})...`);

  // Create gradient background
  const bgBuffer = await sharp({
    create: {
      width,
      height: 1,
      channels: 3,
      background: { r: COLOR_START[0], g: COLOR_START[1], b: COLOR_START[2] },
    },
  })
    .raw()
    .toBuffer();

  // Build vertical gradient pixel by pixel
  const gradientPixels = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    const t = y / (height - 1);
    const r = Math.round(COLOR_START[0] + (COLOR_END[0] - COLOR_START[0]) * t);
    const g = Math.round(COLOR_START[1] + (COLOR_END[1] - COLOR_START[1]) * t);
    const b = Math.round(COLOR_START[2] + (COLOR_END[2] - COLOR_START[2]) * t);
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 3;
      gradientPixels[idx] = r;
      gradientPixels[idx + 1] = g;
      gradientPixels[idx + 2] = b;
    }
  }

  let image = sharp(gradientPixels, { raw: { width, height, channels: 3 } });

  // Overlay logo centered if it exists
  if (fs.existsSync(LOGO_PATH)) {
    const logoSize = Math.round(Math.min(width, height) * 0.2);
    const logoBuffer = await sharp(LOGO_PATH)
      .resize(logoSize, logoSize, { fit: 'inside', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

    const logoLeft = Math.round((width - logoSize) / 2);
    const logoTop = Math.round(height * 0.3);

    image = image.composite([
      {
        input: logoBuffer,
        left: logoLeft,
        top: logoTop,
      },
    ]);
  }

  const filename = `splash-${width}x${height}.png`;
  const outPath = path.join(PUBLIC_DIR, filename);

  await image.png().toFile(outPath);
  console.log(`  -> ${filename}`);
}

async function main() {
  if (!fs.existsSync(PUBLIC_DIR)) {
    fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  }

  if (!fs.existsSync(LOGO_PATH)) {
    console.warn('Warning: logo.png not found at', LOGO_PATH);
    console.warn('Splash screens will be generated without logo overlay.');
  }

  console.log(`Generating ${SPLASH_SIZES.length} iOS splash screens...\n`);

  for (const size of SPLASH_SIZES) {
    await generateSplash(size);
  }

  console.log('\nDone! All splash screens generated in client/public/images/');
}

main().catch(console.error);
