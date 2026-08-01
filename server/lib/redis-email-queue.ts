import Redis from 'ioredis';
import { logger } from './logger';
import { randomUUID } from 'node:crypto';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const QUEUE_KEY = 'email:queue';
const PROCESSING_KEY = 'email:processing';
const RETRY_KEY = 'email:retry';
const RETRY_QUEUE_KEY = 'email:retry-queue';
const DEDUP_SET = 'email:dedup';
const RATE_LIMIT_PREFIX = 'email:ratelimit:';
const STATS_KEY = 'email:stats';
const SCHEDULE_KEY = 'email:schedule';

const DEFAULT_TTL = 7 * 24 * 60 * 60;
const RATE_LIMIT_WINDOW = 60;
const RATE_LIMIT_MAX = 5;

export interface RedisEmailItem {
  id: string;
  to: string;
  subject: string;
  htmlBody: string;
  category?: string;
  referenceType?: string;
  referenceId?: string;
  priority: number;
  maxRetries: number;
  retryCount: number;
  lastError?: string;
  scheduledAt?: string;
  createdAt: string;
}

let redis: Redis | null = null;

export async function getRedis(): Promise<Redis | null> {
  if (redis) return redis;
  try {
    redis = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 5) return null;
        return Math.min(times * 200, 3000);
      },
      lazyConnect: true,
    });
    await redis.connect();
    logger.info('[RedisQueue] Connected');
    return redis;
  } catch {
    logger.warn('[RedisQueue] Not available, falling back to Supabase queue');
    return null;
  }
}

export async function closeRedis(): Promise<void> {
  if (redis) {
    redis.disconnect();
    redis = null;
    logger.info('[RedisQueue] Disconnected');
  }
}

function buildItem(data: {
  to: string;
  subject: string;
  htmlBody: string;
  category?: string;
  referenceType?: string;
  referenceId?: string;
  priority?: number;
  maxRetries?: number;
  scheduledAt?: string;
}): RedisEmailItem {
  return {
    id: randomUUID(),
    to: data.to,
    subject: data.subject,
    htmlBody: data.htmlBody,
    category: data.category,
    referenceType: data.referenceType,
    referenceId: data.referenceId,
    priority: data.priority ?? 0,
    maxRetries: data.maxRetries ?? 3,
    retryCount: 0,
    scheduledAt: data.scheduledAt,
    createdAt: new Date().toISOString(),
  };
}

function dedupKey(to: string, category: string, referenceId: string): string {
  return `${to}:${category}:${referenceId}`;
}

export async function enqueueEmailRedis(
  to: string,
  subject: string,
  htmlBody: string,
  options?: {
    category?: string;
    referenceType?: string;
    referenceId?: string;
    priority?: number;
    maxRetries?: number;
    scheduledAt?: string;
    dedup?: boolean;
  },
): Promise<string | null> {
  const client = await getRedis();
  if (!client) return null;

  if (options?.dedup && options.category && options.referenceId) {
    const dKey = dedupKey(to, options.category, options.referenceId);
    const exists = await client.sismember(DEDUP_SET, dKey);
    if (exists) {
      logger.debug('[RedisQueue] Duplicate skipped:', dKey);
      return null;
    }
  }

  const item = buildItem({
    to,
    subject,
    htmlBody,
    category: options?.category,
    referenceType: options?.referenceType,
    referenceId: options?.referenceId,
    priority: options?.priority,
    maxRetries: options?.maxRetries,
    scheduledAt: options?.scheduledAt,
  });

  const serialized = JSON.stringify(item);

  if (item.scheduledAt) {
    await client.zadd(SCHEDULE_KEY, new Date(item.scheduledAt).getTime(), serialized);
  } else {
    const score = item.priority * -1;
    await client.zadd(QUEUE_KEY, score, serialized);
  }

  if (options?.dedup && options.category && options.referenceId) {
    const dKey = dedupKey(to, options.category, options.referenceId);
    await client.sadd(DEDUP_SET, dKey);
    await client.expire(DEDUP_SET, DEFAULT_TTL);
  }

  await client.hincrby(STATS_KEY, 'enqueued', 1);
  logger.info('[RedisQueue] Enqueued:', { to, subject, priority: item.priority });

  return item.id;
}

