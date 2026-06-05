import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';
import { db } from '../../../database/drizzle/connection.js';
import { logger } from '../../../shared/utils/logger.js';

const storage = multer.diskStorage({
  destination: async (req: Request, file: Express.Multer.File) => {
    const uploadDir = path.join(process.cwd(), 'uploads', 'calculations');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
    } catch (error) {
      logger.error('Failed to create upload directory', { error });
    }
    return uploadDir;
  },
  filename: (req: Request, file: Express.Multer.File) => {
    const uniqueId = crypto.randomUUID().slice(0, 8);
    const ext = path.extname(file.originalname);
    return `calc_${uniqueId}${ext}`;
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
  limits: { fileSize: 5 * 1024 * 1024 },
});

export class CalculationImagesController {
  async uploadImage(req: Request, res: Response, next: NextFunction) {
    try {
      const { calculationId, altText, caption } = req.body as {
        calculationId: string;
        altText?: string;
        caption?: string;
      };

      if (!req.file) return res.status(400).json({ error: 'Dosya yüklenemedi' });
      if (!calculationId) return res.status(400).json({ error: 'Hesaplama ID gerekli' });

      const baseUrl = process.env.BASE_URL || `https://financialcalcpro.vercel.app`;
      const imageUrl = `${baseUrl}/uploads/calculations/${req.file.filename}`;

      const { data: existingImages } = await db
        .from('calculation_images')
        .select('order_index')
        .eq('calculation_id', calculationId)
        .order('order_index', { ascending: false })
        .limit(1);

      const nextOrder =
        existingImages && existingImages.length > 0 ? (existingImages[0]?.order_index ?? 0) + 1 : 0;

      const { data: existingMain } = await db
        .from('calculation_images')
        .select('id')
        .eq('calculation_id', calculationId)
        .eq('is_main', true);

      const imageId = crypto.randomUUID();
      await db.from('calculation_images').insert({
        id: imageId,
        calculation_id: calculationId,
        url: imageUrl,
        alt_text: altText || null,
        caption: caption || null,
        order_index: nextOrder,
        is_main: !existingMain || existingMain.length === 0,
      });

      const { data: newImage } = await db
        .from('calculation_images')
        .select('*')
        .eq('id', imageId)
        .single();

      logger.info('Calculation image uploaded successfully', {
        id: imageId,
        calculationId,
        filename: req.file.filename,
      });
      res.json({ success: true, image: newImage });
    } catch (error) {
      logger.error('Upload error', { error });
      return next(error);
    }
  }

  async uploadFromUrl(req: Request, res: Response, next: NextFunction) {
    try {
      const { calculationId, url, altText, caption } = req.body as {
        calculationId: string;
        url: string;
        altText?: string;
        caption?: string;
      };

      if (!calculationId || !url)
        return res.status(400).json({ error: 'Hesaplama ID ve URL gerekli' });

      const { data: existingImages } = await db
        .from('calculation_images')
        .select('order_index')
        .eq('calculation_id', calculationId)
        .order('order_index', { ascending: false })
        .limit(1);

      const nextOrder =
        existingImages && existingImages.length > 0 ? (existingImages[0]?.order_index ?? 0) + 1 : 0;

      const { data: existingMain } = await db
        .from('calculation_images')
        .select('id')
        .eq('calculation_id', calculationId)
        .eq('is_main', true);

      const imageId = crypto.randomUUID();
      await db.from('calculation_images').insert({
        id: imageId,
        calculation_id: calculationId,
        url,
        alt_text: altText || null,
        caption: caption || null,
        order_index: nextOrder,
        is_main: !existingMain || existingMain.length === 0,
      });

      const { data: newImage } = await db
        .from('calculation_images')
        .select('*')
        .eq('id', imageId)
        .single();

      logger.info('Calculation image added from URL', { id: imageId, calculationId, url });
      res.json({ success: true, image: newImage });
    } catch (error) {
      logger.error('URL upload error', { error });
      return next(error);
    }
  }

