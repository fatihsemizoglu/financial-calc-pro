/**
 * Tesseract.js wrapper with lazy-loaded worker.
 * - Singleton worker instance (re-used across scans)
 * - Turkish language data loaded on first use
 * - KVKK-friendly: nothing leaves the device
 * - Lazy-loaded so the ~6MB bundle only loads when scanner opens
 */

export interface OcrProgress {
  status: 'loading' | 'recognizing' | 'done' | 'error';
  progress: number; // 0-1
  message?: string;
}

type ProgressCallback = (p: OcrProgress) => void;

let workerPromise: Promise<any> | null = null;

async function initWorker(onProgress?: ProgressCallback) {
  const Tesseract = await import('tesseract.js');
  onProgress?.({ status: 'loading', progress: 0.1, message: 'OCR motoru başlatılıyor...' });

  // Use locally-hosted worker + core to avoid CSP / cross-origin issues.
  // All files are served from /tesseract/* (public/ dir, same origin).
  const worker = await Tesseract.createWorker('tur', 1, {
    workerPath: '/tesseract/worker.min.js',
    corePath: '/tesseract/core.wasm.js',
    logger: (m: any) => {
      if (m.status === 'recognizing text') {
        onProgress?.({
          status: 'recognizing',
          progress: m.progress,
          message: `Metin tanınıyor... ${Math.round(m.progress * 100)}%`,
        });
      } else if (m.status === 'loading tesseract core' || m.status === 'initializing tesseract') {
        onProgress?.({
          status: 'loading',
          progress: 0.3,
          message: 'OCR motoru yükleniyor...',
        });
      } else if (m.status === 'loading language traineddata') {
        onProgress?.({
          status: 'loading',
          progress: 0.5,
          message: 'Türkçe dil modeli yükleniyor (ilk seferde ~4MB)...',
        });
      } else if (m.status === 'initializing api') {
        onProgress?.({
          status: 'loading',
          progress: 0.7,
          message: 'API hazırlanıyor...',
        });
      }
    },
  });

  return worker;
}

/** Get or create the singleton worker. */
export async function getWorker(onProgress?: ProgressCallback) {
  if (!workerPromise) {
    workerPromise = initWorker(onProgress);
  }
  return workerPromise;
}

/** Run OCR on a File / Blob / HTMLImageElement. Returns raw text. */
export async function recognizeImage(
  image: File | Blob | HTMLImageElement,
  onProgress?: ProgressCallback,
): Promise<string> {
  const worker = await getWorker(onProgress);
  const { data } = await worker.recognize(image);
  onProgress?.({ status: 'done', progress: 1 });
  return data.text;
}

/** Terminate the worker (frees memory). Safe to call multiple times. */
export async function terminateWorker(): Promise<void> {
  if (workerPromise) {
    try {
      const w = await workerPromise;
      await w.terminate();
    } catch {
      /* ignore */
    }
    workerPromise = null;
  }
}
