import { Telegraf } from 'telegraf';
import { SettingsStorage } from '../../../storage/SettingsStorage';
import { logger } from '../../../lib/logger';

const settingsStorage = new SettingsStorage();
let bot: Telegraf | null = null;
let messageHandler: ((chatId: number, text: string, messageId: number) => void) | null = null;

interface TelegramMessage {
  chatId: number;
  text: string;
  messageId: number;
  timestamp: number;
}

const pendingMessages: TelegramMessage[] = [];

export async function initTelegramBot() {
  try {
    const settings = await settingsStorage.getSiteSettings();
    const token = settings?.socialTelegram;

    if (!token) {
      logger.warn('Telegram bot token not configured');
      return;
    }

    logger.info('Initializing Telegram bot...');

    bot = new Telegraf(token);

    bot.on('message', async (ctx) => {
      const text = 'text' in ctx.message ? ctx.message.text : undefined;
      const chatId = ctx.message?.chat?.id;
      const messageId = ctx.message?.message_id;

      if (text && chatId && messageId) {
        const msg: TelegramMessage = {
          chatId,
          text,
          messageId,
          timestamp: Date.now(),
        };
        pendingMessages.push(msg);
        logger.info(
          `Telegram message received: chatId=${chatId}, messageId=${messageId}, text="${text}"`,
        );

        if (messageHandler) {
          messageHandler(chatId, text, messageId);
        }

        await ctx.reply('Mesajınız alındı. En kısa sürede size dönüş yapacağım.');
      }
    });

    await bot.launch();
    logger.info('Telegram bot started with polling');
  } catch (error) {
    logger.error(`Failed to start Telegram bot: ${error}`);
  }
}

export function stopTelegramBot() {
  bot?.stop();
  logger.info('Telegram bot stopped');
}

export function onTelegramMessage(
  handler: (chatId: number, text: string, messageId: number) => void,
) {
  messageHandler = handler;
}

export async function sendTelegramMessage(chatId: number, text: string) {
  if (!bot) {
    throw new Error('Telegram bot not initialized');
  }
  await bot.telegram.sendMessage(chatId, text);
}

export function getPendingMessages(): TelegramMessage[] {
  const messages = [...pendingMessages];
  pendingMessages.length = 0;
  return messages;
}
