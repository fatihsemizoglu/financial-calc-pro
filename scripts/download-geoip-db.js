/**
 * Download MaxMind GeoLite2 City Database
 *
 * Usage:
 *   npm run db:geoip-download   # download the .tar.gz archive (manual extract)
 *   npm run db:geoip-prepare    # download + extract + cleanup (build-friendly)
 *   npm run db:geoip-check      # verify the .mmdb file exists
 *
 * Requires MAXMIND_ACCOUNT_ID and MAXMIND_LICENSE_KEY env vars.
 * Free account:   https://www.maxmind.com/en/geolite2/signup
 * Account + key:  https://www.maxmind.com/en/accounts/current/license-key
 *
 * NOTE (2024+): MaxMind deprecated the legacy `?license_key=` query-param auth.
 * Authentication is now HTTP Basic with the ACCOUNT ID as username and the
 * LICENSE KEY as password.
 */

import { existsSync, mkdirSync, readdirSync, rmSync, renameSync, statSync, writeFileSync } from 'fs';
import { spawnSync } from 'child_process';
import { join } from 'path';

const ACCOUNT_ID = process.env.MAXMIND_ACCOUNT_ID;
const LICENSE_KEY = process.env.MAXMIND_LICENSE_KEY;
const OUTPUT_DIR = join(process.cwd(), 'data');
const OUTPUT_FILE = join(OUTPUT_DIR, 'GeoLite2-City.mmdb');
const TAR_GZ_FILE = join(OUTPUT_DIR, 'GeoLite2-City.tar.gz');

/**
 * Download the GeoLite2-City.tar.gz archive.
 * Returns true on success, false on any failure (never throws / never exits).
 */
async function downloadDatabase() {
  console.log('🌍 MaxMind GeoLite2 Database Downloader\n');

  if (!ACCOUNT_ID || !LICENSE_KEY) {
    console.error('❌ MAXMIND_ACCOUNT_ID or MAXMIND_LICENSE_KEY not set!');
    console.error('\n📋 Steps to get a free account + license key:');
    console.error('   1. Go to: https://www.maxmind.com/en/geolite2/signup');
    console.error('   2. Create a free account');
    console.error(
      '   3. Generate a license key: https://www.maxmind.com/en/accounts/current/license-key',
    );
    console.error('   4. Add to .env file:');
    console.error('      MAXMIND_ACCOUNT_ID=your_numeric_account_id');
    console.error('      MAXMIND_LICENSE_KEY=your_key_here');
    return false;
  }

  // Create output directory
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Basic auth: account ID as username, license key as password
  const auth = Buffer.from(`${ACCOUNT_ID}:${LICENSE_KEY}`).toString('base64');
  const url =
    'https://download.maxmind.com/geoip/databases/GeoLite2-City/download?suffix=tar.gz';

  // MaxMind occasionally returns transient 4xx/5xx (we hit temporary 401s
  // during initial setup) — retry before giving up.
  const MAX_ATTEMPTS = 3;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      console.log(`📥 Downloading database (account ${ACCOUNT_ID}) — attempt ${attempt}/${MAX_ATTEMPTS}...`);

      const response = await fetch(url, {
        headers: { Authorization: `Basic ${auth}` },
        redirect: 'follow',
      });
      if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(
          `${response.status} ${response.statusText} ${body.slice(0, 200)}`,
        );
      }

      const buffer = Buffer.from(await response.arrayBuffer());

      // Sanity check: valid gzip archive starts with 1f 8b magic bytes
      if (buffer.length < 100 || buffer[0] !== 0x1f || buffer[1] !== 0x8b) {
        throw new Error('response is too small or not a valid gzip archive');
      }

      // Save the archive (the previous version never wrote the file to disk!)
      writeFileSync(TAR_GZ_FILE, buffer);
      console.log(`✅ Downloaded: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);
      console.log(`   Saved to: ${TAR_GZ_FILE}`);
      return true;
    } catch (error) {
      console.error(`❌ Download attempt ${attempt} failed: ${error.message}`);
      if (attempt < MAX_ATTEMPTS) {
        const waitMs = attempt * 2000;
        console.log(`   Retrying in ${waitMs / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
    }
  }
  return false;
}

