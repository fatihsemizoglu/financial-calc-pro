const QUEUE_KEY = 'fc_sync_queue';

interface QueuedRequest {
  id: string;
  url: string;
  method: string;
  body: unknown;
  headers: Record<string, string>;
  timestamp: number;
  retryCount: number;
}

const MAX_RETRIES = 3;
const MAX_QUEUE_SIZE = 50;

export function getQueue(): QueuedRequest[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveQueue(queue: QueuedRequest[]) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Queue persistence is best-effort; storage may be unavailable or full.
  }
}

export function addToQueue(request: Omit<QueuedRequest, 'id' | 'timestamp' | 'retryCount'>) {
  const queue = getQueue();
  if (queue.length >= MAX_QUEUE_SIZE) {
    queue.shift();
  }
  queue.push({
    ...request,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    timestamp: Date.now(),
    retryCount: 0,
  });
  saveQueue(queue);
}

export function removeFromQueue(id: string) {
  const queue = getQueue().filter((r) => r.id !== id);
  saveQueue(queue);
}

export async function processQueue(): Promise<{ success: number; failed: number }> {
  const queue = getQueue();
  if (queue.length === 0) return { success: 0, failed: 0 };

  let success = 0;
  let failed = 0;
  const remaining: QueuedRequest[] = [];

  for (const request of queue) {
    try {
      const response = await fetch(request.url, {
        method: request.method,
        headers: { 'Content-Type': 'application/json', ...request.headers },
        body: request.body ? JSON.stringify(request.body) : undefined,
      });

      if (response.ok) {
        success++;
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch {
      request.retryCount++;
      if (request.retryCount < MAX_RETRIES) {
        remaining.push(request);
      } else {
        failed++;
      }
    }
  }

  saveQueue(remaining);
  return { success, failed };
}

export function getQueueSize(): number {
  return getQueue().length;
}

export function clearQueue() {
  try {
    localStorage.removeItem(QUEUE_KEY);
  } catch {
    // Clearing is best-effort when storage is unavailable.
  }
}
