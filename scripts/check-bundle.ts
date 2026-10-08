/**
 * Bundle Size Budget Checker
 *
 * Reads the dist/ folder and checks gzipped bundle sizes against configured budgets.
 * Used in CI to prevent regressions.
 */

import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { gzipSync } from 'zlib';

export interface BundleBudget {
  /** Glob-like pattern (e.g., "react-vendor", "tiptap-vendor") */
  pattern: string;
  /** Max gzipped size in KB */
  maxGzKB: number;
  /** Optional description */
  description?: string;
}

export const DEFAULT_BUDGETS: BundleBudget[] = [
  // ── Vendor chunks ────────────────────────────────────────────────
  { pattern: 'react-vendor', maxGzKB: 55, description: 'React core' },
  { pattern: 'react-query-vendor', maxGzKB: 15, description: 'TanStack Query' },
  { pattern: 'ui-icons', maxGzKB: 20, description: 'Lucide icons' },
  { pattern: 'animation-vendor', maxGzKB: 50, description: 'Framer Motion' },
  { pattern: 'router-vendor', maxGzKB: 5, description: 'Wouter router' },
  { pattern: 'tiptap-vendor', maxGzKB: 170, description: 'Tiptap editor' },
  { pattern: 'charts-vendor', maxGzKB: 140, description: 'Recharts' },
  { pattern: 'sanitize-vendor', maxGzKB: 15, description: 'DOMPurify' },
  { pattern: 'ui-utils', maxGzKB: 5, description: 'clsx + cva' },
  // ── Lazy-loaded export chunks (not on first paint) ───────────────
  { pattern: 'jspdf.plugin.autotable', maxGzKB: 20, description: 'PDF tables plugin (lazy)' },
  { pattern: 'jspdf', maxGzKB: 150, description: 'PDF export (lazy)' },
  { pattern: 'html2canvas', maxGzKB: 55, description: 'Canvas capture for share image (lazy)' },
  { pattern: 'index.es', maxGzKB: 60, description: 'canvg — jspdf SVG support (lazy)' },
  // ── First-paint & high-traffic page chunks ───────────────────────
  // Entry chunk adları vite.config.ts `rollupOptions.input` anahtarlarından gelir:
  //   main  → client/index.html (tam SPA)
  //   embed → client/embed.html (hafif iframe widget)
  // Bu kalıplar catch-all ('*') kalıbından ÖNCE gelmelidir.
  { pattern: 'main', maxGzKB: 85, description: 'Main entry bundle (client/index.html)' },
  { pattern: 'embed', maxGzKB: 25, description: 'Embed widget entry (client/embed.html)' },
  { pattern: 'Home', maxGzKB: 20, description: 'Home page' },
  { pattern: 'Login', maxGzKB: 35, description: 'Login page' },
  { pattern: 'CalculationDetail', maxGzKB: 30, description: 'Calculation detail page' },
  { pattern: 'Calculations', maxGzKB: 30, description: 'Calculations listing' },
  { pattern: 'CalcForm', maxGzKB: 30, description: 'Calculation form' },
  { pattern: 'CalculationResultEditor', maxGzKB: 25, description: 'Result editor (Tiptap)' },
  { pattern: 'TrafficDashboard', maxGzKB: 65, description: 'Traffic dashboard' },
  { pattern: 'BlogForm', maxGzKB: 25, description: 'Blog editor form' },
  { pattern: 'AdvancedSettings', maxGzKB: 20, description: 'Advanced settings page' },
  { pattern: 'excelExport', maxGzKB: 20, description: 'Excel export (lazy)' },
  { pattern: 'ShareCard', maxGzKB: 10, description: 'Share card' },
  { pattern: 'Dashboard', maxGzKB: 15, description: 'Admin dashboard' },
  // ── Catch-all: every unmatched chunk gets this budget ────────────
  // Must be last — pattern '*' matches everything. Prevents new
  // oversized pages from landing in CI without an explicit budget.
  { pattern: '*', maxGzKB: 20, description: 'Fallback budget (unmatched chunk)' },
];

/**
 * Get gzipped size of a file (in bytes)
 */
function getGzSize(filePath: string): number {
  const content = readFileSync(filePath);
  return gzipSync(content).length;
}

/**
 * Check a single chunk against budget
 */
export function checkBudget(
  chunkName: string,
  gzSizeBytes: number,
  budget: BundleBudget,
): { pass: boolean; gzKB: number; budget: number } {
  const gzKB = Math.round(gzSizeBytes / 1024);
  return {
    pass: gzKB <= budget.maxGzKB,
    gzKB,
    budget: budget.maxGzKB,
  };
}

/**
 * Match chunk filename against budget pattern.
 * Pattern '*' is a catch-all fallback (must be placed last in the list).
 */
