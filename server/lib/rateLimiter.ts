import { Request, Response, NextFunction } from 'express';
import { RateLimiterMemory } from 'rate-limiter-flexible';
import type Redis from 'ioredis';
import { logger } from './logger.js';

interface RateLimitConfig {
  windowMs: number;
  points: number;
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
  },

  login: {
    windowMs: 15 * 60 * 1000,
    points: 5,
  },

  api: {
    windowMs: 60 * 1000,
    points: 60,
  },

  upload: {
    windowMs: 60 * 60 * 1000,
    points: 10,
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

// Trusted proxy peers whose forwarded headers (X-Forwarded-For etc.) can be
// believed. Private/loopback peers (self-hosted behind nginx/caddy/traefik on
// the same host) and Cloudflare edge IPs are trusted by default. Add any other
// reverse-proxy IP or CIDR to the TRUSTED_PROXY_IPS env (comma separated).
const TRUSTED_PROXY_IPS = (process.env.TRUSTED_PROXY_IPS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

// Cloudflare published ranges (https://www.cloudflare.com/ips/)
const CLOUDFLARE_IPV4_CIDRS = [
  '173.245.48.0/20',
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '141.101.64.0/18',
  '108.162.192.0/18',
  '190.93.240.0/20',
  '188.114.96.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
  '162.158.0.0/15',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '172.64.0.0/13',
  '131.0.72.0/22',
];

const CLOUDFLARE_IPV6_CIDRS = [
  '2400:cb00::/32',
  '2606:4700::/32',
  '2803:f800::/32',
  '2405:b500::/32',
  '2405:8100::/32',
  '2a06:98c0::/29',
  '2c0f:f248::/32',
];

function isPrivateIP(ip: string): boolean {
  // IPv6 loopback, link-local and unique-local addresses
  if (ip === '::1') return true;
  if (ip.startsWith('fe80:')) return true;
  if (ip.startsWith('fc') || ip.startsWith('fd')) return true;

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
  if (p0 === 169 && p1 === 254) return true; // link-local

  return false;
}

function ipv4ToInt(ip: string): number {
  const parts = ip.split('.').map(Number);
  return ((parts[0]! << 24) | (parts[1]! << 16) | (parts[2]! << 8) | parts[3]!) >>> 0;
}

function ipv4InCidr(ip: string, cidr: string): boolean {
  const [base, bitsRaw] = cidr.split('/');
  if (!base || !bitsRaw) return false;
  const bits = parseInt(bitsRaw, 10);
  if (Number.isNaN(bits) || bits < 0 || bits > 32) return false;
  const ipInt = ipv4ToInt(ip);
  const baseInt = ipv4ToInt(base);
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

function ipv6InCidr(ip: string, cidr: string): boolean {
  const [base, bitsRaw] = cidr.split('/');
  if (!base || !bitsRaw) return false;
  const bits = parseInt(bitsRaw, 10);
  if (Number.isNaN(bits) || bits < 0 || bits > 128) return false;

  const toHextets = (addr: string): number[] => {
    const hasDoubleColon = addr.includes('::');
    if (!hasDoubleColon) {
      return (addr || '').split(':').map((h) => parseInt(h || '0', 16));
    }
    // More than one '::' is invalid IPv6 — fail closed (not a match)
    const parts = addr.split('::');
    if (parts.length > 2) {
      return [];
    }
    const head = parts[0] ? parts[0].split(':') : [];
    const tail = parts[1] ? parts[1].split(':') : [];
    const missing = 8 - head.length - tail.length;
    const zeros = new Array(Math.max(0, missing)).fill('0');
    return [...head, ...zeros, ...tail].map((h) => parseInt(h || '0', 16));
  };

  const ipParts = toHextets(ip);
  const baseParts = toHextets(base);
  const hextetsToCheck = Math.ceil(bits / 16);

  for (let i = 0; i < hextetsToCheck; i++) {
    const a = ipParts[i] ?? 0;
    const b = baseParts[i] ?? 0;
    if (i === hextetsToCheck - 1 && bits % 16 !== 0) {
      const shift = 16 - (bits % 16);
      if (a >>> shift !== b >>> shift) return false;
    } else if (a !== b) {
      return false;
    }
  }
  return true;
}

function isTrustedProxy(ip: string): boolean {
  if (!ip || ip === 'unknown') return false;

  // Normalize IPv6-mapped IPv4 (e.g. ::ffff:1.2.3.4)
  const normalized = ip.startsWith('::ffff:') ? ip.slice(7) : ip;

  if (isPrivateIP(normalized)) return true;

  if (TRUSTED_PROXY_IPS.includes(normalized)) return true;
  for (const cidr of TRUSTED_PROXY_IPS) {
    if (cidr.includes('/')) {
      if (cidr.includes(':')) {
        if (ipv6InCidr(normalized, cidr)) return true;
      } else if (ipv4InCidr(normalized, cidr)) {
        return true;
      }
    }
  }

  if (normalized.includes(':')) {
    return CLOUDFLARE_IPV6_CIDRS.some((cidr) => ipv6InCidr(normalized, cidr));
  }
  return CLOUDFLARE_IPV4_CIDRS.some((cidr) => ipv4InCidr(normalized, cidr));
}

export function getClientIP(req: Request): string {
  // Direct socket peer — the only value that cannot be spoofed by the client.
  const directPeer = req.socket?.remoteAddress || 'unknown';

  // Only trust forwarding headers when the request actually came through a
  // known reverse proxy (Cloudflare, private/loopback peers, or TRUSTED_PROXY_IPS).
  if (isTrustedProxy(directPeer)) {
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
  }

  if (directPeer && directPeer !== 'unknown') {
    // Return the unspoofable socket address (strip IPv6-mapped prefix)
    return directPeer.startsWith('::ffff:') ? directPeer.slice(7) : directPeer;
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

      if (useRedis && redisClient) {
        try {
          const result = await consumeRedisPoints(key, 1, config.windowMs / 1000, config.points);
          remainingPoints = result.remainingPoints;
        } catch {
          useRedis = false;
          const rateLimiterRes = await memoryLimiters[type].consume(key);
          remainingPoints = rateLimiterRes.remainingPoints;
        }
      } else {
        const rateLimiterRes = await memoryLimiters[type].consume(key);
        remainingPoints = rateLimiterRes.remainingPoints;
      }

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
