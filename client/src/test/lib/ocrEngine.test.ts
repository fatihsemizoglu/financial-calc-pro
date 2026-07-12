import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock tesseract.js
const mockWorker = {
  recognize: vi.fn(),
  terminate: vi.fn(),
};
const mockTesseract = {
  createWorker: vi.fn(async () => mockWorker),
};

vi.mock('tesseract.js', () => ({
  default: mockTesseract,
  createWorker: mockTesseract.createWorker,
}));

import {
  getWorker,
  recognizeImage,
  terminateWorker,
  type OcrProgress,
} from '../../lib/scanner/ocrEngine';

describe('ocrEngine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset the singleton by terminating
    mockWorker.terminate.mockResolvedValue(undefined);
    return terminateWorker();
  });

  afterEach(() => {
    return terminateWorker();
  });

  describe('getWorker (singleton)', () => {
    it('should create a new worker on first call', async () => {
      await getWorker();
      expect(mockTesseract.createWorker).toHaveBeenCalledTimes(1);
    });

    it('should return the same worker on subsequent calls', async () => {
      const w1 = await getWorker();
      const w2 = await getWorker();
      const w3 = await getWorker();
      expect(w1).toBe(w2);
      expect(w2).toBe(w3);
      expect(mockTesseract.createWorker).toHaveBeenCalledTimes(1);
    });

    it('should pass progress to callback during init', async () => {
      const progress: OcrProgress[] = [];
      await getWorker((p) => progress.push(p));
      expect(progress.some((p) => p.status === 'loading')).toBe(true);
    });

    it('should pass Turkish language', async () => {
      await getWorker();
      const callArgs = mockTesseract.createWorker.mock.calls[0];
      expect(callArgs?.[0]).toBe('tur');
    });
  });

  describe('recognizeImage', () => {
    it('should call worker.recognize and return text', async () => {
      mockWorker.recognize.mockResolvedValue({ data: { text: 'Hello World' } });
      const text = await recognizeImage(new Blob());
      expect(text).toBe('Hello World');
      expect(mockWorker.recognize).toHaveBeenCalled();
    });

    it('should call onProgress done callback', async () => {
      mockWorker.recognize.mockResolvedValue({ data: { text: 'X' } });
      const progress: OcrProgress[] = [];
      await recognizeImage(new Blob(), (p) => progress.push(p));
      expect(progress.some((p) => p.status === 'done')).toBe(true);
    });
  });

  describe('terminateWorker', () => {
    it('should be safe to call without initialization', async () => {
      await expect(terminateWorker()).resolves.not.toThrow();
    });

    it('should terminate the active worker', async () => {
      await getWorker();
      await terminateWorker();
      expect(mockWorker.terminate).toHaveBeenCalled();
    });

    it('should allow re-creation after termination', async () => {
      await getWorker();
      await terminateWorker();
      await getWorker();
      // After termination + new get, a new worker should be created
      expect(mockTesseract.createWorker).toHaveBeenCalledTimes(2);
    });

    it('should not throw on terminate error', async () => {
      mockWorker.terminate.mockRejectedValueOnce(new Error('fail'));
      await getWorker();
      await expect(terminateWorker()).resolves.not.toThrow();
    });
  });
});
