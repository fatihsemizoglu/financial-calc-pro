import { inspect } from 'util';
import winston from 'winston';

const { combine, timestamp, printf, colorize, errors } = winston.format;

/** console.* benzeri seviye metotları — argümanları ön-işleyen sarmalayıcıya tabidir. */
const LEVEL_METHODS = new Set(['info', 'warn', 'error', 'debug']);

/**
 * Tek bir log argümanını metne çevirir.
 * - string'ler aynen korunur (console davranışı)
 * - Error'lar stack'i ile yazılır
 * - nesneler util.inspect ile (döngüsel referanslara dayanıklı) serileştirilir
 */
function formatLogArg(arg: unknown): string {
  if (typeof arg === 'string') return arg;
  if (arg instanceof Error) return arg.stack ?? `${arg.name}: ${arg.message}`;
  return inspect(arg, { depth: 3, breakLength: Infinity, compact: true, maxArrayLength: 50 });
}

/**
 * console.* uyumlu loglama: tüm argümanları TEK bir mesajda birleştirir.
 *
 * Neden gerekli: winston, ikinci argüman nesne ise onu info nesnesine karıştırır.
 * Bu yüzden `logger.error('load error:', { message: 'boom' })` çağrısında prefix
 * kayboluyor, `logger.info('a:', 'b', 'c')` çağrısında ise string karakterleri meta
 * alanı olarak basılıyordu. Ön-işleme ile bilgi kaybı olmadan console davranışı korunur.
 */
export function formatLogArgs(args: unknown[]): string {
  return args.map(formatLogArg).join(' ');
}

const logFormat = printf(({ level, message, timestamp, stack }) => {
  const msg = stack || message;
  return `${timestamp} [${level}]: ${msg}`;
});

const winstonLogger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), errors({ stack: true }), logFormat),
  transports: [
    new winston.transports.Console({
      format: combine(colorize(), timestamp({ format: 'HH:mm:ss' }), logFormat),
    }),
  ],
});

/**
 * `logger` — winston logger'ın console uyumlu proxy'si.
 * Seviye metotları argümanları önce `formatLogArgs` ile birleştirir; diğer tüm
 * üyeler (level, transports, add, child, write ...) olduğu gibi iletilir.
 * Test spy'ları (vi.spyOn) saygı görür: hedef nesnede kendi üyesi varsa o çağrılır.
 */
export const logger = new Proxy(winstonLogger, {
  get(target, prop, receiver) {
    // logger.log(level, msg, ...) — ilk argüman seviyedir, formatlanmaz
    if (prop === 'log') {
      return (...args: unknown[]) => {
        const impl = Reflect.get(target, 'log', target) as
          | ((...a: unknown[]) => unknown)
          | undefined;
        if (typeof impl !== 'function') return target;
        const [level, ...rest] = args;
        return impl.call(target, level, formatLogArgs(rest));
      };
    }
    if (typeof prop === 'string' && LEVEL_METHODS.has(prop)) {
      return (...args: unknown[]) => {
        const impl = Reflect.get(target, prop, target) as
          | ((...a: unknown[]) => unknown)
          | undefined;
        if (typeof impl !== 'function') return target;
        return impl.call(target, formatLogArgs(args));
      };
    }
    return Reflect.get(target, prop, receiver);
  },
}) as winston.Logger;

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
