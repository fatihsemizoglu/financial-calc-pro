import express, { type Express, type Request, type Response } from 'express';
import { storage } from '../storage';
import { requireAuth, requireRole } from '../lib/authMiddleware';
import { rateLimiter } from '../lib/rateLimiter';
import { getSupabase } from '../database';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import fsPromises from 'fs/promises';
import { randomUUID } from 'crypto';
import { logger } from '../lib/logger.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { errorResponse } from '../lib/error-handler';
import { verifyUploadedFile, isSafeSvgContent } from '../lib/fileMagicBytes.js';
import { assertSafeUrl } from '../lib/ssrfGuard.js';

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];

const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];

// Magic-bytes + (SVG için) tam içerik taraması
async function validateUploadedFile(
  file: Express.Multer.File,
): Promise<{ valid: boolean; detectedMimeType?: string | null; reason?: string }> {
  const validation = verifyUploadedFile(file);
  if (!validation.valid) {
    return { valid: false, reason: validation.reason || 'File content mismatch' };
  }

  const detectedMime = validation.detectedMimeType || file.mimetype;
  if (detectedMime === 'image/svg+xml') {
    let fullBuf: Buffer;
    try {
      fullBuf = await fsPromises.readFile(file.path);
    } catch {
      return { valid: false, reason: 'Cannot read uploaded file' };
    }
    const svgCheck = isSafeSvgContent(fullBuf);
    if (!svgCheck.valid) {
      return { valid: false, reason: svgCheck.reason };
    }
  }

  return { valid: true, detectedMimeType: validation.detectedMimeType };
}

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

  // SECURITY NOTE: /uploads is served publicly. Uploaded files are accessible by URL
  // without authentication. To restrict access, serve files through an authenticated
  // /api/media/file/:filename endpoint instead of express.static, or wrap this
  // middleware with requireAuth (may require frontend updates).
  // SVG files can contain scripts; a strict CSP + nosniff header neutralizes
  // script execution when a malicious SVG is opened directly in a browser.
  const svgSecurityHeaders = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    const ext = path.extname(req.path || '').toLowerCase();
    if (ext === '.svg') {
      res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
      res.setHeader('X-Content-Type-Options', 'nosniff');
    }
    next();
  };
  app.use('/uploads', svgSecurityHeaders, express.static(uploadDir));
  app.use('/uploads/calculations', svgSecurityHeaders, express.static(calculationsUploadDir));

  // Admin media routes
  app.get(
    '/api/admin/media',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const mediaList = await storage.getAllMedia();
        return res.json(mediaList);
      } catch {
        return res.status(500).json(errorResponse('MEDIA_FETCH_FAILED', 'Failed to fetch media'));
      }
    }),
  );

  app.post(
    '/api/admin/media',
    requireAuth,
    requireRole('admin'),
    upload.single('file'),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json(errorResponse('NO_FILE_UPLOADED', 'No file uploaded'));
        }

        // Magic bytes validation: verify true file content
        const validation = await validateUploadedFile(req.file);
        if (!validation.valid) {
          try {
            await fsPromises.unlink(req.file.path);
          } catch {
            // ignore
          }
          return res
            .status(400)
            .json(
              errorResponse('INVALID_FILE_CONTENT', validation.reason || 'File content mismatch'),
            );
        }

        const mediaData = {
          filename: req.file.filename,
          path: req.file.path,
          url: `/uploads/${req.file.filename}`,
          size: req.file.size,
          mimetype: validation.detectedMimeType || req.file.mimetype,
        };

        const newMedia = await storage.createMedia(mediaData);
        return res.status(201).json(newMedia);
      } catch (error) {
        logger.error('Upload error:', error);
        return res.status(500).json(errorResponse('FILE_UPLOAD_FAILED', 'Failed to upload file'));
      }
    }),
  );

  app.delete(
    '/api/admin/media/:id',
    requireAuth,
    requireRole('admin'),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const mediaId = req.params.id!;
        if (!mediaId) {
          return res.status(400).json(errorResponse('MEDIA_ID_REQUIRED', 'Media ID is required'));
        }
        const success = await storage.deleteMedia(mediaId);
        if (success) {
          return res.json({ success: true });
        } else {
          return res.status(404).json(errorResponse('NOT_FOUND', 'Media not found'));
        }
      } catch {
        return res.status(500).json(errorResponse('MEDIA_DELETE_FAILED', 'Failed to delete media'));
      }
    }),
  );

  // Gate: all non-admin media routes require admin or editor role
  app.use('/api/media', requireAuth, requireRole('admin', 'editor'));

  // Frontend media routes
  app.get(
    '/api/media',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const mediaList = await storage.getAllMedia();
        return res.json(mediaList);
      } catch {
        return res.status(500).json(errorResponse('MEDIA_FETCH_FAILED', 'Failed to fetch media'));
      }
    }),
  );

  app.post(
    '/api/media',
    requireAuth,
    requireRole('admin', 'editor'),
    rateLimiter('upload'),
    upload.single('file'),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json(errorResponse('NO_FILE_UPLOADED', 'No file uploaded'));
        }

        // Magic bytes validation: verify true file content
        const validation = await validateUploadedFile(req.file);
        if (!validation.valid) {
          try {
            await fsPromises.unlink(req.file.path);
          } catch {
            // ignore
          }
          return res
            .status(400)
            .json(
              errorResponse('INVALID_FILE_CONTENT', validation.reason || 'File content mismatch'),
            );
        }

        const mediaData = {
          filename: req.file.filename,
          path: req.file.path,
          url: `/uploads/${req.file.filename}`,
          size: req.file.size,
          mimetype: validation.detectedMimeType || req.file.mimetype,
        };

        const newMedia = await storage.createMedia(mediaData);
        return res.status(201).json(newMedia);
      } catch (error) {
        logger.error('Upload error:', error);
        return res.status(500).json(errorResponse('FILE_UPLOAD_FAILED', 'Failed to upload file'));
      }
    }),
  );

  app.delete(
    '/api/media/:id',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const success = await storage.deleteMedia(req.params.id!);
        if (!success) {
          return res.status(404).json(errorResponse('NOT_FOUND', 'Media not found'));
        }
        return res.json({ success: true });
      } catch {
        return res.status(500).json(errorResponse('MEDIA_DELETE_FAILED', 'Failed to delete media'));
      }
    }),
  );

  // Calculation images routes
  app.post(
    '/api/media/calculation/upload',
    requireAuth,
    requireRole('admin', 'editor'),
    rateLimiter('upload'),
    calculationUpload.single('image'),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { calculationId, altText, caption } = req.body;

        if (!req.file) {
          return res.status(400).json(errorResponse('NO_FILE_UPLOADED', 'Dosya yüklenemedi'));
        }
        if (!calculationId) {
          return res
            .status(400)
            .json(errorResponse('CALCULATION_ID_REQUIRED', 'Hesaplama ID gerekli'));
        }

        // Magic bytes validation for calculation image upload
        const validation = await validateUploadedFile(req.file);
        if (!validation.valid) {
          try {
            await fsPromises.unlink(req.file.path);
          } catch {
            // ignore
          }
          return res
            .status(400)
            .json(
              errorResponse('INVALID_FILE_CONTENT', validation.reason || 'File content mismatch'),
            );
        }

        const baseUrl = process.env.BASE_URL || 'https://financialcalcpro.vercel.app';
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
        return res
          .status(500)
          .json(errorResponse('CALC_IMAGE_UPLOAD_FAILED', 'Failed to upload calculation image'));
      }
    }),
  );

  app.post(
    '/api/media/calculation/upload-url',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { calculationId, url, altText, caption } = req.body;

        if (!calculationId || !url) {
          return res
            .status(400)
            .json(errorResponse('MISSING_CALCULATION_ID_OR_URL', 'Hesaplama ID ve URL gerekli'));
        }

        // SSRF guard: validate the user-supplied URL before storing it
        try {
          await assertSafeUrl(url);
        } catch (err) {
          return res
            .status(400)
            .json(
              errorResponse(
                'INVALID_IMAGE_URL',
                err instanceof Error ? err.message : 'Invalid image URL',
              ),
            );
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
        return res
          .status(500)
          .json(
            errorResponse('CALC_IMAGE_URL_ADD_FAILED', 'Failed to add calculation image from URL'),
          );
      }
    }),
  );

  app.get(
    '/api/media/calculation/:calculationId',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { calculationId } = req.params;
        const sb = getSupabase();

        if (!calculationId) {
          return res
            .status(400)
            .json(errorResponse('CALCULATION_ID_REQUIRED', 'Hesaplama ID gerekli'));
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
        return res
          .status(500)
          .json(errorResponse('CALC_IMAGES_FETCH_FAILED', 'Failed to get calculation images'));
      }
    }),
  );

  app.delete(
    '/api/media/calculation/:id',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        if (!id) {
          return res.status(400).json(errorResponse('IMAGE_ID_REQUIRED', 'Görsel ID gerekli'));
        }

        const sb = getSupabase();
        const { data: image } = await sb
          .from('calculation_images')
          .select('*')
          .eq('id', id)
          .single();

        if (!image) {
          return res.status(404).json(errorResponse('NOT_FOUND', 'Görsel bulunamadı'));
        }

        const uploadDir = path.resolve(process.cwd(), 'uploads', 'calculations');
        const filename = path.basename(decodeURIComponent(image.url));
        if (filename && image.url.includes('/uploads/')) {
          const filePath = path.resolve(uploadDir, filename);
          // SECURITY: prevent path traversal — resolved path must stay within uploadDir
          if (!filePath.startsWith(uploadDir + path.sep)) {
            logger.warn('Path traversal attempt blocked', {
              url: image.url,
              userId: req.user?.userId,
            });
            return res.status(400).json(errorResponse('INVALID_PATH', 'Invalid file path'));
          }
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
        return res
          .status(500)
          .json(errorResponse('CALC_IMAGE_DELETE_FAILED', 'Failed to delete calculation image'));
      }
    }),
  );

  app.put(
    '/api/media/calculation/:id/main',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        if (!id) {
          return res.status(400).json(errorResponse('IMAGE_ID_REQUIRED', 'Görsel ID gerekli'));
        }

        const sb = getSupabase();
        const { data: image } = await sb
          .from('calculation_images')
          .select('*')
          .eq('id', id)
          .single();

        if (!image) {
          return res.status(404).json(errorResponse('NOT_FOUND', 'Görsel bulunamadı'));
        }

        await sb
          .from('calculation_images')
          .update({ is_main: false })
          .eq('calculation_id', image.calculation_id);

        await sb.from('calculation_images').update({ is_main: true }).eq('id', id);

        return res.json({ success: true });
      } catch (error) {
        logger.error('Set main image error:', error);
        return res
          .status(500)
          .json(errorResponse('MAIN_IMAGE_SET_FAILED', 'Failed to set main image'));
      }
    }),
  );

  app.put(
    '/api/media/calculation/:id/alt',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { id } = req.params;
        const { altText } = req.body;

        if (!id) {
          return res.status(400).json(errorResponse('IMAGE_ID_REQUIRED', 'Görsel ID gerekli'));
        }

        const sb = getSupabase();
        await sb
          .from('calculation_images')
          .update({ alt_text: altText || null })
          .eq('id', id);

        return res.json({ success: true });
      } catch (error) {
        logger.error('Update alt text error:', error);
        return res
          .status(500)
          .json(errorResponse('ALT_TEXT_UPDATE_FAILED', 'Failed to update alt text'));
      }
    }),
  );

  app.put(
    '/api/media/calculation/reorder',
    requireAuth,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { images } = req.body as { images: { id: string; orderIndex: number }[] };

        if (!images || !Array.isArray(images)) {
          return res.status(400).json(errorResponse('INVALID_DATA', 'Geçersiz veri'));
        }

        const sb = getSupabase();

        // Batch update all images in a single RPC call
        const updates = images.map((img) => ({ id: img.id, order_index: img.orderIndex }));
        const { error } = await sb.rpc('bulk_update_image_order', { updates });

        if (error) {
          // Fallback: single update if RPC not available
          logger.warn('bulk_update_image_order RPC failed, falling back to individual updates', {
            error,
          });
          const updates = images.map((img) =>
            sb.from('calculation_images').update({ order_index: img.orderIndex }).eq('id', img.id),
          );
          await Promise.all(updates);
        }

        return res.json({ success: true });
      } catch (error) {
        logger.error('Reorder images error:', error);
        return res
          .status(500)
          .json(errorResponse('IMAGES_REORDER_FAILED', 'Failed to reorder images'));
      }
    }),
  );
}
