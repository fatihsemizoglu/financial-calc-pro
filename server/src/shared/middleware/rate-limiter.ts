import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

// Genel rate limiter - tüm istekler için
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 dakika
  max: 100, // IP başına 100 istek
  message: {
    success: false,
    error: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logger.warn({
      message: 'Rate limit exceeded',
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      success: false,
      error: 'Too many requests, please try again later.',
    });
  },
});

// Auth rate limiter - brute force koruması
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 dakika
  max: 5, // 5 yanlış deneme
  message: {
    success: false,
    error: 'Too many login attempts, please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logger.warn({
      message: 'Auth rate limit exceeded - potential brute force attack',
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      success: false,
      error: 'Too many login attempts, please try again after 15 minutes.',
    });
  },
});

// API rate limiter - API endpoints için daha sıkı limit
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 dakika
  max: 60, // Dakikada 60 istek
  message: {
    success: false,
    error: 'Rate limit exceeded.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logger.warn({
      message: 'API rate limit exceeded',
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      success: false,
      error: 'Rate limit exceeded.',
    });
  },
});

// Stricter API limiter for sensitive operations
export const strictApiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 dakika
  max: 30, // Dakikada 30 istek
  message: {
    success: false,
    error: 'Rate limit exceeded. Please slow down.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logger.warn({
      message: 'Strict API rate limit exceeded',
      ip: req.ip,
      path: req.path,
      method: req.method,
    });
    res.status(429).json({
      success: false,
      error: 'Rate limit exceeded. Please slow down.',
    });
  },
});

// Dynamic rate limiter factory - özel limitler için
export const createRateLimiter = (options: {
  windowMs?: number;
  max?: number;
  message?: string;
}) => {
  return rateLimit({
    windowMs: options.windowMs || 15 * 60 * 1000,
    max: options.max || 100,
    message: {
      success: false,
      error: options.message || 'Too many requests, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

export default {
  generalLimiter,
  authLimiter,
  apiLimiter,
  strictApiLimiter,
  createRateLimiter,
};
