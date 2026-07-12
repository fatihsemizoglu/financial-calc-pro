import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  markMetric,
  measureBetween,
  perfMeasure,
  nowMs,
  formatMs,
  debounce,
  throttle,
  onIdle,
  getWebVitals,
} from '../../lib/perf';

describe('perf utilities', () => {
  describe('markMetric', () => {
    it('should call performance.mark', () => {
      const spy = vi.spyOn(performance, 'mark');
      markMetric('test-mark');
      expect(spy).toHaveBeenCalledWith('test-mark');
      spy.mockRestore();
    });

    it('should silently handle errors', () => {
      const spy = vi.spyOn(performance, 'mark').mockImplementation(() => {
        throw new Error('fail');
      });
      expect(() => markMetric('error-mark')).not.toThrow();
      spy.mockRestore();
    });
  });

  describe('measureBetween', () => {
    it('should return 0 if performance.measure unavailable', () => {
      const origMeasure = performance.measure;
      delete (performance as any).measure;
      expect(measureBetween('a', 'b')).toBe(0);
      performance.measure = origMeasure;
    });

    it('should return duration between marks', () => {
      markMetric('start-1');
      markMetric('end-1');
      const duration = measureBetween('start-1', 'end-1');
      expect(typeof duration).toBe('number');
      expect(duration).toBeGreaterThanOrEqual(0);
    });
  });

  describe('perfMeasure', () => {
    it('should return result and timing', async () => {
      const { result, ms } = await perfMeasure('test', () => {
        return 42;
      });
      expect(result).toBe(42);
      expect(typeof ms).toBe('number');
      expect(ms).toBeGreaterThanOrEqual(0);
    });

    it('should support async functions', async () => {
      const { result } = await perfMeasure('async', async () => {
        await new Promise((r) => setTimeout(r, 5));
        return 'done';
      });
      expect(result).toBe('done');
    });
  });

  describe('nowMs', () => {
    it('should return a number', () => {
      const ms = nowMs();
      expect(typeof ms).toBe('number');
      expect(ms).toBeGreaterThan(0);
    });
  });

  describe('formatMs', () => {
    it('should format < 1ms', () => {
      expect(formatMs(0.5)).toBe('<1ms');
    });

    it('should format ms', () => {
      expect(formatMs(250)).toBe('250ms');
      expect(formatMs(50)).toBe('50ms');
    });

    it('should format seconds', () => {
      expect(formatMs(1500)).toBe('1.5s');
      expect(formatMs(30000)).toBe('30.0s');
    });

    it('should format minutes', () => {
      expect(formatMs(90000)).toBe('1m 30s');
    });
  });

  describe('debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it('should delay invocation', () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 100);
      debounced();
      expect(fn).not.toHaveBeenCalled();
      vi.advanceTimersByTime(100);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should reset timer on multiple calls', () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 100);
      debounced();
      vi.advanceTimersByTime(50);
      debounced();
      vi.advanceTimersByTime(50);
      expect(fn).not.toHaveBeenCalled();
      vi.advanceTimersByTime(50);
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should cancel pending invocation', () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 100);
      debounced();
      debounced.cancel();
      vi.advanceTimersByTime(100);
      expect(fn).not.toHaveBeenCalled();
    });
  });

  describe('throttle', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it('should invoke on first call', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 100);
      throttled();
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should not invoke again within delay', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 100);
      throttled();
      vi.advanceTimersByTime(50);
      throttled();
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('should invoke after delay', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 100);
      throttled();
      vi.advanceTimersByTime(150);
      throttled();
      expect(fn).toHaveBeenCalledTimes(2);
    });
  });

  describe('onIdle', () => {
    it('should call callback in fallback', () => {
      vi.useFakeTimers();
      const fn = vi.fn();
      onIdle(fn, 50);
      expect(fn).not.toHaveBeenCalled();
      vi.advanceTimersByTime(50);
      expect(fn).toHaveBeenCalledTimes(1);
      vi.useRealTimers();
    });
  });

  describe('getWebVitals', () => {
    it('should return an object', () => {
      const v = getWebVitals();
      expect(typeof v).toBe('object');
    });
  });
});