export function matchChunk(filename: string, pattern: string): boolean {
  if (pattern === '*') return true;
  return filename.startsWith(pattern) || filename.includes(`-${pattern}`);
}

/**
 * Resolve the first matching budget for a chunk filename.
 * Order matters: the list is scanned top-down and the first match wins,
 * so specific patterns must precede the '*' catch-all.
 */
export function resolveBudget(
  filename: string,
  budgets: BundleBudget[] = DEFAULT_BUDGETS,
): BundleBudget | undefined {
  return budgets.find((budget) => matchChunk(filename, budget.pattern));
}

/**
 * Run full budget check on a directory
 */
export interface BudgetReport {
  totalChunks: number;
  totalGzKB: number;
  violations: Array<{
    chunk: string;
    pattern: string;
    gzKB: number;
    budget: number;
    overshoot: number;
  }>;
  passes: Array<{
    chunk: string;
    pattern: string;
    gzKB: number;
    budget: number;
  }>;
  unmatched: string[];
}

export function checkAllBudgets(
  distPath: string,
  budgets: BundleBudget[] = DEFAULT_BUDGETS,
): BudgetReport {
  const jsDir = join(distPath, 'assets', 'js');
  const files: string[] = [];
  try {
    files.push(...readdirSync(jsDir).filter((f) => f.endsWith('.js')));
  } catch {
    throw new Error(`Cannot read ${jsDir}`);
  }

  const report: BudgetReport = {
    totalChunks: files.length,
    totalGzKB: 0,
    violations: [],
    passes: [],
    unmatched: [],
  };

  let totalBytes = 0;
  for (const file of files) {
    const filePath = join(jsDir, file);
    if (statSync(filePath).isDirectory()) continue;
    const gzSize = getGzSize(filePath);
    totalBytes += gzSize;

    const budget = resolveBudget(file, budgets);
    if (!budget) {
      report.unmatched.push(file);
      continue;
    }

    const result = checkBudget(file, gzSize, budget);
    const overshoot = result.gzKB - result.budget;
    if (result.pass) {
      report.passes.push({
        chunk: file,
        pattern: budget.pattern,
        gzKB: result.gzKB,
        budget: result.budget,
      });
    } else {
      report.violations.push({
        chunk: file,
        pattern: budget.pattern,
        gzKB: result.gzKB,
        budget: result.budget,
        overshoot,
      });
    }
  }

  report.totalGzKB = Math.round(totalBytes / 1024);
  return report;
}

/**
 * Format report as human-readable string
 */
export function formatReport(report: BudgetReport): string {
  const lines: string[] = [];
  lines.push(`\n📦 Bundle Size Report`);
  lines.push(`═══════════════════════════════════════════════`);
  lines.push(`Total chunks: ${report.totalChunks} | Total gz: ${report.totalGzKB} KB\n`);

  if (report.violations.length > 0) {
    lines.push(`❌ Violations: ${report.violations.length}`);
    for (const v of report.violations) {
      lines.push(`   ${v.chunk}: ${v.gzKB} KB > ${v.budget} KB budget (+${v.overshoot} KB)`);
    }
    lines.push('');
  }

  if (report.passes.length > 0) {
    lines.push(`✅ Passed: ${report.passes.length}`);
    for (const p of report.passes) {
      const pct = Math.round((p.gzKB / p.budget) * 100);
      lines.push(`   ${p.chunk}: ${p.gzKB}/${p.budget} KB (${pct}%)`);
    }
    lines.push('');
  }

  if (report.unmatched.length > 0) {
    lines.push(`ℹ️  Unmatched chunks (no budget defined): ${report.unmatched.length}`);
    for (const f of report.unmatched.slice(0, 10)) {
      lines.push(`   ${f}`);
    }
    if (report.unmatched.length > 10) {
      lines.push(`   ... and ${report.unmatched.length - 10} more`);
    }
  }

  return lines.join('\n');
}

/**
 * Run as CLI: node --experimental-strip-types scripts/check-bundle.ts [dist-path]
 */
export function runCLI(): number {
  const arg = process.argv[2];
  const distPath = arg && !arg.startsWith('-') ? arg : './dist/public';
  const report = checkAllBudgets(distPath);
  console.log(formatReport(report));

  if (report.violations.length > 0) {
    console.error(`\n❌ Bundle budget check FAILED: ${report.violations.length} violation(s)`);
    return 1;
  }

  console.log(`\n✅ Bundle budget check PASSED`);
  return 0;
}

// Auto-execute when run as CLI
const scriptArg = process.argv[1];
if (scriptArg && scriptArg.endsWith('check-bundle.ts')) {
  process.exit(runCLI());
}
