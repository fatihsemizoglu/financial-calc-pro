// Prints gzip sizes of built JS chunks, sorted desc.
import { readFileSync, readdirSync } from 'fs';
import { gzipSync } from 'zlib';
import { join } from 'path';

const dir = join(process.cwd(), 'dist', 'public', 'assets', 'js');
let files;
try {
  files = readdirSync(dir).filter((f) => f.endsWith('.js'));
} catch {
  console.log('NO BUILD OUTPUT at ' + dir);
  process.exit(0);
}

const rows = files.map((f) => {
  const raw = readFileSync(join(dir, f));
  return { name: f, gzip: gzipSync(raw).length / 1024 };
});
rows.sort((a, b) => b.gzip - a.gzip);
let total = 0;
for (const r of rows) {
  total += r.gzip;
  console.log(`${r.gzip.toFixed(1).padStart(8)}KB gzip  ${r.name}`);
}
console.log('TOTAL:', total.toFixed(1) + 'KB gzip');