/**
 * Extract the downloaded archive into ./data/GeoLite2-City.mmdb and clean up.
 * Best-effort: returns true on success, false on failure (no throw / no exit).
 */
function extractDatabase() {
  try {
    console.log('📦 Extracting GeoLite2-City.mmdb...');

    // Windows gotcha: GNU tar treats drive-letter paths like "C:\\..." (or
    // "C:/...") as a remote host:path and fails with "Cannot connect to C:".
    // --force-local makes it treat the archive as a plain local file; forward
    // slashes keep the same script valid on Linux (Vercel build images).
    const posixDir = OUTPUT_DIR.replace(/\\/g, '/');
    const posixFile = TAR_GZ_FILE.replace(/\\/g, '/');
    const result = spawnSync('tar', ['--force-local', '-xzf', posixFile, '-C', posixDir], {
      stdio: 'inherit',
    });
    if (result.status !== 0) {
      if (result.error) throw new Error(`tar could not be run: ${result.error.message}`);
      throw new Error(`tar exited with code ${result.status}`);
    }

    const dirs = readdirSync(OUTPUT_DIR).filter((name) => name.startsWith('GeoLite2-City_'));
    if (dirs.length === 0) {
      throw new Error('Extraction produced no GeoLite2-City_* directory');
    }

    const extracted = join(OUTPUT_DIR, dirs[0], 'GeoLite2-City.mmdb');
    if (!existsSync(extracted)) {
      throw new Error(`Extracted directory has no GeoLite2-City.mmdb (found ${dirs[0]})`);
    }

    renameSync(extracted, OUTPUT_FILE);
    rmSync(join(OUTPUT_DIR, dirs[0]), { recursive: true, force: true });
    rmSync(TAR_GZ_FILE, { force: true });

    console.log('✅ GeoIP database ready:', OUTPUT_FILE);
    return true;
  } catch (error) {
    console.error('❌ Extraction failed:', error.message);
    return false;
  }
}

/**
 * Build-friendly full prepare: download (with retries) + extract + cleanup.
 *
 * STRICT by design: vercel.json's functions.includeFiles points at
 * data/GeoLite2-City.mmdb, so the file must exist when Vercel packages the
 * function. Failing loudly (instead of best-effort) makes provisioning
 * problems surface immediately — with a clear, actionable error — rather than
 * silently shipping a function without geolocation (or tripping Vercel's
 * function bundling). Transient MaxMind errors are absorbed by the retry loop.
 */
async function prepareDatabase() {
  console.log('🌍 GeoIP build prepare (download + extract)\n');
  if (!(await downloadDatabase())) {
    console.error('\n❌ GeoIP download failed after retries.');
    console.error('   The build MUST stop here: vercel.json promises the .mmdb file');
    console.error('   (functions.includeFiles), so it has to exist when Vercel packages');
    console.error('   the function. Fix one of these and redeploy:');
    console.error('   • MAXMIND_ACCOUNT_ID / MAXMIND_LICENSE_KEY (Vercel → Project');
    console.error('     Settings → Environment Variables; note free keys expire)');
    console.error('   • MaxMind download availability / network');
    process.exit(1);
  }
  if (!extractDatabase()) {
    console.error('\n❌ GeoIP extraction failed — see tar output above.');
    console.error('   Build stopped for the same includeFiles reason (see download-geoip-db.js).');
    process.exit(1);
  }
  console.log('✅ GeoIP ready for the Serverless Function bundle.');
}

// Simple check that verifies the database exists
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

if (command === 'prepare') {
  // Best-effort by design: this step must never break the build, so the
  // process always exits 0 (failures are logged loudly above).
  prepareDatabase().then(() => process.exit(0));
} else if (command === 'download') {
  downloadDatabase().then((ok) => {
    if (!ok) process.exit(1);
    console.log('\n⚠️  Manual extraction required:');
    console.log('   The database is in .tar.gz format. Extract GeoLite2-City.mmdb into ./data/:');
    console.log('   tar -xzf ./data/GeoLite2-City.tar.gz -C ./data/');
    console.log('   mv ./data/GeoLite2-City_*/GeoLite2-City.mmdb ./data/');
    console.log('   rm -rf ./data/GeoLite2-City.tar.gz ./data/GeoLite2-City_*');
  });
} else {
  checkDatabase();
}
