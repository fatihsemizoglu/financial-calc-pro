import { describe, it, expect } from 'vitest';
import {
  mulberry32,
  standardNormal,
  percentile,
  runMonteCarlo,
  buildHistogram,
} from './monteCarlo';

describe('mulberry32', () => {
  it('produces deterministic sequences for the same seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const seqA = [a(), a(), a(), a()];
    const seqB = [b(), b(), b(), b()];
    expect(seqA).toEqual(seqB);
  });

  it('produces values in [0, 1)', () => {
    const rng = mulberry32(7);
    for (let i = 0; i < 1000; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('different seeds give different sequences', () => {
    const a = mulberry32(1)();
    const b = mulberry32(2)();
    expect(a).not.toEqual(b);
  });
});

describe('standardNormal', () => {
  it('has mean ~0 and std ~1 over a large sample', () => {
    const rng = mulberry32(123);
    const n = 20000;
    let sum = 0;
    let sumSq = 0;
    for (let i = 0; i < n; i++) {
      const z = standardNormal(rng);
      sum += z;
      sumSq += z * z;
    }
    const mean = sum / n;
    const variance = sumSq / n - mean * mean;
    expect(Math.abs(mean)).toBeLessThan(0.05);
    expect(Math.abs(Math.sqrt(variance) - 1)).toBeLessThan(0.05);
  });
});

describe('percentile', () => {
  it('returns the single value for one-element arrays', () => {
    expect(percentile([5], 50)).toBe(5);
  });

  it('interpolates linearly', () => {
    const sorted = [10, 20, 30, 40];
    expect(percentile(sorted, 0)).toBe(10);
    expect(percentile(sorted, 100)).toBe(40);
    expect(percentile(sorted, 50)).toBe(25);
    expect(percentile(sorted, 25)).toBeCloseTo(17.5, 10);
  });

  it('returns NaN for empty input', () => {
    expect(percentile([], 50)).toBeNaN();
  });
});

describe('runMonteCarlo', () => {
  const baseParams = {
    initialCapital: 10000,
    monthlyContribution: 1000,
    years: 5,
    annualReturn: 0.15,
    annualVolatility: 0.2,
    simulations: 500,
  };

  it('is deterministic with a seeded RNG', () => {
    const r1 = runMonteCarlo(baseParams, mulberry32(99));
    const r2 = runMonteCarlo(baseParams, mulberry32(99));
    expect(r1.stats.median).toBe(r2.stats.median);
    expect(r1.finalValues).toEqual(r2.finalValues);
  });

  it('orders percentiles correctly (p10 <= p50 <= p90) every year', () => {
    const result = runMonteCarlo(baseParams, mulberry32(5));
    for (const row of result.percentilePaths) {
      expect(row.p10).toBeLessThanOrEqual(row.p50 + 1e-6);
      expect(row.p50).toBeLessThanOrEqual(row.p90 + 1e-6);
    }
  });

  it('with zero volatility behaves like deterministic compounding', () => {
    const params = { ...baseParams, monthlyContribution: 0, annualVolatility: 0 };
    const result = runMonteCarlo(params, mulberry32(11));
    // All paths identical -> p10 === median === p90
    expect(result.stats.worst).toBeCloseTo(result.stats.best, 6);
    // Deterministic check: 10000 * e^(ln(1.15)*5)
    const expected = 10000 * Math.exp(Math.log(1.15) * 5);
    expect(result.stats.median).toBeCloseTo(expected, 4);
  });

  it('positive drift with zero volatility has zero loss probability', () => {
    const params = { ...baseParams, annualVolatility: 0 };
    const result = runMonteCarlo(params, mulberry32(3));
    expect(result.stats.lossProbability).toBe(0);
  });

  it('loss probability is within [0, 1]', () => {
    const result = runMonteCarlo(
      { ...baseParams, annualReturn: -0.1, annualVolatility: 0.3 },
      mulberry32(77),
    );
    expect(result.stats.lossProbability).toBeGreaterThanOrEqual(0);
    expect(result.stats.lossProbability).toBeLessThanOrEqual(1);
  });

  it('totalContributed equals initial plus all contributions', () => {
    const result = runMonteCarlo(baseParams, mulberry32(1));
    expect(result.stats.totalContributed).toBe(10000 + 1000 * 60);
  });

  it('caps simulation count at the maximum', () => {
    const spyRng = mulberry32(2);
    const result = runMonteCarlo({ ...baseParams, simulations: 999999 }, spyRng);
    expect(result.finalValues.length).toBeLessThanOrEqual(10000);
  });

  it('produces one sample per path at each year boundary', () => {
    const result = runMonteCarlo(baseParams, mulberry32(8));
    expect(result.percentilePaths).toHaveLength(5);
    for (const row of result.percentilePaths) {
      expect(row.p10).toBeGreaterThan(0);
      expect(Number.isFinite(row.p75)).toBe(true);
    }
  });
});

describe('buildHistogram', () => {
  it('buckets values into exactly bucketCount bins', () => {
    const values = Array.from({ length: 100 }, (_, i) => i);
    const hist = buildHistogram(values, 10);
    expect(hist).toHaveLength(10);
    const total = hist.reduce((s, b) => s + b.count, 0);
    expect(total).toBe(100);
  });

  it('handles identical values (degenerate range)', () => {
    const hist = buildHistogram([7, 7, 7], 5);
    expect(hist).toHaveLength(1);
    expect(hist[0]!.count).toBe(3);
  });

  it('returns empty array for no data', () => {
    expect(buildHistogram([], 10)).toEqual([]);
  });
});
