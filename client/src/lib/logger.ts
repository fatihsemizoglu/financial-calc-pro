/**
 * Logger Utility
 * Development ortamında console.log çalıştırır, production'da sessiz kalır
 */

const isDev = import.meta.env.DEV;

type LogLevel = 'log' | 'info' | 'warn' | 'error' | 'debug';

interface Logger {
  log: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
  debug: (...args: unknown[]) => void;
  group: (label: string) => void;
  groupEnd: () => void;
  time: (label: string) => void;
  timeEnd: (label: string) => void;
}

const noop = () => {};

const createLogger = (): Logger => {
  if (!isDev) {
    return {
      log: noop,
      info: noop,
      warn: noop,
      error: console.error, // Errors should always be logged
      debug: noop,
      group: noop,
      groupEnd: noop,
      time: noop,
      timeEnd: noop,
    };
  }

  return {
    log: (...args: unknown[]) => console.log('[LOG]', ...args),
    info: (...args: unknown[]) => console.info('[INFO]', ...args),
    warn: (...args: unknown[]) => console.warn('[WARN]', ...args),
    error: (...args: unknown[]) => console.error('[ERROR]', ...args),
    debug: (...args: unknown[]) => console.debug('[DEBUG]', ...args),
    group: (label: string) => console.group(label),
    groupEnd: () => console.groupEnd(),
    time: (label: string) => console.time(label),
    timeEnd: (label: string) => console.timeEnd(label),
  };
};

export const logger = createLogger();

export default logger;
