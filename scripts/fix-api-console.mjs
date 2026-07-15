import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const apiIndexPath = path.resolve(__dirname, '../api/index.ts');

console.log('Reading api/index.ts...');
let content = fs.readFileSync(apiIndexPath, 'utf-8');

// Add logger import if not already present
if (!content.includes("from '../server/lib/logger.js'")) {
  // Add import after the last import statement
  const lastImportMatch = content.match(/(import[^;]+;)/g);
  if (lastImportMatch) {
    const lastImport = lastImportMatch[lastImportMatch.length - 1];
    const lastImportIndex = content.lastIndexOf(lastImport) + lastImport.length;
    content = content.slice(0, lastImportIndex) + 
      "\nimport { logger } from '../server/lib/logger.js';" + 
      content.slice(lastImportIndex);
  }
}

// Replace console.error patterns
const consoleErrorPatterns = [
  { old: /console\.error\('([^']+)'([^)]*)\)/g, new: "logger.error('$1', $2)" },
  { old: /console\.error\("([^"]+)"([^)]*)\)/g, new: 'logger.error("$1", $2)' },
];

// Replace console.log patterns  
const consoleLogPatterns = [
  { old: /console\.log\('([^']+)'([^)]*)\)/g, new: "logger.info('$1', $2)" },
  { old: /console\.log\("([^"]+)"([^)]*)\)/g, new: 'logger.info("$1", $2)' },
];

// Replace console.warn patterns
const consoleWarnPatterns = [
  { old: /console\.warn\('([^']+)'([^)]*)\)/g, new: "logger.warn('$1', $2)" },
  { old: /console\.warn\("([^"]+)"([^)]*)\)/g, new: 'logger.warn("$1", $2)' },
];

// Simple replacements for common patterns
content = content.replace(
  /console\.log\('Blog POST body:', JSON\.stringify\(body\)\.slice\(0, 500\)\);/g,
  "logger.info('Blog POST body:', { body: JSON.stringify(body).slice(0, 500) });"
);

content = content.replace(
  /console\.log\('Debug request received:',\s*\{[^}]+\}\);/g,
  "logger.debug('Debug request received');"
);

content = content.replace(
  /console\.log\('[A-Za-z/\[\]]+'[^)]*\);/g,
  (match) => {
    const msg = match.match(/'([^']+)'/)?.[1] || match.replace(/console\.log\(|\);/g, '');
    return `logger.info('${msg}');`;
  }
);

fs.writeFileSync(apiIndexPath, content);
console.log('✅ api/index.ts console statements converted to logger');