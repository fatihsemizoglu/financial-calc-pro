/**
 * Generate OG images from SVG files using sharp.
 * Run: npx tsx scripts/generate-og-images.ts
 */
import sharp from 'sharp';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(__dirname, '..', 'client', 'public');

const ogImages = [
  { svg: 'og-image.svg', png: 'og-image.png' },
  { svg: 'blog-og-image.svg', png: 'blog-og-image.png' },
  { svg: 'calculations-og-image.svg', png: 'calculations-og-image.png' },
];

async function generateOgImages() {
  console.log('🖼️  Generating OG images...\n');

  for (const { svg, png } of ogImages) {
    const svgPath = resolve(publicDir, svg);
    const pngPath = resolve(publicDir, png);

    if (!existsSync(svgPath)) {
      console.warn(`  ⚠️  ${svg} not found, skipping`);
      continue;
    }

    const svgBuffer = readFileSync(svgPath);

    await sharp(svgBuffer, { density: 150 }).resize(1200, 630).png({ quality: 90 }).toFile(pngPath);

    console.log(`  ✅ ${png} (1200x630)`);
  }

  console.log('\n✨ OG images generated successfully!');
}

generateOgImages().catch((err) => {
  console.error('❌ Failed to generate OG images:', err);
  process.exit(1);
});
