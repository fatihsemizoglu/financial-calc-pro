import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';
import { logger } from '../../../shared/utils/logger.js';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
    } catch (error) {
      logger.error('Failed to create upload directory', { error });
    }
    return uploadDir;
  },
  filename: (req, file) => {
    const uniqueId = crypto.randomUUID().slice(0, 8);
    const ext = path.extname(file.originalname);
    return `image_${uniqueId}${ext}`;
  },
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Geçersiz dosya türü. Sadece JPEG, PNG, GIF, WebP ve SVG yüklenebilir.'));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

export class UploadController {
  async uploadImage(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Dosya yüklenemedi' });
      }

      const baseUrl = process.env.BASE_URL || `https://financialcalcpro.vercel.app`;
      const imageUrl = `${baseUrl}/uploads/${req.file.filename}`;

      logger.info('Image uploaded successfully', {
        filename: req.file.filename,
        size: req.file.size,
      });

      res.json({
        success: true,
        url: imageUrl,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
      });
    } catch (error) {
      logger.error('Upload error', { error });
      return next(error);
    }
  }

  async deleteImage(req: Request, res: Response, next: NextFunction) {
    try {
      const { filename } = req.params;
      if (!filename) {
        return res.status(400).json({ error: 'Dosya adı gerekli' });
      }
      const filePath = path.join(process.cwd(), 'uploads', filename);

      try {
        await fs.unlink(filePath);
        logger.info('Image deleted successfully', { filename });
        res.json({ success: true, message: 'Dosya silindi' });
      } catch (error) {
        logger.error('Failed to delete image', { filename, error });
        res.status(404).json({ error: 'Dosya bulunamadı' });
      }
    } catch (error) {
      logger.error('Delete error', { error });
      return next(error);
    }
  }
}

export const uploadController = new UploadController();
