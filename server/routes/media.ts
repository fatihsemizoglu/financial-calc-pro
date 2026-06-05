import express, { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { requireAuth, type AuthenticatedRequest } from '../lib/authMiddleware';
import { getSupabase } from '../database';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import fsPromises from 'fs/promises';
import { randomUUID } from 'crypto';
import { logger } from '../lib/logger.js';
import { asyncHandler } from '../lib/asyncHandler.js';

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];

const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];

const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error(`Invalid file type. Only ${allowedMimeTypes.join(', ')} are allowed.`));
  }

  const fileExtension = path.extname(file.originalname).toLowerCase();
  if (!allowedExtensions.includes(fileExtension)) {
    return cb(
      new Error(`Invalid file extension. Only ${allowedExtensions.join(', ')} are allowed.`),
    );
  }

  const suspiciousPatterns = [/\.\./, /<script/, /javascript:/, /vbscript:/];
  const isSuspicious = suspiciousPatterns.some((pattern) => pattern.test(file.originalname));
  if (isSuspicious) {
    return cb(new Error('Suspicious filename detected.'));
  }

  cb(null, true);
};

export function registerMediaRoutes(app: Express) {
  const uploadDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storageConfig = multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  });

  const upload = multer({
    storage: storageConfig,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter,
  });

  // Calculation images upload config
  const calculationsUploadDir = path.join(process.cwd(), 'uploads', 'calculations');
  if (!fs.existsSync(calculationsUploadDir)) {
    fs.mkdirSync(calculationsUploadDir, { recursive: true });
  }

  const calculationStorageConfig = multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, calculationsUploadDir);
    },
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, `calc_${uniqueSuffix}${ext}`);
    },
  });

  const calculationUpload = multer({
    storage: calculationStorageConfig,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter,
  });

  app.use('/uploads', express.static(uploadDir));
  app.use('/uploads/calculations', express.static(calculationsUploadDir));

  // Admin media routes
  app.get(
    '/api/admin/media',
    requireAuth,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const mediaList = await storage.getAllMedia();
        return res.json(mediaList);
      } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch media' });
      }
    }),
  );

  app.post(
    '/api/admin/media',
    requireAuth,
    upload.single('file'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        if (!req.file) {
          return res.status(400).json({ error: 'No file uploaded' });
        }

        const mediaData = {
          filename: req.file.filename,
          path: req.file.path,
          url: `/uploads/${req.file.filename}`,
          size: req.file.size,
          mimetype: req.file.mimetype,
        };

        const newMedia = await storage.createMedia(mediaData);
        return res.status(201).json(newMedia);
      } catch (error) {
        logger.error('Upload error:', error);
        return res.status(500).json({ error: 'Failed to upload file' });
      }
    }),
  );

  app.delete(
    '/api/admin/media/:id',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        const mediaId = req.params.id!;
        if (!mediaId) {
          return res.status(400).json({ error: 'Media ID is required' });
        }
        const success = await storage.deleteMedia(mediaId);
        if (success) {
          return res.json({ success: true });
        } else {
          return res.status(404).json({ error: 'Media not found' });
        }
      } catch (error) {
        return res.status(500).json({ error: 'Failed to delete media' });
      }
    }),
  );

  // Frontend media routes
  app.get(
    '/api/media',
    requireAuth,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const mediaList = await storage.getAllMedia();
        return res.json(mediaList);
      } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch media' });
      }
    }),
  );

  app.post(
    '/api/media',
    requireAuth,
    upload.single('file'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        if (!req.file) {
          return res.status(400).json({ error: 'No file uploaded' });
        }

        const mediaData = {
          filename: req.file.filename,
          path: req.file.path,
          url: `/uploads/${req.file.filename}`,
          size: req.file.size,
          mimetype: req.file.mimetype,
        };

        const newMedia = await storage.createMedia(mediaData);
        return res.status(201).json(newMedia);
      } catch (error) {
        logger.error('Upload error:', error);
        return res.status(500).json({ error: 'Failed to upload file' });
      }
    }),
  );

  app.delete(
    '/api/media/:id',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        const success = await storage.deleteMedia(req.params.id!);
        if (!success) {
          return res.status(404).json({ error: 'Media not found' });
        }
        return res.json({ success: true });
      } catch (error) {
        return res.status(500).json({ error: 'Failed to delete media' });
      }
    }),
  );

  // Calculation images routes
  app.post(
    '/api/media/calculation/upload',
    requireAuth,
    calculationUpload.single('image'),
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        const { calculationId, altText, caption } = req.body;

        if (!req.file) {
          return res.status(400).json({ error: 'Dosya yüklenemedi' });
        }
        if (!calculationId) {
          return res.status(400).json({ error: 'Hesaplama ID gerekli' });
        }

        const baseUrl = process.env.BASE_URL || `https://financialcalcpro.vercel.app`;
        const imageUrl = `${baseUrl}/uploads/calculations/${req.file.filename}`;
        const sb = getSupabase();

        const { data: existingImages } = await sb
          .from('calculation_images')
          .select('order_index')
          .eq('calculation_id', calculationId)
          .order('order_index', { ascending: false })
          .limit(1);
        const nextOrder =
          existingImages && existingImages.length > 0
            ? (existingImages[0]?.order_index ?? 0) + 1
            : 0;

        const { data: existingMain } = await sb
          .from('calculation_images')
          .select('id')
          .eq('calculation_id', calculationId)
          .eq('is_main', true);

        const imageId = randomUUID();
        await sb.from('calculation_images').insert({
          id: imageId,
          calculation_id: calculationId,
          url: imageUrl,
          alt_text: altText || null,
          caption: caption || null,
          order_index: nextOrder,
          is_main: !existingMain || existingMain.length === 0,
        });

        const { data: newImage } = await sb
          .from('calculation_images')
          .select('*')
          .eq('id', imageId)
          .single();

        return res.json({ success: true, image: newImage });
      } catch (error) {
        logger.error('Calculation image upload error:', error);
        return res.status(500).json({ error: 'Failed to upload calculation image' });
      }
    }),
  );

  app.post(
    '/api/media/calculation/upload-url',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        const { calculationId, url, altText, caption } = req.body;

        if (!calculationId || !url) {
          return res.status(400).json({ error: 'Hesaplama ID ve URL gerekli' });
        }

        const sb = getSupabase();
        const { data: existingImages } = await sb
          .from('calculation_images')
          .select('order_index')
          .eq('calculation_id', calculationId)
          .order('order_index', { ascending: false })
          .limit(1);

        const nextOrder =
          existingImages && existingImages.length > 0
            ? (existingImages[0]?.order_index ?? 0) + 1
            : 0;

        const { data: existingMain } = await sb
          .from('calculation_images')
          .select('id')
          .eq('calculation_id', calculationId)
          .eq('is_main', true);

        const imageId = randomUUID();
        await sb.from('calculation_images').insert({
          id: imageId,
          calculation_id: calculationId,
          url,
          alt_text: altText || null,
          caption: caption || null,
          order_index: nextOrder,
          is_main: !existingMain || existingMain.length === 0,
        });

        const { data: newImage } = await sb
          .from('calculation_images')
          .select('*')
          .eq('id', imageId)
          .single();

        return res.json({ success: true, image: newImage });
      } catch (error) {
        logger.error('Calculation image URL upload error:', error);
        return res.status(500).json({ error: 'Failed to add calculation image from URL' });
      }
    }),
  );

  app.get(
    '/api/media/calculation/:calculationId',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        const { calculationId } = req.params;
        const sb = getSupabase();

        if (!calculationId) {
          return res.status(400).json({ error: 'Hesaplama ID gerekli' });
        }

        const { data: images, error } = await sb
          .from('calculation_images')
          .select('*')
          .eq('calculation_id', calculationId)
          .order('order_index', { ascending: true });

        if (error) throw error;

        return res.json({ success: true, images });
      } catch (error) {
        logger.error('Get calculation images error:', error);
        return res.status(500).json({ error: 'Failed to get calculation images' });
      }
    }),
  );

  app.delete(
    '/api/media/calculation/:id',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        const { id } = req.params;
        if (!id) {
          return res.status(400).json({ error: 'Görsel ID gerekli' });
        }

        const sb = getSupabase();
        const { data: image } = await sb
          .from('calculation_images')
          .select('*')
          .eq('id', id)
          .single();

        if (!image) {
          return res.status(404).json({ error: 'Görsel bulunamadı' });
        }

        const filename = image.url.split('/').pop();
        if (filename && image.url.includes('/uploads/')) {
          const filePath = path.join(process.cwd(), 'uploads', 'calculations', filename);
          try {
            await fsPromises.unlink(filePath);
          } catch {
            // File may not exist
          }
        }

        await sb.from('calculation_images').delete().eq('id', id);

        return res.json({ success: true });
      } catch (error) {
        logger.error('Delete calculation image error:', error);
        return res.status(500).json({ error: 'Failed to delete calculation image' });
      }
    }),
  );

  app.put(
    '/api/media/calculation/:id/main',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        const { id } = req.params;
        if (!id) {
          return res.status(400).json({ error: 'Görsel ID gerekli' });
        }

        const sb = getSupabase();
        const { data: image } = await sb
          .from('calculation_images')
          .select('*')
          .eq('id', id)
          .single();

        if (!image) {
          return res.status(404).json({ error: 'Görsel bulunamadı' });
        }

        await sb
          .from('calculation_images')
          .update({ is_main: false })
          .eq('calculation_id', image.calculation_id);

        await sb.from('calculation_images').update({ is_main: true }).eq('id', id);

        return res.json({ success: true });
      } catch (error) {
        logger.error('Set main image error:', error);
        return res.status(500).json({ error: 'Failed to set main image' });
      }
    }),
  );

  app.put(
    '/api/media/calculation/:id/alt',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        const { id } = req.params;
        const { altText } = req.body;

        if (!id) {
          return res.status(400).json({ error: 'Görsel ID gerekli' });
        }

        const sb = getSupabase();
        await sb
          .from('calculation_images')
          .update({ alt_text: altText || null })
          .eq('id', id);

        return res.json({ success: true });
      } catch (error) {
        logger.error('Update alt text error:', error);
        return res.status(500).json({ error: 'Failed to update alt text' });
      }
    }),
  );

  app.put(
    '/api/media/calculation/reorder',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      const authReq = req as AuthenticatedRequest;
      try {
        const { images } = req.body as { images: { id: string; orderIndex: number }[] };

        if (!images || !Array.isArray(images)) {
          return res.status(400).json({ error: 'Geçersiz veri' });
        }

        const sb = getSupabase();

        for (const img of images) {
          await sb
            .from('calculation_images')
            .update({ order_index: img.orderIndex })
            .eq('id', img.id);
        }

        return res.json({ success: true });
      } catch (error) {
        logger.error('Reorder images error:', error);
        return res.status(500).json({ error: 'Failed to reorder images' });
      }
    }),
  );
}
