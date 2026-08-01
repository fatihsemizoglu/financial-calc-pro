import { Request, Response, NextFunction } from 'express';
import { RateLimiterMemory } from 'rate-limiter-flexible';
import type Redis from 'ioredis';
import { logger } from './logger.js';

interface RateLimitConfig {
  windowMs: number;
  points: number;
  blockDuration: number;
}

interface RateLimitConfigs {
  general: RateLimitConfig;
  login: RateLimitConfig;
  api: RateLimitConfig;
  upload: RateLimitConfig;
}

const rateLimitConfig: RateLimitConfigs = {
  general: {
    windowMs: 15 * 60 * 1000,
    points: 100,
    blockDuration: 15 * 60,
  },

  login: {
    windowMs: 15 * 60 * 1000,
    points: 5,
    blockDuration: 15 * 60,
  },

  api: {
    windowMs: 60 * 1000,
    points: 60,
    blockDuration: 60,
  },

  upload: {
    windowMs: 60 * 60 * 1000,
    points: 10,
    blockDuration: 60 * 60,
  },
};

const REDIS_URL = process.env.REDIS_URL;
let redisClient: Redis | null = null;
let useRedis = false;

if (REDIS_URL) {
  // Dynamic import to avoid loading ioredis when Redis is not configured (e.g., Vercel serverless)
  (async () => {
    try {
      const { default: RedisClient } = await import('ioredis');
      redisClient = new RedisClient(REDIS_URL, {
        maxRetriesPerRequest: 3,
        retryStrategy: (times) => {
          if (times > 3) return null;
          return Math.min(times * 100, 3000);
        },
        enableOfflineQueue: false,
      });

      redisClient.on('connect', () => {
        logger.info('✅ Redis connected for rate limiting');
        useRedis = true;
      });

      redisClient.on('error', (err) => {
        logger.warn('⚠️ Redis rate limiter error:', err.message);
        useRedis = false;
      });
    } catch {
      logger.warn('⚠️ Redis dynamic import failed, using memory rate limiter');
    }
  })();
} else {
  logger.info('📝 Using in-memory rate limiting (REDIS_URL not set)');
}

const memoryLimiters = {
  general: new RateLimiterMemory({
    points: rateLimitConfig.general.points,
    duration: rateLimitConfig.general.windowMs / 1000,
  }),

  login: new RateLimiterMemory({
    points: rateLimitConfig.login.points,
    duration: rateLimitConfig.login.windowMs / 1000,
  }),

  api: new RateLimiterMemory({
    points: rateLimitConfig.api.points,
    duration: rateLimitConfig.api.windowMs / 1000,
  }),

  upload: new RateLimiterMemory({
    points: rateLimitConfig.upload.points,
    duration: rateLimitConfig.upload.windowMs / 1000,
  }),
};

function isPrivateIP(ip: string): boolean {
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (!ipv4Regex.test(ip)) return false;

  const parts = ip.split('.').map(Number);
  if (parts.length !== 4) return false;

  const p0 = parts[0] ?? 0;
  const p1 = parts[1] ?? 0;

  if (p0 === 10) return true;
  if (p0 === 172 && p1 >= 16 && p1 <= 31) return true;
  if (p0 === 192 && p1 === 168) return true;
  if (p0 === 127) return true;

  return false;
}

export function getClientIP(req: Request): string {
  const remoteAddress = req.ip || req.socket?.remoteAddress || 'unknown';

  const cloudflareIP = req.headers['cf-connecting-ip'] as string | undefined;
  if (cloudflareIP && typeof cloudflareIP === 'string') {
    const cfIP = cloudflareIP.split(',')[0]?.trim();
    if (cfIP && !isPrivateIP(cfIP)) {
      return cfIP;
    }
  }

  const isBehindProxy = req.headers['x-forwarded-for'] || req.headers['x-real-ip'];

  if (isBehindProxy) {
    if (req.headers['x-forwarded-for']) {
      const forwarded = req.headers['x-forwarded-for'] as string;
      const ips = forwarded.split(',').map((ip) => ip.trim());
      for (const ip of ips) {
        if (!isPrivateIP(ip)) {
          return ip;
        }
      }
    }

    if (req.headers['x-real-ip']) {
      const realIP = req.headers['x-real-ip'] as string;
      if (!isPrivateIP(realIP)) {
        return realIP.trim();
      }
    }
  }

  if (remoteAddress && remoteAddress !== 'unknown') {
    return remoteAddress;
  }

  return 'unknown';
}

