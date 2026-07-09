/**
 * Download MaxMind GeoLite2 City Database
 */

import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env
const envPath = join(__dirname, '..', '.env');
if (existsSync(envPath)) {
  const envContent = readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const eqIdx = trimmed.indexOf('=');
      const key = trimmed.slice(0, eqIdx).trim();
      const value = trimmed
        .slice(eqIdx + 1)
        .trim()
        .replace(/^["']|["']$/g, '');
      if (!process.env[key]) process.env[key] = value;
    }
  }
}

const ACCOUNT_ID = process.env.MAXMIND_ACCOUNT_ID || '1040137';
const LICENSE_KEY = process.env.MAXMIND_LICENSE_KEY;
const OUTPUT_DIR = join(__dirname, '..', 'data');
const OUTPUT_FILE = join(OUTPUT_DIR, 'GeoLite2-City.mmdb');

async function downloadDatabase() {
  console.log('\nMaxMind GeoLite2 Database Downloader\n');

  if (!LICENSE_KEY) {
    console.error('ERROR: MAXMIND_LICENSE_KEY not set in .env!');
    process.exit(1);
  }

  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const url = 'https://download.maxmind.com/geoip/databases/GeoLite2-City/download?suffix=tar.gz';
  const auth = Buffer.from(ACCOUNT_ID + ':' + LICENSE_KEY).toString('base64');

  try {
    console.log('Downloading database...');

    const response = await fetch(url, {
      headers: { Authorization: 'Basic ' + auth },
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error('HTTP ' + response.status + (text ? ': ' + text.slice(0, 200) : ''));
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    console.log('Downloaded: ' + (buffer.length / 1024 / 1024).toFixed(2) + ' MB');

    if (buffer.length < 1000) {
      console.error('Downloaded file too small - check license key');
      process.exit(1);
    }

    // Save tar.gz temporarily
    const tarGzPath = join(OUTPUT_DIR, 'GeoLite2-City.tar.gz');
    writeFileSync(tarGzPath, buffer);
    console.log('Saved archive to:', tarGzPath);

    // Extract (handle Windows paths)
    console.log('Extracting...');
    const { execSync } = await import('child_process');
    const isWin = process.platform === 'win32';
    const tarPath = isWin ? tarGzPath.replace(/\\/g, '/').replace(/^(\w):/, '/$1') : tarGzPath;
    const outPath = isWin ? OUTPUT_DIR.replace(/\\/g, '/').replace(/^(\w):/, '/$1') : OUTPUT_DIR;
    execSync('tar -xzf "' + tarPath + '" -C "' + outPath + '"', { stdio: 'pipe' });

    // Find and move .mmdb file
    const { readdirSync, renameSync } = await import('fs');
    const entries = readdirSync(OUTPUT_DIR);
    const extractedDir = entries.find((e) => e.startsWith('GeoLite2-City_'));
    if (extractedDir) {
      const mmdbFile = join(OUTPUT_DIR, extractedDir, 'GeoLite2-City.mmdb');
      if (existsSync(mmdbFile)) {
        renameSync(mmdbFile, OUTPUT_FILE);
        console.log('Database saved to:', OUTPUT_FILE);

        // Cleanup
        const dirToRemove = join(OUTPUT_DIR, extractedDir);
        if (isWin) {
          execSync('rm -rf "' + dirToRemove.replace(/\\/g, '/').replace(/^(\w):/, '/$1') + '"');
          execSync('rm "' + tarGzPath.replace(/\\/g, '/').replace(/^(\w):/, '/$1') + '"', {
            stdio: 'pipe',
          });
        } else {
          execSync('rm -rf "' + dirToRemove + '"');
          execSync('rm "' + tarGzPath + '"', { stdio: 'pipe' });
        }
        console.log('Cleaned up temporary files');
      }
    }

    // Verify
    const stats = await import('fs').then((f) => f.statSync(OUTPUT_FILE));
    console.log('Size: ' + (stats.size / 1024 / 1024).toFixed(2) + ' MB');
    console.log('Done!');
  } catch (err) {
    console.error('\nDownload failed:', err.message);
    process.exit(1);
  }
}

async function checkDatabase() {
  if (existsSync(OUTPUT_FILE)) {
    const { statSync } = await import('fs');
    const stats = statSync(OUTPUT_FILE);
    console.log('GeoIP database found: ' + OUTPUT_FILE);
    console.log('Size: ' + (stats.size / 1024 / 1024).toFixed(2) + ' MB');
    console.log('Last modified: ' + stats.mtime.toLocaleDateString('tr-TR'));
  } else {
    console.log('GeoIP database not found at: ' + OUTPUT_FILE);
    console.log('Run: npm run db:geoip-download');
  }
}

const command = process.argv[2] || 'check';

if (command === 'download') {
  await downloadDatabase();
} else {
  await checkDatabase();
}
