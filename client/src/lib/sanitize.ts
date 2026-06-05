/**
 * HTML Sanitization utilities
 * Prevents XSS attacks when rendering user-generated content
 */

import DOMPurify from 'dompurify';

/**
 * Sanitize HTML content to prevent XSS attacks
 * @param html - Raw HTML string to sanitize
 * @returns Sanitized HTML string safe for rendering
 */
export function sanitizeHtml(html: string | undefined | null): string {
  if (!html) return '';

  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'b',
      'i',
      'em',
      'strong',
      'u',
      's',
      'del',
      'ins',
      'p',
      'br',
      'span',
      'div',
      'ul',
      'ol',
      'li',
      'a',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'blockquote',
      'code',
      'pre',
      'img',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
    ],
    ALLOWED_ATTR: ['href', 'title', 'src', 'alt', 'class', 'style'],
    ALLOW_DATA_ATTR: false,
  });
}

/**
 * Sanitize HTML and allow specific trusted content
 */
export function sanitizeHtmlWithOptions(
  html: string | undefined | null,
  options: {
    additionalTags?: string[];
    additionalAttrs?: string[];
  } = {},
): string {
  if (!html) return '';

  const config: Parameters<typeof DOMPurify.sanitize>[1] = {
    ALLOWED_TAGS: [
      'b',
      'i',
      'em',
      'strong',
      'u',
      's',
      'del',
      'ins',
      'p',
      'br',
      'span',
      'div',
      'ul',
      'ol',
      'li',
      'a',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'blockquote',
      'code',
      'pre',
      'img',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
      ...(options.additionalTags || []),
    ],
    ALLOWED_ATTR: [
      'href',
      'title',
      'src',
      'alt',
      'class',
      'style',
      ...(options.additionalAttrs || []),
    ],
    ALLOW_DATA_ATTR: false,
  };

  return DOMPurify.sanitize(html, config);
}

/**
 * Check if a string contains potential XSS patterns
 */
export function containsXssPattern(str: string | undefined | null): boolean {
  if (!str) return false;

  const xssPatterns = [
    /<script[\s>]/i,
    /javascript:/i,
    /on\w+=/i,
    /<iframe[\s>]/i,
    /<object[\s>]/i,
    /<embed[\s>]/i,
    /<link[\s>]/i,
    /expression\(/i,
    /data:/i,
  ];

  return xssPatterns.some((pattern) => pattern.test(str));
}

/**
 * Sanitize user input for general forms
 */
export function sanitizeInput(input: string | undefined | null): string {
  if (!input) return '';

  let sanitized = input.trim();

  const xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /\bon\w+\s*=\s*["']?[^"'>\s]*["']?/gi,
    /data:text\/html/gi,
    /expression\s*\(/gi,
    /url\s*\(\s*['"]?\s*javascript:/gi,
    /<iframe\b[^>]*>/gi,
    /<object\b[^>]*>/gi,
    /<embed\b[^>]*>/gi,
    /<link\b[^>]*>/gi,
    /<meta\b[^>]*>/gi,
    /<base\b[^>]*>/gi,
    /<form\b[^>]*>/gi,
    /<input\b[^>]*>/gi,
    /<button\b[^>]*>/gi,
    /<textarea\b[^>]*>/gi,
    /<select\b[^>]*>/gi,
  ];

  for (const pattern of xssPatterns) {
    sanitized = sanitized.replace(pattern, '');
  }

  return sanitized;
}

/**
 * Validate email format
 */
export function validateEmail(email: string | undefined | null): boolean {
  if (!email) return false;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}
