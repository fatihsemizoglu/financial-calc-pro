import fs from 'fs';

const sql = fs.readFileSync('financialcalc.sql', 'utf8');
const lines = sql.split('\n');

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('gelismis-yakit-hesaplayici')) {
    const line = lines[i];
    const idx = line.indexOf('<!DOCTYPE');
    if (idx === -1) {
      console.error('DOCTYPE not found');
      process.exit(1);
    }

    let html = line.substring(idx);
    // Remove trailing SQL closing
    html = html.replace(/'[)]?[,;]?\s*$/, '');

    // Unescape SQL escapes
    html = html.replace(/\\n/g, '\n');
    html = html.replace(/\\t/g, '\t');
    html = html.replace(/\\"/g, '"');
    html = html.replace(/\\\\/g, '\\');

    fs.writeFileSync('yakit-hesaplayici.html', html);
    console.log('Extracted! Length:', html.length);
    console.log('First 100 chars:', html.substring(0, 100));
    console.log(
      'Has onload or auto-calc:',
      html.includes('onload') || html.includes('btn.click') || html.includes('auto'),
    );
    break;
  }
}
