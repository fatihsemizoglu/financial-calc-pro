/**
 * Monte Carlo portfolio simulation engine.
 *
 * Pure functions only — no DOM, no network — so the simulation is fully unit
 * testable and deterministic when driven by a seeded RNG.
 *
 * Model: monthly geometric random walk.
 *   r_month = mu_m + sigma_m * z,  z ~ N(0,1)
 *   mu_m    = ln(1 + annualReturn) / 12
 *   sigma_m = annualVolatility / sqrt(12)
 * Value evolves multiplicatively: v <- max(v * (1 + e^r - 1), 0) i.e.
 * v <- v * exp(r), floored at 0. Contributions are added at each month end.
 */

export interface MonteCarloParams {
  initialCapital: number;
  monthlyContribution: number;
  years: number;
  /** Annual expected nominal return as a decimal (0.15 = %15) */
  annualReturn: number;
  /** Annual volatility (standard deviation) as a decimal (0.20 = %20) */
  annualVolatility: number;
  /** Number of simulated paths (default 2000, capped for UI responsiveness) */
  simulations?: number;
}

export interface YearPercentiles {
  year: number;
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
}

export interface MonteCarloResult {
  /** Final portfolio value of every simulated path */
  finalValues: number[];
  percentilePaths: YearPercentiles[];
  stats: {
    median: number;
    p10: number;
    p90: number;
    mean: number;
    best: number;
    worst: number;
    /** Probability that the final value is below total contributed capital */
    lossProbability: number;
    totalContributed: number;
  };
}

export type RandomFn = () => number;

/** Deterministic PRNG (mulberry32) — enables reproducible simulations/tests */
export function mulberry32(seed: number): RandomFn {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller transform: uniform RNG -> standard normal */
export function standardNormal(rng: RandomFn): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Linear-interpolated percentile of an unsorted numeric array */
export function percentile(sortedValues: readonly number[], p: number): number {
  if (sortedValues.length === 0) return NaN;
  if (sortedValues.length === 1) return sortedValues[0]!;
  const idx = (p / 100) * (sortedValues.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  const frac = idx - lo;
  return sortedValues[lo]! + (sortedValues[hi]! - sortedValues[lo]!) * frac;
}

const MAX_SIMULATIONS = 10000;

export function runMonteCarlo(
  params: MonteCarloParams,
  rng: RandomFn = Math.random,
): MonteCarloResult {
  const simulations = Math.max(1, Math.min(params.simulations ?? 2000, MAX_SIMULATIONS));
  const months = Math.max(1, Math.round(params.years * 12));

  const muM = Math.log(1 + params.annualReturn) / 12;
  const sigmaM = params.annualVolatility / Math.sqrt(12);

  const finals = new Array<number>(simulations);
  // Sample year-end values only (12 columns max keeps memory bounded)
  const yearlySamples: number[][] = [];
  const sampleYears = Array.from({ length: params.years }, (_, i) => (i + 1) * 12);

  for (let s = 0; s < simulations; s++) {
    let value = params.initialCapital;
    for (let m = 1; m <= months; m++) {
      const z = standardNormal(rng);
      value = value * Math.exp(muM + sigmaM * z);
      if (!Number.isFinite(value) || value < 0) value = 0;
      value += params.monthlyContribution;
      const yearIdx = sampleYears.indexOf(m);
      if (yearIdx !== -1) {
        (yearlySamples[yearIdx] ??= []).push(value);
      }
    }
    finals[s] = value;
  }

  const percentilePaths: YearPercentiles[] = yearlySamples.map((samples, i) => {
    const sorted = samples.slice().sort((a, b) => a - b);
    return {
      year: i + 1,
      p10: percentile(sorted, 10),
      p25: percentile(sorted, 25),
      p50: percentile(sorted, 50),
      p75: percentile(sorted, 75),
      p90: percentile(sorted, 90),
    };
  });

  const sortedFinals = finals.slice().sort((a, b) => a - b);
  const totalContributed = params.initialCapital + params.monthlyContribution * months;

  let sum = 0;
  for (const v of finals) sum += v;

  let losses = 0;
  for (const v of finals) if (v < totalContributed) losses++;

  return {
    finalValues: finals,
    percentilePaths,
    stats: {
      median: percentile(sortedFinals, 50),
      p10: percentile(sortedFinals, 10),
      p90: percentile(sortedFinals, 90),
      mean: sum / simulations,
      best: sortedFinals[sortedFinals.length - 1]!,
      worst: sortedFinals[0]!,
      lossProbability: losses / simulations,
      totalContributed,
    },
  };
}

/** Bucket final values into a histogram for charting */
export function buildHistogram(
  values: readonly number[],
  bucketCount = 24,
): { rangeStart: number; rangeEnd: number; count: number }[] {
  if (values.length === 0) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) {
    return [{ rangeStart: min, rangeEnd: max, count: values.length }];
  }
  const width = (max - min) / bucketCount;
  const buckets = Array.from({ length: bucketCount }, (_, i) => ({
    rangeStart: min + i * width,
    rangeEnd: min + (i + 1) * width,
    count: 0,
  }));
  for (const v of values) {
    let idx = Math.floor((v - min) / width);
    if (idx >= bucketCount) idx = bucketCount - 1;
    buckets[idx]!.count++;
  }
  return buckets;
}
