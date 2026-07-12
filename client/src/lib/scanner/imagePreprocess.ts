/**
 * Image preprocessing for better OCR accuracy.
 * Uses canvas to enhance photos before sending to Tesseract.
 */

const MAX_DIMENSION = 2000;

export interface PreprocessOptions {
  maxDimension?: number;
  grayscale?: boolean;
  contrast?: number; // 1 = no change, >1 = more contrast
  brightness?: number; // 0-2, 1 = no change
  rotate?: number; // degrees
}

/** Load a File/Blob into an HTMLImageElement. */
export function loadImage(source: File | Blob | string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Görsel yüklenemedi'));
    if (typeof source === 'string') {
      img.src = source;
    } else {
      img.src = URL.createObjectURL(source);
    }
  });
}

/** Apply preprocessing pipeline and return a Blob ready for OCR. */
export async function preprocessImage(
  source: File | Blob | HTMLImageElement,
  opts: PreprocessOptions = {},
): Promise<Blob> {
  const {
    maxDimension = MAX_DIMENSION,
    grayscale = true,
    contrast = 1.2,
    brightness = 1.05,
    rotate = 0,
  } = opts;

  const img = source instanceof HTMLImageElement ? source : await loadImage(source);

  // Compute resized dimensions
  let width = img.width;
  let height = img.height;
  const rotated = rotate % 360 !== 0;
  if (rotated) {
    [width, height] = [height, width];
  }
  if (width > maxDimension || height > maxDimension) {
    const scale = maxDimension / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas desteklenmiyor');

  // White background for paper-like documents
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  if (rotated) {
    ctx.translate(width / 2, height / 2);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.drawImage(img, -height / 2, -width / 2, height, width);
  } else {
    ctx.drawImage(img, 0, 0, width, height);
  }

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Apply pixel-level filters
  const contrastFactor = (259 * (contrast * 100 + 255)) / (255 * (259 - contrast * 100));
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;

    // Brightness
    let r2 = r * brightness;
    let g2 = g * brightness;
    let b2 = b * brightness;

    // Grayscale
    if (grayscale) {
      const avg = (r2 * 0.299 + g2 * 0.587 + b2 * 0.114) | 0;
      r2 = g2 = b2 = avg;
    }

    // Contrast
    r2 = contrastFactor * (r2 - 128) + 128;
    g2 = contrastFactor * (g2 - 128) + 128;
    b2 = contrastFactor * (b2 - 128) + 128;

    // Clamp
    data[i] = Math.max(0, Math.min(255, r2));
    data[i + 1] = Math.max(0, Math.min(255, g2));
    data[i + 2] = Math.max(0, Math.min(255, b2));
  }

  ctx.putImageData(imageData, 0, 0);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          // Clean up object URL if we created one
          if (source instanceof Blob && !('width' in source)) {
            URL.revokeObjectURL(img.src);
          }
          resolve(blob);
        } else {
          reject(new Error('Blob oluşturulamadı'));
        }
      },
      'image/png',
      0.95,
    );
  });
}
