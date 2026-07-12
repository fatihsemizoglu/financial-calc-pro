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
  { pattern: 'react-vendor', maxGzKB: 50, description: 'React core' },
  { pattern: 'react-query-vendor', maxGzKB: 15, description: 'TanStack Query' },
  { pattern: 'ui-icons', maxGzKB: 15, description: 'Lucide icons' },
  { pattern: 'animation-vendor', maxGzKB: 45, description: 'Framer Motion' },
  { pattern: 'router-vendor', maxGzKB: 5, description: 'Wouter router' },
  { pattern: 'tiptap-vendor', maxGzKB: 150, description: 'Tiptap editor' },
  { pattern: 'charts-vendor', maxGzKB: 130, description: 'Recharts' },
  { pattern: 'jspdf', maxGzKB: 150, description: 'PDF export' },
  { pattern: 'index-DHCG', maxGzKB: 100, description: 'Main bundle' },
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
 * Match chunk filename against budget pattern
 */
export function matchChunk(filename: string, pattern: string): boolean {
  return filename.startsWith(pattern) || filename.includes(`-${pattern}`);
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

    let matched = false;
    for (const budget of budgets) {
      if (matchChunk(file, budget.pattern)) {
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
        matched = true;
        break;
      }
    }
    if (!matched) report.unmatched.push(file);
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
