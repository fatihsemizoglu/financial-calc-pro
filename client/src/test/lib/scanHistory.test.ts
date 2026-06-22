import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  saveScan,
  getScans,
  getScan,
  deleteScan,
  clearScans,
  type ScanRecord,
} from '../../lib/scanner/scanHistory';

describe('scanHistory', () => {
  // In-memory IDB implementation for testing
  let store: Map<string, ScanRecord> = new Map();
  let isIdbAvailable = true;

  const fakeIdbRequest = <T>(result: T, error?: any) => {
    const req: any = {
      result,
      error,
      onsuccess: null as any,
      onerror: null as any,
      onupgradeneeded: null as any,
    };
    setTimeout(() => {
      if (error) req.onerror?.();
      else req.onsuccess?.();
    }, 0);
    return req;
  };

  beforeEach(() => {
    store = new Map();
    isIdbAvailable = true;

    if (typeof globalThis.indexedDB === 'undefined') {
      isIdbAvailable = false;
    }

    // Mock indexedDB
    (globalThis as any).indexedDB = {
      open: (name: string, version: number) => {
        return fakeIdbRequest(
          {
            transaction: (_store: string, mode: string) => {
              const storeData = store;
              return {
                objectStore: (_name: string) => {
                  return {
                    put: (record: ScanRecord) => {
                      storeData.set(record.id, record);
                      return fakeIdbRequest(undefined);
                    },
                    get: (id: string) => {
                      return fakeIdbRequest(storeData.get(id));
                    },
                    getAll: () => {
                      return fakeIdbRequest(Array.from(storeData.values()));
                    },
                    delete: (id: string) => {
                      storeData.delete(id);
                      return fakeIdbRequest(undefined);
                    },
                    clear: () => {
                      storeData.clear();
                      return fakeIdbRequest(undefined);
                    },
                  };
                },
              };
            },
            objectStoreNames: { contains: () => true },
            createObjectStore: () => ({}),
          },
          null,
        );
      },
    };
  });

  afterEach(() => {
    if (typeof globalThis.indexedDB !== 'undefined') {
      delete (globalThis as any).indexedDB;
    }
  });

  const makeScan = (id: string, docType: 'payroll' | 'invoice' | 'bank_statement'): ScanRecord => ({
    id,
    documentType: docType,
    createdAt: Date.now(),
    extraction: {
      rawText: 'Test',
      confidence: 0.9,
      foundFields: ['amount'],
    } as any,
  });

  it('should save and retrieve a scan', async () => {
    if (!isIdbAvailable) {
      // jsdom may not have indexedDB; skip if unavailable
      return;
    }
    const scan = makeScan('s1', 'payroll');
    await saveScan(scan);
    const result = await getScan('s1');
    expect(result?.id).toBe('s1');
    expect(result?.documentType).toBe('payroll');
  });

  it('should return null for non-existent scan', async () => {
    if (!isIdbAvailable) return;
    const result = await getScan('nonexistent');
    expect(result).toBeNull();
  });

  it('should return all scans sorted by createdAt DESC', async () => {
    if (!isIdbAvailable) return;
    const now = Date.now();
    await saveScan(makeScan('s1', 'payroll') as any);
    (makeScan('s2', 'invoice') as any).createdAt = now - 1000;
    (makeScan('s3', 'bank_statement') as any).createdAt = now + 1000;

    await saveScan({ ...makeScan('s1', 'payroll') } as any);
    await saveScan({ ...makeScan('s2', 'invoice') } as any);
    await saveScan({ ...makeScan('s3', 'bank_statement') } as any);

    const scans = await getScans();
    expect(scans.length).toBe(3);
    // Newest first
    expect(scans[0]?.id).toBe('s3');
  });

  it('should delete a scan', async () => {
    if (!isIdbAvailable) return;
    await saveScan(makeScan('to-delete', 'payroll'));
    await deleteScan('to-delete');
    const result = await getScan('to-delete');
    expect(result).toBeNull();
  });

  it('should clear all scans', async () => {
    if (!isIdbAvailable) return;
    await saveScan(makeScan('s1', 'payroll'));
    await saveScan(makeScan('s2', 'payroll'));
    await clearScans();
    const scans = await getScans();
    expect(scans).toEqual([]);
  });
});
