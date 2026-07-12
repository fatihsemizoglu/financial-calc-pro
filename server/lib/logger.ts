import winston from 'winston';

const { combine, timestamp, printf, colorize, errors } = winston.format;

const logFormat = printf(({ level, message, timestamp, stack }) => {
  const msg = stack || message;
  return `${timestamp} [${level}]: ${msg}`;
});

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), errors({ stack: true }), logFormat),
  transports: [
    new winston.transports.Console({
      format: combine(colorize(), timestamp({ format: 'HH:mm:ss' }), logFormat),
    }),
  ],
});

export function logError(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  logger.error(`[${context}] ${message}`);
}

export function logInfo(context: string, message: string): void {
  logger.info(`[${context}] ${message}`);
}

export function logWarn(context: string, message: string): void {
  logger.warn(`[${context}] ${message}`);
}

export function logDebug(context: string, message: string): void {
  logger.debug(`[${context}] ${message}`);
}
