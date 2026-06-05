/**
 * Download MaxMind GeoLite2 City Database
 * 
 * Usage:
 *   npm run db:geoip-download
 * 
 * Requires MAXMIND_LICENSE_KEY environment variable or .env file
 * Free license key: https://www.maxmind.com/en/geolite2/signup
 */

import { createWriteStream, existsSync, mkdirSync, statSync } from 'fs';
import { join } from 'path';
import { createGunzip } from 'zlib';
import { pipeline } from 'stream/promises';

const LICENSE_KEY = process.env.MAXMIND_LICENSE_KEY;
const OUTPUT_DIR = join(process.cwd(), 'data');
const OUTPUT_FILE = join(OUTPUT_DIR, 'GeoLite2-City.mmdb');

async function downloadDatabase() {
  console.log('🌍 MaxMind GeoLite2 Database Downloader\n');

  if (!LICENSE_KEY) {
    console.error('❌ MAXMIND_LICENSE_KEY not set!');
    console.error('\n📋 Steps to get a free license key:');
    console.error('   1. Go to: https://www.maxmind.com/en/geolite2/signup');
    console.error('   2. Create a free account');
    console.error('   3. Generate a license key: https://www.maxmind.com/en/accounts/current/license-key');
    console.error('   4. Add to .env file: MAXMIND_LICENSE_KEY=your_key_here');
    console.error('\n💡 Alternative - Manual download:');
    console.error('   1. Download from: https://dev.maxmind.com/geoip/geolite2-free-geolocation-data');
    console.error('   2. Extract GeoLite2-City.mmdb to ./data/ folder');
    process.exit(1);
  }

  // Create output directory
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const tarGzUrl = `https://download.maxmind.com/app/geoip_download?edition_id=GeoLite2-City&license_key=${LICENSE_KEY}&suffix=tar.gz`;
  const tempFile = join(OUTPUT_DIR, 'GeoLite2-City.tar.gz');

  try {
    console.log('📥 Downloading database...');
    
    // Use fetch to download
    const response = await fetch(tarGzUrl);
    if (!response.ok) {
      throw new Error(`Download failed: ${response.status} ${response.statusText}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    // Check if it's a valid tar.gz file
    if (buffer.length < 100) {
      console.error('❌ Downloaded file is too small. Check your license key.');
      console.error('   Response:', buffer.toString('utf8').substring(0, 200));
      process.exit(1);
    }

    console.log(`✅ Downloaded: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);
    console.log('\n⚠️  Manual extraction required:');
    console.log('   The database is in .tar.gz format.');
    console.log('   Please extract GeoLite2-City.mmdb and place it in ./data/');
    console.log('\n   Windows (with 7-Zip):');
    console.log('     7z x .\\data\\GeoLite2-City.tar.gz -o.\\data\\');
    console.log('     7z x .\\data\\GeoLite2-City.tar -o.\\data\\');
    console.log('     move .\\data\\GeoLite2-City_*\\GeoLite2-City.mmdb .\\data\\');
    console.log('\n   Linux/Mac:');
    console.log('     tar -xzf ./data/GeoLite2-City.tar.gz -C ./data/');
    console.log('     mv ./data/GeoLite2-City_*/GeoLite2-City.mmdb ./data/');
    console.log('     rm -rf ./data/GeoLite2-City.tar.gz ./data/GeoLite2-City.tar ./data/GeoLite2-City_*');
    
  } catch (error) {
    console.error('❌ Download failed:', error.message);
    process.exit(1);
  }
}

// Also provide a simple version that just checks if database exists
function checkDatabase() {
  if (existsSync(OUTPUT_FILE)) {
    const stats = statSync(OUTPUT_FILE);
    console.log('✅ GeoIP database found:', OUTPUT_FILE);
    console.log('   Size:', (stats.size / 1024 / 1024).toFixed(2), 'MB');
    console.log('   Last modified:', stats.mtime.toLocaleDateString('tr-TR'));
  } else {
    console.log('❌ GeoIP database not found at:', OUTPUT_FILE);
    console.log('\nRun "npm run db:geoip-download" to download it.');
  }
}

// Run based on argument
const command = process.argv[2] || 'check';

if (command === 'download') {
  downloadDatabase();
} else {
  checkDatabase();
}
