const fs = require('fs');
const path = require('path');

// Map of file -> lines with TS1005 ')' expected errors
// These lines are the `);` closing the app.xxx call, but the preceding `},` doesn't close asyncHandler(
const fixes = {
  'server/routes/admin.ts': [120, 695, 709, 727, 750, 783, 914],
  'server/routes/auth.ts': [384, 415, 480, 501],
  'server/routes/calculations.ts': [245],
  'server/routes/media.ts': [126, 182, 258, 314, 343, 414],
};

Object.entries(fixes).forEach(([file, errorLines]) => {
  const fp = path.join(process.cwd(), file);
  if (!fs.existsSync(fp)) return;

  const lines = fs.readFileSync(fp, 'utf-8').split('\n');
  let modified = false;

  errorLines.forEach(errLine => {
    // TypeScript lines are 1-based
    const idx = errLine - 1;
    // The line before the error should be the closing of the arrow function: "    },"
    // It needs to become "    })," to also close asyncHandler(
    if (idx > 0) {
      const prevLine = lines[idx - 1];
      // Check if previous line is just indentation + "},"
      const match = prevLine.match(/^(\s+)\},(\s*)$/);
      if (match) {
        const indent = match[1];
        const trailing = match[2];
        lines[idx - 1] = `${indent}),${trailing}`;
        modified = true;
        console.log(`Fixed ${file}:${errLine} (line ${errLine - 1} changed to close asyncHandler)`);
      } else {
        // Maybe it's already "});" and we need to change the line with the error
        const errLineContent = lines[idx];
        const errMatch = errLineContent.match(/^(\s+)\);(\s*)$/);
        if (errMatch) {
          const indent = errMatch[1];
          const trailing = errMatch[2];
          lines[idx] = `${indent}));${trailing}`;
          modified = true;
          console.log(`Fixed ${file}:${errLine} (error line changed to close asyncHandler)`);
        }
      }
    }
  });

  if (modified) {
    fs.writeFileSync(fp, lines.join('\n'), 'utf-8');
  }
});

console.log('\nDone!');
