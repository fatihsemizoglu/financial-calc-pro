/**
 * Fix missing closing parens for asyncHandler wrappers.
 */
const fs = require('fs');
const path = require('path');

const filesToFix = [
  'server/routes/admin.ts',
  'server/routes/auth.ts',
  'server/routes/blog.ts',
  'server/routes/calculations.ts',
  'server/routes/categories.ts',
  'server/routes/comments.ts',
  'server/routes/media.ts',
  'server/routes/newsletter.ts',
  'server/routes/search.ts',
  'server/routes/updates.ts',
];

function fixFile(filePath) {
  const fullPath = path.join(process.cwd(), filePath);
  if (!fs.existsSync(fullPath)) {
    console.log(`Skipping ${filePath}`);
    return;
  }

  let content = fs.readFileSync(fullPath, 'utf-8');
  const lines = content.split('\n');
  const modifiedLines = [];
  let inAsyncHandlerBlock = false;
  let asyncHandlerIndent = '';
  let braceDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Detect start of asyncHandler wrapper
    if (trimmed.includes('asyncHandler(async') && trimmed.includes('=> {')) {
      inAsyncHandlerBlock = true;
      asyncHandlerIndent = line.match(/^(\s*)/)[1];
      braceDepth = 1;
      modifiedLines.push(line);
      continue;
    }

    if (inAsyncHandlerBlock) {
      // Count braces to track depth
      for (const ch of trimmed) {
        if (ch === '{') braceDepth++;
        if (ch === '}') braceDepth--;
      }

      // When we reach the closing of the arrow function (braceDepth === 0 after encountering })
      // We need to check if the line ends the asyncHandler
      if (braceDepth === 0 && trimmed.startsWith('}') && trimmed.includes(');')) {
        // This closes both the arrow function and the app.xxx call
        // Change }); to }));
        const fixedLine = line.replace(/\}\);\s*$/, '}));');
        modifiedLines.push(fixedLine);
        inAsyncHandlerBlock = false;
        continue;
      }
    }

    modifiedLines.push(line);
  }

  const newContent = modifiedLines.join('\n');
  if (newContent !== content) {
    fs.writeFileSync(fullPath, newContent, 'utf-8');
    console.log(`✅ Fixed closing parens in ${filePath}`);
  } else {
    console.log(`⏭️ No changes for ${filePath}`);
  }
}

filesToFix.forEach(fixFile);
console.log('\nDone!');
