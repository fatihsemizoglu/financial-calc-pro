import fs from 'fs';

let html = fs.readFileSync('yakit-hesaplayici.html', 'utf8');

// Replace SQL-escaped single quotes (\') with regular single quotes (')
// The SQL dump used \' to escape quotes inside SQL strings
html = html.replaceAll("\\'", "'");

fs.writeFileSync('yakit-hesaplayici.html', html);

// Verify
const idx = html.indexOf('querySelectorAll');
console.log('Fixed querySelectorAll:', html.substring(idx, idx + 30));

// Write JS for syntax check
const match = html.match(/<script>([\s\S]*?)<\/script>/i);
if (match) {
  fs.writeFileSync('_temp_check.js', match[1]);
  console.log('JS extracted for syntax check');
}
