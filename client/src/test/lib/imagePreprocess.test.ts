import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('imagePreprocess - loadImage', () => {
  // Replace Image class with a controllable mock
  // (jsdom doesn't fire onload for Blob/data URLs, so we need to fake it)
  let originalImage: typeof Image;
  let shouldFail: boolean;

  class MockImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    crossOrigin = '';
    width = 100;
    height = 100;
    private _src = '';

    get src() {
      return this._src;
    }
    set src(value: string) {
      this._src = value;
      // Fire onload or onerror on next tick (matches real browser behavior)
      setTimeout(() => {
        if (shouldFail || (!value.startsWith('data:image') && !value.startsWith('blob:'))) {
          this.onerror?.();
        } else {
          this.onload?.();
        }
      }, 0);
    }
  }

  beforeEach(() => {
    shouldFail = false;
    originalImage = global.Image;
    (global as any).Image = MockImage;
  });

  afterEach(() => {
    (global as any).Image = originalImage;
  });

  it('should load image from data URL', async () => {
    const dataUrl =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

    const img = await loadImage(dataUrl);
    expect(img).toBeDefined();
    expect(img.crossOrigin).toBe('anonymous');
    // src is a getter on the mock; real images have width/height
    expect((img as any)._src).toBe(dataUrl);
  });

  it('should reject on load error (invalid string URL)', async () => {
    shouldFail = true;
    await expect(loadImage('not-a-valid-url')).rejects.toThrow('Görsel yüklenemedi');
  });

  it('should reject on load error (Blob with invalid data)', async () => {
    shouldFail = true;
    const blob = new Blob(['invalid'], { type: 'image/png' });
    await expect(loadImage(blob)).rejects.toThrow('Görsel yüklenemedi');
  });

  it('should use URL.createObjectURL for Blob', async () => {
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');
    const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL');

    const blob = new Blob(['test'], { type: 'image/png' });
    await loadImage(blob);

    expect(createObjectURLSpy).toHaveBeenCalledWith(blob);
    createObjectURLSpy.mockRestore();
    revokeObjectURLSpy.mockRestore();
  });

  it('should not create object URL for string source', async () => {
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');
    const dataUrl =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

    await loadImage(dataUrl);

    expect(createObjectURLSpy).not.toHaveBeenCalled();
    createObjectURLSpy.mockRestore();
  });
});

import { loadImage } from '../../lib/scanner/imagePreprocess';
