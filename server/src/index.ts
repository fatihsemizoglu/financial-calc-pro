import { app } from './app.js';
import config from './config/index.js';
import { logger } from './shared/utils/logger.js';
import { initTelegramBot, stopTelegramBot } from './modules/telegram/telegram.service.js';

initTelegramBot();

const server = app.listen(config.PORT, () => {
  logger.info(`Server running on port ${config.PORT}`);
  logger.info(`Environment: ${config.NODE_ENV}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  stopTelegramBot();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  stopTelegramBot();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

export default server;
