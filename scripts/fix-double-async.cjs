const fs = require('fs');
const path = require('path');

const files = [
  'server/routes/blog.ts',
  'server/routes/calculations.ts',
];

files.forEach(file => {
  const fp = path.join(process.cwd(), file);
  let content = fs.readFileSync(fp, 'utf-8');
  const original = content;
  // Replace double asyncHandler wrapping
  content = content.replace(/asyncHandler\(asyncHandler\(/g, 'asyncHandler(');
  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Fixed double asyncHandler in', file);
  }
});