export async function dequeueEmailRedis(batchSize = 10): Promise<RedisEmailItem[]> {
  const client = await getRedis();
  if (!client) return [];

  const now = Date.now();
  const scheduled = await client.zrangebyscore(SCHEDULE_KEY, 0, now);
  for (const itemStr of scheduled) {
    await client.zrem(SCHEDULE_KEY, itemStr);
    const parsed = JSON.parse(itemStr) as RedisEmailItem;
    const score = parsed.priority * -1;
    await client.zadd(QUEUE_KEY, score, itemStr);
  }

  const dueRetries = await client.zrangebyscore(RETRY_QUEUE_KEY, 0, now);
  for (const itemStr of dueRetries) {
    await client.zrem(RETRY_QUEUE_KEY, itemStr);
    const parsed = JSON.parse(itemStr) as RedisEmailItem;
    const score = parsed.priority * -1;
    await client.zadd(QUEUE_KEY, score, itemStr);
  }

  const items: RedisEmailItem[] = [];
  const batch = await client.zpopmin(QUEUE_KEY, batchSize);
  for (let i = 0; i < batch.length; i += 2) {
    const raw = batch[i];
    if (!raw) continue;
    try {
      const item = JSON.parse(raw) as RedisEmailItem;
      items.push(item);
      await client.sadd(PROCESSING_KEY, raw);
      await client.expire(PROCESSING_KEY, 300);
    } catch {
      continue;
    }
  }

  return items;
}

export async function completeEmailRedis(item: RedisEmailItem): Promise<void> {
  const client = await getRedis();
  if (!client) return;

  const serialized = JSON.stringify(item);
  await client.srem(PROCESSING_KEY, serialized);
  await client.hincrby(STATS_KEY, 'sent', 1);
}

export async function failEmailRedis(item: RedisEmailItem): Promise<void> {
  const client = await getRedis();
  if (!client) return;

  const serialized = JSON.stringify(item);

  if (item.retryCount >= item.maxRetries) {
    await client.srem(PROCESSING_KEY, serialized);
    await client.zadd(RETRY_KEY, Date.now(), serialized);
    await client.hincrby(STATS_KEY, 'failed', 1);
    logger.error('[RedisQueue] Max retries exceeded:', item.id);
  } else {
    item.retryCount++;
    const backoff = Math.min(Math.pow(2, item.retryCount) * 1000, 60000);
    const retryAt = Date.now() + backoff;
    await client.srem(PROCESSING_KEY, serialized);
    await client.zadd(RETRY_QUEUE_KEY, retryAt, serialized);
    logger.info('[RedisQueue] Will retry in', { id: item.id, backoff });
  }
}

export async function checkRateLimitRedis(email: string): Promise<boolean> {
  const client = await getRedis();
  if (!client) return true;

  const key = `${RATE_LIMIT_PREFIX}${email}`;
  const count = await client.incr(key);
  if (count === 1) {
    await client.expire(key, RATE_LIMIT_WINDOW);
  }
  return count <= RATE_LIMIT_MAX;
}

export async function getQueueStatsRedis() {
  const client = await getRedis();
  if (!client) {
    return { available: false, pending: 0, processing: 0, retry: 0, retryQueue: 0, scheduled: 0 };
  }

  const [pending, processing, retry, retryQueue, scheduled, stats] = await Promise.all([
    client.zcard(QUEUE_KEY),
    client.scard(PROCESSING_KEY),
    client.zcard(RETRY_KEY),
    client.zcard(RETRY_QUEUE_KEY),
    client.zcard(SCHEDULE_KEY),
    client.hgetall(STATS_KEY),
  ]);

  return {
    available: true,
    pending,
    processing,
    retry,
    retryQueue,
    scheduled,
    enqueued: parseInt(stats?.enqueued ?? '0'),
    sent: parseInt(stats?.sent ?? '0'),
    failed: parseInt(stats?.failed ?? '0'),
  };
}

export async function clearProcessingQueue(): Promise<void> {
  const client = await getRedis();
  if (!client) return;

  const stale = await client.spop(PROCESSING_KEY, 100);
  if (stale && stale.length > 0) {
    const items: string[] = Array.isArray(stale) ? stale.filter(Boolean) : [stale].filter(Boolean);
    for (const s of items) {
      await client.zadd(QUEUE_KEY, 0, s);
    }
    logger.info('[RedisQueue] Recovered', { count: items.length });
  }
}

export async function flushRedisQueue(): Promise<void> {
  const client = await getRedis();
  if (!client) return;

  await client.del(
    QUEUE_KEY,
    PROCESSING_KEY,
    RETRY_KEY,
    RETRY_QUEUE_KEY,
    DEDUP_SET,
    SCHEDULE_KEY,
    STATS_KEY,
  );
  logger.info('[RedisQueue] Flushed all queues');
}

export { RATE_LIMIT_WINDOW, RATE_LIMIT_MAX };