  async getImages(req: Request, res: Response, next: NextFunction) {
    try {
      const { calculationId } = req.params;
      if (!calculationId) return res.status(400).json({ error: 'Hesaplama ID gerekli' });

      const { data: images } = await db
        .from('calculation_images')
        .select('*')
        .eq('calculation_id', calculationId)
        .order('order_index', { ascending: true });

      res.json({ success: true, images: images || [] });
    } catch (error) {
      logger.error('Get images error', { error });
      return next(error);
    }
  }

  async deleteImage(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!id) return res.status(400).json({ error: 'Görsel ID gerekli' });

      const { data: image } = await db.from('calculation_images').select('*').eq('id', id).single();

      if (!image) return res.status(404).json({ error: 'Görsel bulunamadı' });

      const filename = image.url.split('/').pop();
      if (filename && image.url.includes('/uploads/')) {
        const filePath = path.join(process.cwd(), 'uploads', 'calculations', filename);
        try {
          await fs.unlink(filePath);
        } catch (err) {
          logger.warn('Failed to delete image file', { filePath, error: err });
        }
      }

      await db.from('calculation_images').delete().eq('id', id);

      if (image.is_main) {
        const { data: remainingImages } = await db
          .from('calculation_images')
          .select('*')
          .eq('calculation_id', image.calculation_id)
          .order('order_index', { ascending: true })
          .limit(1);

        if (remainingImages && remainingImages.length > 0) {
          await db
            .from('calculation_images')
            .update({ is_main: true })
            .eq('id', remainingImages[0].id);
        }
      }

      logger.info('Calculation image deleted', { id });
      res.json({ success: true, message: 'Görsel silindi' });
    } catch (error) {
      logger.error('Delete error', { error });
      return next(error);
    }
  }

  async setMainImage(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!id) return res.status(400).json({ error: 'Görsel ID gerekli' });

      const { data: image } = await db.from('calculation_images').select('*').eq('id', id).single();

      if (!image) return res.status(404).json({ error: 'Görsel bulunamadı' });

      await db
        .from('calculation_images')
        .update({ is_main: false })
        .eq('calculation_id', image.calculation_id);
      await db.from('calculation_images').update({ is_main: true }).eq('id', id);

      logger.info('Main image set', { id, calculationId: image.calculation_id });
      res.json({ success: true, message: 'Ana görsel ayarlandı' });
    } catch (error) {
      logger.error('Set main image error', { error });
      return next(error);
    }
  }

  async updateAltText(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { altText, caption } = req.body;
      if (!id) return res.status(400).json({ error: 'Görsel ID gerekli' });

      await db.from('calculation_images').update({ alt_text: altText, caption }).eq('id', id);

      const { data: updated } = await db
        .from('calculation_images')
        .select('*')
        .eq('id', id)
        .single();

      if (!updated) return res.status(404).json({ error: 'Görsel bulunamadı' });

      logger.info('Image alt text updated', { id });
      res.json({ success: true, image: updated });
    } catch (error) {
      logger.error('Update alt text error', { error });
      return next(error);
    }
  }

  async reorderImages(req: Request, res: Response, next: NextFunction) {
    try {
      const { images } = req.body as { images: { id: string; orderIndex: number }[] };
      if (!Array.isArray(images))
        return res.status(400).json({ error: 'Geçersiz görsel sıralaması' });

      for (const img of images) {
        await db
          .from('calculation_images')
          .update({ order_index: img.orderIndex })
          .eq('id', img.id);
      }

      logger.info('Images reordered', { count: images.length });
      res.json({ success: true, message: 'Görsel sıralaması güncellendi' });
    } catch (error) {
      logger.error('Reorder images error', { error });
      return next(error);
    }
  }
}

export const calculationImagesController = new CalculationImagesController();
