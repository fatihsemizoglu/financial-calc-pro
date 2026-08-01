/**
 * File Magic-Bytes Validation
 *
 * Verifies the true content type of an uploaded file by inspecting its
 * leading bytes (magic numbers) rather than trusting the client-supplied
 * MIME type or file extension.
 */
import { logger } from './logger.js';

export interface MagicByteRule {
  /** Expected MIME type (used for downstream storage). */
  mimeType: string;
  /** Human-readable label. */
  label: string;
  /** Allowed file extensions. */
  extensions: string[];
  /** Function that inspects the leading bytes and returns true if they match. */
  matches: (buf: Buffer) => boolean;
  /** Minimum number of bytes needed to make a determination. */
  minBytes: number;
}

/**
 * Registry of allowed file types with their magic-byte signatures.
 */
export const FILE_SIGNATURES: MagicByteRule[] = [
  {
    mimeType: 'image/jpeg',
    label: 'JPEG',
    extensions: ['.jpg', '.jpeg'],
    minBytes: 3,
    matches: (buf) => buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  {
    mimeType: 'image/png',
    label: 'PNG',
    extensions: ['.png'],
    minBytes: 8,
    matches: (buf) =>
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a,
  },
  {
    mimeType: 'image/gif',
    label: 'GIF',
    extensions: ['.gif'],
    minBytes: 6,
    matches: (buf) => {
      const sig = buf.subarray(0, 6).toString('ascii');
      return sig === 'GIF87a' || sig === 'GIF89a';
    },
  },
  {
    mimeType: 'image/webp',
    label: 'WebP',
    extensions: ['.webp'],
    minBytes: 12,
    matches: (buf) =>
      buf[0] === 0x52 &&
      buf[1] === 0x49 &&
      buf[2] === 0x46 &&
      buf[3] === 0x46 && // "RIFF"
      buf[8] === 0x57 &&
      buf[9] === 0x45 &&
      buf[10] === 0x42 &&
      buf[11] === 0x50, // "WEBP"
  },
  {
    // SVG is XML text, so it has no binary magic bytes. We validate by
    // checking for the XML/SVG text preamble and disallowing scripts.
    mimeType: 'image/svg+xml',
    label: 'SVG',
    extensions: ['.svg'],
    minBytes: 5,
    matches: (buf) => {
      const head = buf
        .subarray(0, Math.min(buf.length, 512))
        .toString('utf8')
        .trimStart()
        .toLowerCase();
      return head.startsWith('<?xml') || head.startsWith('<svg');
    },
  },
];

export interface FileValidationResult {
  valid: boolean;
  detectedMimeType: string | null;
  detectedLabel: string | null;
  reason?: string;
}

/**
 * Scan full SVG content for executable/dangerous constructs.
 * SVG is XML/HTML text; a script or event handler inside it can execute when
 * the file is opened directly in a browser (stored XSS vector).
 */
export function isSafeSvgContent(buf: Buffer): { valid: boolean; reason?: string } {
  const content = buf.toString('utf8');
  const dangerousPatterns: RegExp[] = [
    /<script\b/i,
    /<\s*foreignobject\b/i,
    /<\s*iframe\b/i,
    /<\s*embed\b/i,
    /<\s*object\b/i,
    /(^|\s)on\w+\s*=\s*["']?/i,
    /javascript\s*:/i,
    /vbscript\s*:/i,
    /data:\s*text\/html/i,
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(content)) {
      return {
        valid: false,
        reason: 'SVG contains disallowed content (script/event handler/embed)',
      };
    }
  }

  return { valid: true };
}

/**
 * Validate a file buffer against the magic-byte registry.
 *
 * @param buf The file content (or at least the first ~512 bytes).
 * @param claimedMime The MIME type reported by the client (multer's mimetype).
 * @param claimedExtension The file extension from the original filename.
 * @returns Validation result with the detected type.
 */
export function validateFileMagicBytes(
  buf: Buffer,
  claimedMime?: string,
  claimedExtension?: string,
): FileValidationResult {
  if (!buf || buf.length === 0) {
    return { valid: false, detectedMimeType: null, detectedLabel: null, reason: 'Empty file' };
  }

  for (const rule of FILE_SIGNATURES) {
    if (buf.length < rule.minBytes) continue;
    try {
      if (rule.matches(buf)) {
        // Cross-check: detected type must be consistent with claimed MIME/extension
        if (claimedMime && claimedMime !== rule.mimeType) {
          logger.warn(
            `[FileValidation] MIME mismatch: claimed=${claimedMime} detected=${rule.mimeType}`,
          );
          // Reject spoofed types
          return {
            valid: false,
            detectedMimeType: rule.mimeType,
            detectedLabel: rule.label,
            reason: `MIME type spoofing detected (claimed ${claimedMime}, actual ${rule.mimeType})`,
          };
        }

        if (claimedExtension) {
          const ext = claimedExtension.toLowerCase();
          if (!rule.extensions.includes(ext)) {
            logger.warn(
              `[FileValidation] Extension mismatch: claimed=${ext} detected=${rule.label}`,
            );
            return {
              valid: false,
              detectedMimeType: rule.mimeType,
              detectedLabel: rule.label,
              reason: `File extension does not match content (claimed ${ext}, actual ${rule.label})`,
            };
          }
        }

        return {
          valid: true,
          detectedMimeType: rule.mimeType,
          detectedLabel: rule.label,
        };
      }
    } catch {
      continue;
    }
  }

  return {
    valid: false,
    detectedMimeType: null,
    detectedLabel: null,
    reason: 'Unrecognized file signature',
  };
}

/**
 * Express/multer file filter that validates magic bytes.
 * Use as a post-upload check (after multer has written the file to disk/memory).
 */
export function verifyUploadedFile(file: Express.Multer.File): FileValidationResult {
  const fs = require('fs') as typeof import('fs');
  let buf: Buffer;
  try {
    // Read first 512 bytes for signature detection
    const fd = fs.openSync(file.path, 'r');
    buf = Buffer.alloc(512);
    fs.readSync(fd, buf, 0, 512, 0);
    fs.closeSync(fd);
  } catch {
    // Memory storage fallback
    buf = (file as any).buffer as Buffer;
    if (!buf) {
      return {
        valid: false,
        detectedMimeType: null,
        detectedLabel: null,
        reason: 'Cannot read file',
      };
    }
  }

  const ext = file.originalname
    ? '.' + file.originalname.split('.').pop()?.toLowerCase()
    : undefined;
  return validateFileMagicBytes(buf, file.mimetype, ext);
}
