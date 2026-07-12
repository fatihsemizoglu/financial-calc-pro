const fs = require('fs');
const path = require('path');

const files = [
  'server/routes/admin.ts',
  'server/routes/auth.ts',
  'server/routes/calculations.ts',
  'server/routes/media.ts',
];

files.forEach(file => {
  const fp = path.join(process.cwd(), file);
  if (!fs.existsSync(fp)) return;

  let content = fs.readFileSync(fp, 'utf-8');
  const original = content;

  // Fix lines that were incorrectly changed from "    }," to "    ),"
  // They should be "    })," to close both the arrow function and asyncHandler(
  content = content.replace(/^(\s+)\),\s*$/gm, '$1}),');

  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Fixed paren typo in', file);
  }
});

console.log('\nDone!');
