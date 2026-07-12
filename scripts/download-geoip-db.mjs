/**
 * Download MaxMind GeoLite2 City Database
 */

import { createWriteStream, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const LICENSE_KEY = process.env.MAXMIND_LICENSE_KEY;
const OUTPUT_DIR = join(__dirname, '..', 'data');
const OUTPUT_FILE = join(OUTPUT_DIR, 'GeoLite2-City.mmdb');

async function downloadDatabase() {
  console.log('🌍 MaxMind GeoLite2 Database Downloader\n');

  if (!LICENSE_KEY) {
    console.error('❌ MAXMIND_LICENSE_KEY not set!');
    console.error('\n📋 Add to .env file:');
    console.error('   MAXMIND_LICENSE_KEY=your_key_here');
    process.exit(1);
  }

  // Create output directory
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log('📁 Created data directory');
  }

  const tarGzUrl = `https://download.maxmind.com/app/geoip_download?edition_id=GeoLite2-City&license_key=${LICENSE_KEY}&suffix=tar.gz`;
  const tempFile = join(OUTPUT_DIR, 'GeoLite2-City.tar.gz');

  try {
    console.log('📥 Downloading database...');
    
    const response = await fetch(tarGzUrl);
    if (!response.ok) {
      throw new Error(`Download failed: ${response.status} ${response.statusText}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    // Check if it's a valid file
    if (buffer.length < 1000) {
      console.error('❌ Downloaded file is too small. Check your license key.');
      console.error('   Response:', buffer.toString('utf8').substring(0, 200));
      process.exit(1);
    }

    // Save tar.gz file
    const writeStream = createWriteStream(tempFile);
    writeStream.write(buffer);
    writeStream.end();
    
    console.log(`✅ Downloaded: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   Saved to: ${tempFile}`);
    console.log('\n⚠️  Next step - Extract the database:');
    console.log('\n   Windows (with PowerShell):');
    console.log('     cd data');
    console.log('     tar -xzf GeoLite2-City.tar.gz');
    console.log('     move GeoLite2-City_*\\GeoLite2-City.mmdb .');
    console.log('     del GeoLite2-City.tar.gz');
    console.log('     Remove-Item -Recurse -Force GeoLite2-City_*');
    console.log('\n   Or use 7-Zip GUI:');
    console.log('     1. Right-click GeoLite2-City.tar.gz → Extract Here');
    console.log('     2. Extract the .tar file');
    console.log('     3. Copy GeoLite2-City.mmdb to data/ folder');
    console.log('\n   Then run: npm run db:geoip-check');
    
  } catch (error) {
    console.error('❌ Download failed:', error.message);
    process.exit(1);
  }
}

function checkDatabase() {
  if (existsSync(OUTPUT_FILE)) {
    const { statSync } = await import('fs');
    const stats = statSync(OUTPUT_FILE);
    console.log('✅ GeoIP database found:', OUTPUT_FILE);
    console.log('   Size:', (stats.size / 1024 / 1024).toFixed(2), 'MB');
    console.log('   Last modified:', stats.mtime.toLocaleDateString('tr-TR'));
  } else {
    console.log('❌ GeoIP database not found at:', OUTPUT_FILE);
    console.log('\nRun: npm run db:geoip-download');
  }
}

// Run based on argument
const command = process.argv[2] || 'check';

if (command === 'download') {
  downloadDatabase();
} else {
  checkDatabase();
}
