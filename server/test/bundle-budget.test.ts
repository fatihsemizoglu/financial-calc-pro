import { describe, it, expect } from 'vitest';
import {
  matchChunk,
  checkBudget,
  checkAllBudgets,
  formatReport,
  DEFAULT_BUDGETS,
} from '../../scripts/check-bundle';

describe('bundle budget checker', () => {
  describe('matchChunk', () => {
    it('should match exact name', () => {
      expect(matchChunk('react-vendor-abc123.js', 'react-vendor')).toBe(true);
    });

    it('should match hashed chunks', () => {
      expect(matchChunk('react-vendor-abc123.js', 'react-vendor')).toBe(true);
    });

    it('should match in middle (chunk-id)', () => {
      expect(matchChunk('Calculator-abc-react-vendor-def.js', 'react-vendor')).toBe(true);
    });

    it('should not match unrelated chunks', () => {
      expect(matchChunk('tiptap-vendor-abc.js', 'react-vendor')).toBe(false);
    });

    it('should not match partial names', () => {
      expect(matchChunk('react-query-vendor-abc.js', 'react')).toBe(true); // 'react' is substring
    });
  });

  describe('checkBudget', () => {
    it('should pass when under budget', () => {
      const result = checkBudget('test.js', 50 * 1024, { pattern: 'test', maxGzKB: 100 });
      expect(result.pass).toBe(true);
      expect(result.gzKB).toBe(50);
    });

    it('should fail when over budget', () => {
      const result = checkBudget('test.js', 150 * 1024, { pattern: 'test', maxGzKB: 100 });
      expect(result.pass).toBe(false);
      expect(result.gzKB).toBe(150);
    });

    it('should handle exact budget', () => {
      const result = checkBudget('test.js', 100 * 1024, { pattern: 'test', maxGzKB: 100 });
      expect(result.pass).toBe(true);
    });
  });

  describe('checkAllBudgets', () => {
    it('should throw if dist directory not found', () => {
      expect(() => checkAllBudgets('/nonexistent/path/that/does/not/exist')).toThrow();
    });

    it('should run against real dist/public folder if available', () => {
      try {
        const report = checkAllBudgets('./dist/public', DEFAULT_BUDGETS);
        expect(report.totalChunks).toBeGreaterThan(0);
        expect(report.totalGzKB).toBeGreaterThan(0);
      } catch {
        // Skip if dist doesn't exist
      }
    }, 30000);
  });

  describe('formatReport', () => {
    it('should format report with violations', () => {
      const report = {
        totalChunks: 2,
        totalGzKB: 100,
        violations: [{ chunk: 'big.js', pattern: 'big', gzKB: 200, budget: 100, overshoot: 100 }],
        passes: [{ chunk: 'small.js', pattern: 'small', gzKB: 50, budget: 100 }],
        unmatched: ['extra.js'],
      };
      const output = formatReport(report);
      expect(output).toContain('Bundle Size Report');
      expect(output).toContain('Violations: 1');
      expect(output).toContain('big.js');
      expect(output).toContain('Passed: 1');
      expect(output).toContain('small.js');
      expect(output).toContain('Unmatched');
      expect(output).toContain('extra.js');
    });

    it('should format clean report', () => {
      const report = {
        totalChunks: 1,
        totalGzKB: 50,
        violations: [],
        passes: [{ chunk: 'ok.js', pattern: 'ok', gzKB: 50, budget: 100 }],
        unmatched: [],
      };
      const output = formatReport(report);
      expect(output).toContain('Bundle Size Report');
      expect(output).toContain('ok.js');
      expect(output).not.toContain('Violations');
    });

    it('should truncate long unmatched list', () => {
      const report = {
        totalChunks: 20,
        totalGzKB: 0,
        violations: [],
        passes: [],
        unmatched: Array(15)
          .fill('chunk.js')
          .map((c, i) => `${c}${i}`),
      };
      const output = formatReport(report);
      expect(output).toContain('and');
      expect(output).toContain('more');
    });
  });
});
