/**
 * Server-Side HTML Sanitization
 *
 * Uses isomorphic-dompurify to sanitize user-supplied HTML before it is
 * stored or rendered. This prevents stored XSS attacks by stripping
 * dangerous tags/attributes regardless of what the client sends.
 *
 * Complements the client-side DOMPurify usage — defense in depth.
 */
import DOMPurify from 'isomorphic-dompurify';
import { logger } from './logger.js';

/**
 * Default allowlist for rich-text content (blog posts, explanations, etc.)
 * Intentionally restrictive: no script, iframe, object, embed, form.
 */
const DEFAULT_ALLOWED_TAGS = [
  'b',
  'i',
  'em',
  'strong',
  'u',
  's',
  'del',
  'ins',
  'mark',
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
  'tfoot',
  'tr',
  'th',
  'td',
  'hr',
  'figure',
  'figcaption',
];

const DEFAULT_ALLOWED_ATTR = [
  'href',
  'title',
  'src',
  'alt',
  'class',
  'style',
  'width',
  'height',
  'target',
  'rel',
  'colspan',
  'rowspan',
];

const FORBIDDEN_TAGS = [
  'script',
  'iframe',
  'object',
  'embed',
  'form',
  'input',
  'button',
  'style',
  'link',
  'meta',
  'base',
];

const FORBIDDEN_ATTR = [
  'onerror',
  'onload',
  'onclick',
  'onmouseover',
  'onfocus',
  'onblur',
  'onchange',
  'onsubmit',
  'onreset',
  'oninput',
  'onkeydown',
  'onkeyup',
  'onkeypress',
];

/**
 * Sanitize HTML content for safe storage/rendering.
 *
 * @param html Raw HTML string (may be undefined/null)
 * @returns Sanitized HTML string safe for dangerouslySetInnerHTML
 */
export function sanitizeHtml(html: string | undefined | null): string {
  if (!html) return '';

  try {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: DEFAULT_ALLOWED_TAGS,
      ALLOWED_ATTR: DEFAULT_ALLOWED_ATTR,
      ALLOW_DATA_ATTR: false,
      FORBID_TAGS: FORBIDDEN_TAGS,
      FORBID_ATTR: FORBIDDEN_ATTR,
    });
  } catch (err) {
    logger.warn(
      '[sanitizeHtml] Sanitization failed, returning empty string:',
      (err as Error).message,
    );
    return '';
  }
}

/**
 * Sanitize HTML with a custom allowlist (for cases needing more/fewer tags).
 */
export function sanitizeHtmlWithOptions(
  html: string | undefined | null,
  options: {
    additionalTags?: string[];
    additionalAttrs?: string[];
    forbiddenTags?: string[];
  } = {},
): string {
  if (!html) return '';

  const config: Parameters<typeof DOMPurify.sanitize>[1] = {
    ALLOWED_TAGS: [...DEFAULT_ALLOWED_TAGS, ...(options.additionalTags || [])],
    ALLOWED_ATTR: [...DEFAULT_ALLOWED_ATTR, ...(options.additionalAttrs || [])],
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: [...FORBIDDEN_TAGS, ...(options.forbiddenTags || [])],
    FORBID_ATTR: FORBIDDEN_ATTR,
  };

  try {
    return DOMPurify.sanitize(html, config);
  } catch (err) {
    logger.warn('[sanitizeHtmlWithOptions] Sanitization failed:', (err as Error).message);
    return '';
  }
}

/**
 * Strip all HTML tags — returns plain text.
 * Use for fields that should never contain HTML (titles, names, etc.)
 */
export function stripHtml(html: string | undefined | null): string {
  if (!html) return '';
  // Sanitize first to neutralize any XSS, then strip remaining tags
  const sanitized = sanitizeHtml(html);
  return sanitized.replace(/<[^>]*>/g, '').trim();
}

// HTML entity constants (built at runtime to avoid editor auto-escaping issues)
const ENTITY_AMP = String.fromCharCode(38) + 'amp;';
const ENTITY_LT = String.fromCharCode(38) + 'lt;';
const ENTITY_GT = String.fromCharCode(38) + 'gt;';
const ENTITY_QUOT = String.fromCharCode(38) + 'quot;';
const ENTITY_APOS = String.fromCharCode(38) + '#x27;';

/**
 * Sanitize a plain-text field (no HTML allowed at all).
 * Escapes angle brackets to prevent injection.
 */
export function sanitizePlainText(text: string | undefined | null): string {
  if (!text) return '';
  return text
    .replace(/&/g, ENTITY_AMP)
    .replace(/</g, ENTITY_LT)
    .replace(/>/g, ENTITY_GT)
    .replace(/"/g, ENTITY_QUOT)
    .replace(/'/g, ENTITY_APOS)
    .trim();
}