async function consumeRedisPoints(
  key: string,
  pointsConsumed: number,
  duration: number,
  limit: number,
): Promise<{ remainingPoints: number; msBeforeNext: number }> {
  if (!redisClient || !useRedis) {
    throw new Error('Redis not available');
  }

  const luaScript = `
    local key = KEYS[1]
    local consumed = tonumber(ARGV[1])
    local window = tonumber(ARGV[2])
    local limit = tonumber(ARGV[3])
    local current = redis.call('GET', key)
    local now = redis.call('TIME')
    local nowSec = tonumber(string.sub(now[1], 1, 10))
    
    if current then
      local data = cjson.decode(current)
      local expireAt = data.expireAt
      
      if nowSec * 1000 < expireAt then
        local remaining = data.points - consumed
        if remaining < 0 then
          return {remaining, expireAt - nowSec * 1000}
        end
        data.points = remaining
        redis.call('SETEX', key, window, cjson.encode(data))
        return {remaining, 0}
      end
    end
    
    local remaining = limit - consumed
    redis.call('SETEX', key, window, cjson.encode({points = remaining, expireAt = nowSec * 1000 + window * 1000}))
    return {remaining, 0}
  `;

  try {
    const result = (await redisClient.eval(
      luaScript,
      1,
      `rl:${key}`,
      pointsConsumed,
      duration,
      limit,
    )) as [number, number];
    return { remainingPoints: result[0], msBeforeNext: result[1] };
  } catch {
    throw new Error('Redis eval failed');
  }
}

export function rateLimiter(type: keyof RateLimitConfigs = 'general') {
  const config = rateLimitConfig[type];

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const key = getClientIP(req);

    try {
      let remainingPoints = config.points;
      let msBeforeNext = 0;

      if (useRedis && redisClient) {
        try {
          const result = await consumeRedisPoints(key, 1, config.windowMs / 1000, config.points);
          remainingPoints = result.remainingPoints;
          msBeforeNext = result.msBeforeNext;
        } catch {
          useRedis = false;
          const rateLimiterRes = await memoryLimiters[type].consume(key);
          remainingPoints = rateLimiterRes.remainingPoints;
        }
      } else {
        const rateLimiterRes = await memoryLimiters[type].consume(key);
        remainingPoints = rateLimiterRes.remainingPoints;
      }

      void msBeforeNext;

      res.setHeader('X-RateLimit-Limit', config.points);
      res.setHeader('X-RateLimit-Remaining', remainingPoints);
      next();
    } catch (rateLimiterRes: any) {
      if (rateLimiterRes instanceof Error) {
        res.status(500).json({
          error: 'Internal Server Error',
          message: 'Rate limiter error',
        });
        return;
      }

      const retryAfter = Math.ceil(rateLimiterRes.msBeforeNext / 1000) || 60;

      res.setHeader('Retry-After', retryAfter);
      res.setHeader('X-RateLimit-Limit', config.points);
      res.setHeader('X-RateLimit-Remaining', 0);

      res.status(429).json({
        error: 'Too Many Requests',
        message: 'Çok fazla istek gönderildiniz. Lütfen bekleyin.',
        retryAfter,
        code: 'RATE_LIMIT_EXCEEDED',
      });
    }
  };
}

export function createCustomRateLimiter(options: {
  points: number;
  duration: number;
  blockDuration?: number;
}) {
  const limiter = new RateLimiterMemory({
    points: options.points,
    duration: options.duration,
  });

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const key = getClientIP(req);

    try {
      await limiter.consume(key);
      next();
    } catch {
      res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded',
        code: 'CUSTOM_RATE_LIMIT',
      });
    }
  };
}

export function resetRateLimit(type: keyof RateLimitConfigs = 'general'): void {
  if (type === 'general') {
    memoryLimiters.general = new RateLimiterMemory({
      points: rateLimitConfig.general.points,
      duration: rateLimitConfig.general.windowMs / 1000,
    });
  } else if (type === 'login') {
    memoryLimiters.login = new RateLimiterMemory({
      points: rateLimitConfig.login.points,
      duration: rateLimitConfig.login.windowMs / 1000,
    });
  } else if (type === 'api') {
    memoryLimiters.api = new RateLimiterMemory({
      points: rateLimitConfig.api.points,
      duration: rateLimitConfig.api.windowMs / 1000,
    });
  } else if (type === 'upload') {
    memoryLimiters.upload = new RateLimiterMemory({
      points: rateLimitConfig.upload.points,
      duration: rateLimitConfig.upload.windowMs / 1000,
    });
  }
}

export async function getRateLimitStatus(type: keyof RateLimitConfigs = 'general', ip: string) {
  const config = rateLimitConfig[type];

  if (useRedis && redisClient) {
    try {
      const current = await redisClient.get(`rl:${ip}`);
      if (current) {
        const data = JSON.parse(current) as { points: number; expireAt: number };
        return {
          remaining: Math.max(0, data.points),
          total: config.points,
          msBeforeNext: Math.max(0, data.expireAt - Date.now()),
        };
      }
    } catch {
      // Redis durumu okunamadı, memory limiter'a düş
    }
  }

  try {
    const res = await memoryLimiters[type].get(ip);
    if (res) {
      return {
        remaining: Math.max(0, res.remainingPoints),
        total: config.points,
        msBeforeNext: res.msBeforeNext,
      };
    }
  } catch {
    // ignore
  }

  return {
    remaining: config.points,
    total: config.points,
    msBeforeNext: 0,
  };
}

export async function closeRateLimiter(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    useRedis = false;
    logger.info('Redis rate limiter connection closed');
  }
}
