import { Router, Request, Response } from 'express';
import { getPendingMessages, sendTelegramMessage } from './telegram.service';

const router = Router();

router.get('/messages', async (req: Request, res: Response) => {
  try {
    const messages = getPendingMessages();
    res.json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get messages' });
  }
});

router.post('/send', async (req: Request, res: Response) => {
  try {
    const { chatId, text } = req.body;
    if (!chatId || !text) {
      res.status(400).json({ success: false, error: 'chatId and text required' });
      return;
    }
    await sendTelegramMessage(Number(chatId), text);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
});

export default router;
