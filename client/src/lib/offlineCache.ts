const DB_NAME = 'FinancialCalcProCache';
const DB_VERSION = 1;
const STORE_NAME = 'calculationCache';

interface CacheEntry<T = unknown> {
  key: string;
  data: T;
  timestamp: number;
  ttl: number;
}

const DB_PROMISE = openDB();

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

const LRU_MAX = 50;

async function ensureStore(mode: IDBTransactionMode): Promise<[IDBDatabase, IDBObjectStore]> {
  const db = await DB_PROMISE;
  const transaction = db.transaction(STORE_NAME, mode);
  const store = transaction.objectStore(STORE_NAME);
  return [db, store];
}

export async function getCached<T>(key: string): Promise<T | null> {
  try {
    const [, store] = await ensureStore('readonly');
    return new Promise((resolve) => {
      const request = store.get(key);
      request.onsuccess = () => {
        const entry = request.result as CacheEntry<T> | undefined;
        if (!entry) {
          resolve(null);
          return;
        }
        if (Date.now() - entry.timestamp > entry.ttl) {
          removeCache(key);
          resolve(null);
          return;
        }
        resolve(entry.data);
      };
      request.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function setCache<T>(key: string, data: T, ttlMs = 5 * 60 * 1000): Promise<void> {
  try {
    const [db, store] = await ensureStore('readwrite');
    const entry: CacheEntry<T> = { key, data, timestamp: Date.now(), ttl: ttlMs };
    store.put(entry);
    trimCache(store);
    db.close();
  } catch {
    // Offline cache writes are best-effort.
  }
}

export async function removeCache(key: string): Promise<void> {
  try {
    const [db, store] = await ensureStore('readwrite');
    store.delete(key);
    db.close();
  } catch {
    // Cache deletion is best-effort.
  }
}

export async function clearAllCache(): Promise<void> {
  try {
    const [db, store] = await ensureStore('readwrite');
    store.clear();
    db.close();
  } catch {
    // Cache clearing is best-effort.
  }
}

export async function getCacheSize(): Promise<number> {
  try {
    const [db, store] = await ensureStore('readonly');
    return new Promise((resolve) => {
      const request = store.count();
      request.onsuccess = () => {
        db.close();
        resolve(request.result);
      };
      request.onerror = () => {
        db.close();
        resolve(0);
      };
    });
  } catch {
    return 0;
  }
}

async function trimCache(store: IDBObjectStore): Promise<void> {
  try {
    const countRequest = store.count();
    const count = await new Promise<number>((resolve) => {
      countRequest.onsuccess = () => resolve(countRequest.result);
      countRequest.onerror = () => resolve(0);
    });
    if (count <= LRU_MAX) return;

    const index = store.index('timestamp');
    const range = IDBKeyRange.lowerBound(0);
    const cursor = index.openCursor(range);
    let toDelete = count - LRU_MAX;

    return new Promise((resolve) => {
      cursor.onsuccess = () => {
        const result = cursor.result;
        if (result && toDelete > 0) {
          const key = result.primaryKey;
          store.delete(key);
          toDelete--;
          result.continue();
        } else {
          resolve();
        }
      };
    });
  } catch {
    // Cache trimming is best-effort.
  }
}
