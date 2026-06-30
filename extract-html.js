import fs from 'fs';
const sql = fs.readFileSync('financialcalc.sql', 'utf8');
const lines = sql.split('\n');

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.includes('gelismis-yakit-hesaplayici') && line.includes('custom_html')) {
    const raw = line;
    const valuesStart = raw.indexOf('(');
    let remaining = raw.substring(valuesStart + 1);

    let parenDepth = 0;
    let inString = false;
    let commaCount = 0;
    let customHtmlStart = -1;
    let customHtmlEnd = -1;

    for (let j = 0; j < remaining.length; j++) {
      const ch = remaining[j];

      if (ch === "'" && !inString) {
        inString = true;
        continue;
      }

      if (ch === "'" && inString) {
        if (j + 1 < remaining.length && remaining[j + 1] === "'") {
          j++;
          continue;
        }
        inString = false;
        continue;
      }

      if (!inString) {
        if (ch === '(') parenDepth++;
        else if (ch === ')') {
          parenDepth--;
          if (parenDepth === 0) break;
        } else if (ch === ',') {
          commaCount++;
          if (commaCount === 15 && customHtmlStart === -1) {
            customHtmlStart = j + 1;
          }
        }
      }
    }

    // Extract the custom_html value
    if (customHtmlStart !== -1) {
      let fieldContent = remaining.substring(customHtmlStart);
      // Remove leading whitespace
      fieldContent = fieldContent.trim();

      // Check if it starts with NULL
      if (fieldContent.startsWith('NULL')) {
        console.log('custom_html is NULL');
        process.exit(0);
      }

      // Must start with '
      if (fieldContent.startsWith("'")) {
        let extracted = '';
        let k = 1;
        while (k < fieldContent.length) {
          if (
            fieldContent[k] === "'" &&
            (k + 1 >= fieldContent.length || fieldContent[k + 1] !== "'")
          ) {
            break;
          } else if (fieldContent[k] === "'" && fieldContent[k + 1] === "'") {
            extracted += "'";
            k += 2;
          } else {
            extracted += fieldContent[k];
            k++;
          }
        }
        // Unescape \n
        extracted = extracted.replace(/\\n/g, '\n');
        fs.writeFileSync('original-yakit-hesaplayici.html', extracted);
        console.log('OK');
      }
    }
    break;
  }
}
