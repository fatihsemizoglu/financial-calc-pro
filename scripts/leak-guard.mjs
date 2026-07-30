#!/usr/bin/env node
/**
 * Pre-commit Secret Leak Guard
 *
 * Scans staged files for common secret patterns before allowing a commit.
 * Exits with code 1 (blocking the commit) if any potential secret is found.
 */
import { execSync } from 'child_process';

const SECRET_PATTERNS = [
  {
    name: 'Supabase Service Role Key',
    pattern: /SUPABASE_SERVICE_ROLE_KEY\s*=\s*['"][A-Za-z0-9]{20,}['"]/,
  },
  { name: 'JWT Secret', pattern: /JWT_SECRET\s*=\s*['"][A-Za-z0-9]{20,}['"]/ },
  { name: 'Password Pepper', pattern: /PASSWORD_PEPPER\s*=\s*['"][A-Za-z0-9]{10,}['"]/ },
  { name: 'SendGrid API Key', pattern: /SG\.[A-Za-z0-9]{20,}/ },
  { name: 'Stripe Secret Key', pattern: /sk_[live|test]_[A-Za-z0-9]{20,}/ },
  { name: 'RSA Private Key', pattern: /-----BEGIN RSA PRIVATE KEY-----/ },
  { name: 'OpenSSH Private Key', pattern: /-----BEGIN OPENSSH PRIVATE KEY-----/ },
  { name: 'AWS Access Key', pattern: /AKIA[0-9A-Z]{16}/ },
  { name: 'Generic API Key assignment', pattern: /api[_-]?key\s*=\s*['"][A-Za-z0-9]{32,}['"]/i },
];

// Get staged files
let stagedFiles;
try {
  stagedFiles = execSync('git diff --cached --name-only --diff-filter=ACM', { encoding: 'utf-8' })
    .trim()
    .split('\n')
    .filter((f) => f.length > 0);
} catch {
  console.log('[leak-guard] No staged files or not in a git repo. Skipping.');
  process.exit(0);
}

if (stagedFiles.length === 0) {
  process.exit(0);
}

// Skip .env.example, documentation, and self (contains regex patterns)
const skipFiles = [
  '.env.example',
  '.env.sample',
  'README.md',
  'AGENTS.md',
  'scripts/leak-guard.mjs',
  '.github/workflows/ci.yml',
];
const codeExtensions = ['.ts', '.tsx', '.js', '.jsx', '.json', '.env', '.yml', '.yaml', '.mjs'];

let secretsFound = false;

for (const file of stagedFiles) {
  if (skipFiles.some((s) => file.endsWith(s))) continue;
  if (!codeExtensions.some((ext) => file.endsWith(ext))) continue;

  let content;
  try {
    content = execSync(`git show :${file}`, { encoding: 'utf-8' });
  } catch {
    continue;
  }

  for (const { name, pattern } of SECRET_PATTERNS) {
    if (pattern.test(content)) {
      console.error(
        `\x1b[31m[leak-guard] ERROR: Potential secret "${name}" detected in ${file}\x1b[0m`,
      );
      secretsFound = true;
    }
  }
}

if (secretsFound) {
  console.error('\n\x1b[31m[leak-guard] Commit blocked: potential secrets detected.\x1b[0m');
  console.error('[leak-guard] Remove the secrets and try again.\n');
  process.exit(1);
} else {
  console.log('\x1b[32m[leak-guard] No secrets detected in staged files.\x1b[0m');
  process.exit(0);
}
