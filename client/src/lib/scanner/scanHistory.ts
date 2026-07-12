/**
 * Local-only scan history. Stored in IndexedDB so it persists across sessions
 * but never leaves the device (KVKK-friendly).
 *
 * We do NOT store the image — only the extracted data + a thumbnail data URL.
 */

import type { PayrollExtraction } from './payrollParser';

const DB_NAME = 'fcp-scans';
const DB_VERSION = 1;
const STORE = 'scans';

export interface ScanRecord {
  id: string;
  documentType: 'payroll' | 'invoice' | 'bank_statement';
  createdAt: number;
  extraction: PayrollExtraction;
  thumbnail?: string; // tiny data URL for preview
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const store = t.objectStore(STORE);
        const req = fn(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

export async function saveScan(record: ScanRecord): Promise<void> {
  await tx('readwrite', (s) => s.put(record));
}

export async function getScans(): Promise<ScanRecord[]> {
  const all = await tx<ScanRecord[]>('readonly', (s) => s.getAll() as IDBRequest<ScanRecord[]>);
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getScan(id: string): Promise<ScanRecord | null> {
  const r = await tx<ScanRecord | undefined>(
    'readonly',
    (s) => s.get(id) as IDBRequest<ScanRecord | undefined>,
  );
  return r ?? null;
}

export async function deleteScan(id: string): Promise<void> {
  await tx('readwrite', (s) => s.delete(id));
}

export async function clearScans(): Promise<void> {
  await tx('readwrite', (s) => s.clear());
}

/** Generate a tiny thumbnail (max 200px wide) data URL for previews. */
export async function makeThumbnail(
  file: File | Blob,
  maxWidth = 200,
): Promise<string | undefined> {
  try {
    const { loadImage, preprocessImage } = await import('./imagePreprocess');
    const img = await loadImage(file);
    const thumb = await preprocessImage(img, {
      maxDimension: maxWidth,
      grayscale: true,
      contrast: 1.1,
      brightness: 1,
    });
    return await blobToDataUrl(thumb);
  } catch {
    return undefined;
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
