/**
 * Script to fix Express route handler TypeScript type issues.
 * Replaces (req: AuthenticatedRequest, res) patterns with proper Request/Response typing.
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
    console.log(`Skipping ${filePath} (not found)`);
    return;
  }

  let content = fs.readFileSync(fullPath, 'utf-8');
  const originalContent = content;

  // Add Request/Response imports if AuthenticatedRequest is imported
  if (content.includes('AuthenticatedRequest') && !content.includes("type Request, type Response")) {
    // Check if express import already has type imports
    if (content.includes("import { type Express } from 'express';")) {
      content = content.replace(
        "import { type Express } from 'express';",
        "import { type Express, type Request, type Response } from 'express';"
      );
    } else if (content.includes("import { Express } from 'express';")) {
      content = content.replace(
        "import { Express } from 'express';",
        "import { Express, Request, Response } from 'express';"
      );
    }
  }

  // Add asyncHandler import if not present
  if (!content.includes('asyncHandler')) {
    // Find a good place to insert the import
    const importLines = content.split('\n');
    const lastImportIndex = importLines.findLastIndex(line => line.startsWith('import '));
    if (lastImportIndex >= 0) {
      importLines.splice(lastImportIndex + 1, 0, "import { asyncHandler } from '../lib/asyncHandler.js';");
      content = importLines.join('\n');
    }
  }

  // Pattern 1: async (req: AuthenticatedRequest, res) => {
  // Replace with: asyncHandler(async (req: Request, res: Response) => {
  content = content.replace(
    /async \(req: AuthenticatedRequest, res\) => \{/g,
    'asyncHandler(async (req: Request, res: Response) => {\n    const authReq = req as AuthenticatedRequest;'
  );

  // Pattern 2: async (_req: AuthenticatedRequest, res) => {
  content = content.replace(
    /async \(_req: AuthenticatedRequest, res\) => \{/g,
    'asyncHandler(async (_req: Request, res: Response) => {'
  );

  // Pattern 3: async (req, res) => { (non-authenticated routes, wrap anyway for consistency)
  // Only wrap if not already wrapped and inside app.get/post/put/patch/delete
  // This is trickier, skip for now

  // Fix req.user references to use authReq.user inside handlers that were converted
  // But we need to be careful - only replace req.user, not req.params, req.query, req.body
  // Actually, for routes with AuthenticatedRequest, we added authReq = req as AuthenticatedRequest
  // But req.body, req.params, req.query still work on Request type
  // Only req.user needs to be changed to authReq.user

  // Let's find blocks that have authReq and replace req.user with authReq.user
  // This is complex with regex, let's use a simpler approach:
  // After adding authReq, replace req.user? with authReq.user
  // But we need to do this within the scope of each handler

  // Simpler: since req.body/params/query are on base Request too,
  // we can just replace all req.user with authReq.user in the whole file
  // after we added authReq declarations
  if (content.includes('const authReq = req as AuthenticatedRequest;')) {
    content = content.replace(/req\.user\?/g, 'authReq.user?');
    content = content.replace(/req\.user\b/g, 'authReq.user');
  }

  // Fix req.params.id! inside auth handlers - these don't need authReq
  // Actually req.params is on base Request, so it's fine

  if (content !== originalContent) {
    fs.writeFileSync(fullPath, content, 'utf-8');
    console.log(`✅ Fixed ${filePath}`);
  } else {
    console.log(`⏭️ No changes needed for ${filePath}`);
  }
}

filesToFix.forEach(fixFile);
console.log('\nDone! Run `npm run check` to verify TypeScript errors are reduced.');
