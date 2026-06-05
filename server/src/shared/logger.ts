// ============================================================================
// Logger Service
// Winston-based logging with structured logs
// ============================================================================

import winston from 'winston';
import path from 'path';
import { config } from '../config/index.js';

const { combine, timestamp, printf, colorize, json, errors } = winston.format;

// Custom format for development
const devFormat = printf(({ level, message, timestamp, stack, ...metadata }) => {
  let msg = `${timestamp} [${level}]: ${message}`;
  if (Object.keys(metadata).length > 0) {
    msg += ` ${JSON.stringify(metadata)}`;
  }
  if (stack) {
    msg += `\n${stack}`;
  }
  return msg;
});

// Create logger instance
export const logger = winston.createLogger({
  level: config.logging.level,
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    config.logging.format === 'json' ? json() : devFormat,
  ),
  defaultMeta: { service: 'financialcalcpro' },
  transports: [
    // Console transport
    new winston.transports.Console({
      format: combine(colorize(), timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), devFormat),
    }),
    // File transport for errors
    new winston.transports.File({
      filename: path.join(config.logging.directory, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // File transport for all logs
    new winston.transports.File({
      filename: path.join(config.logging.directory, 'combined.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
});

// Create a stream for Morgan HTTP logger
export const logStream = {
  write: (message: string) => {
    logger.info(message.trim());
  },
};

export default logger;
