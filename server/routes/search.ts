import { type Express, type Request, type Response } from 'express';
import { getSupabase } from '../database';
import { logger } from '../lib/logger.js';
import { errorResponse } from '../lib/error-handler';

export interface SearchResult {
  id: string;
  title: string;
  slug: string;
  type: 'calculation' | 'blog';
  excerpt?: string | null;
  description?: string | null;
  category?: string | null;
  tags?: string | null;
  keywords?: string | null;
  matchScore: number;
  matchedFields: string[];
  createdAt: Date | null;
  url: string;
}

export interface SearchResponse {
  query: string;
  type: 'all' | 'calculations' | 'blog';
  limit: number;
  offset: number;
  total: number;
  count: number;
  hasMore: boolean;
  results: {
    calculations: SearchResult[];
    blog: SearchResult[];
  };
  timing: number;
}

// SECURITY: PostgREST filter injection prevention.
// Use allow-list approach: only allow letters, numbers, spaces, and hyphens.
function sanitizeSearchTerm(term: string): string {
  return term
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
}

function calculateMatchScore(
  query: string,
  text: string,
  field: string,
): { score: number; matched: boolean } {
  const lowerQuery = query.toLowerCase();
  const lowerText = text.toLowerCase();

  if (lowerText.includes(`"${lowerQuery}"`)) {
    return { score: 100, matched: true };
  }

  const queryWords = lowerQuery.split(/\s+/);
  const textWords = lowerText.split(/\s+/);

  let matches = 0;
  let exactWordMatches = 0;

  for (const word of queryWords) {
    if (word.length < 2) continue;
    if (lowerText.includes(word)) {
      matches++;
      for (const textWord of textWords) {
        if (textWord === word) {
          exactWordMatches++;
          break;
        }
      }
    }
  }

  if (matches === 0) {
    return { score: 0, matched: false };
  }

  const matchRatio = matches / queryWords.length;

  const fieldMultipliers: Record<string, number> = {
    title: 10,
    excerpt: 5,
    description: 4,
    content: 2,
    tags: 3,
    keywords: 3,
  };

  const multiplier = fieldMultipliers[field] || 1;
  const exactBonus = exactWordMatches > 0 ? 20 : 0;
  const score = Math.round(matchRatio * multiplier * 10 + exactBonus);

  return { score, matched: matches > 0 };
}

function parseCalculationRow(row: Record<string, unknown>): Record<string, unknown> {
  const obj: Record<string, unknown> = { ...row };
  if (obj['formula'] && typeof obj['formula'] === 'string') {
    try {
      obj['formula'] = JSON.parse(obj['formula'] as string);
    } catch {
      /* ignore parse errors */
    }
  }
  if (obj['fields'] && typeof obj['fields'] === 'string') {
    try {
      obj['fields'] = JSON.parse(obj['fields'] as string);
    } catch {
      /* ignore parse errors */
    }
  }
  return obj;
}

function parseBlogPostRow(row: Record<string, unknown>): Record<string, unknown> {
  const obj: Record<string, unknown> = { ...row };
  if (obj['tags'] && typeof obj['tags'] === 'string') {
    try {
      obj['tags'] = JSON.parse(obj['tags'] as string);
    } catch {
      /* ignore parse errors */
    }
  }
  return obj;
}

async function searchCalculations(
  query: string,
  limit: number,
  offset: number = 0,
): Promise<SearchResult[]> {
  const sb = getSupabase();
  const safeQuery = sanitizeSearchTerm(query);
  if (!safeQuery) return [];

  // Use PostgreSQL full-text search with GIN index (search_vector column)
  // Falls back to ILIKE for short queries (< 3 chars) where FTS may not match
  const { data: rows } =
    safeQuery.length >= 3
      ? await sb
          .from('calculations')
          .select('*, categories(name)')
          .textSearch('search_vector', safeQuery, { config: 'turkish', type: 'websearch' })
          .range(offset, offset + limit - 1)
      : await sb
          .from('calculations')
          .select('*, categories(name)')
          .or(`title.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`)
          .order('created_at', { ascending: false })
          .range(offset, offset + limit - 1);

  if (!rows) return [];

  const results: SearchResult[] = [];
  const fieldScores: Record<string, number> = {
    title: 10,
    description: 4,
    keywords: 3,
    formula: 2,
    explanation: 2,
  };

  for (const row of rows) {
    const parsed = parseCalculationRow(row);
    const matchedFields: string[] = [];
    let totalScore = 0;

    const fieldsToCheck = [
      { field: 'title', value: (parsed['title'] as string) || '' },
      { field: 'description', value: (parsed['description'] as string) || '' },
      { field: 'keywords', value: (parsed['keywords'] as string) || '' },
      { field: 'explanation', value: (parsed['explanation'] as string) || '' },
      { field: 'formula', value: JSON.stringify(parsed['formula'] || {}) },
    ];

    for (const { field, value } of fieldsToCheck) {
      const { score, matched } = calculateMatchScore(query, value, field);
      if (matched) {
        matchedFields.push(field);
        totalScore += score * (fieldScores[field] || 1);
      }
    }

    const normalizedScore = Math.min(100, Math.round(totalScore / matchedFields.length)) || 1;
    const categories = row['categories'] as Record<string, unknown> | undefined;

    results.push({
      id: parsed['id'] as string,
      title: (parsed['title'] as string) || '',
      slug: (parsed['slug'] as string) || '',
      type: 'calculation',
      description: (parsed['description'] as string) || null,
      category: (categories?.['name'] as string) || null,
      keywords: (parsed['keywords'] as string) || null,
      matchScore: normalizedScore,
      matchedFields,
      createdAt: parsed['created_at'] ? new Date(parsed['created_at'] as string) : null,
      url: `/hesaplama/${parsed['slug']}`,
    });
  }

  results.sort((a, b) => b.matchScore - a.matchScore);
  return results.slice(0, limit);
}

async function searchBlogPosts(
  query: string,
  limit: number,
  offset: number = 0,
): Promise<SearchResult[]> {
  const sb = getSupabase();
  const safeQuery = sanitizeSearchTerm(query);
  if (!safeQuery) return [];

  // Use PostgreSQL full-text search with GIN index (search_vector column)
  // Falls back to ILIKE for short queries (< 3 chars) where FTS may not match
  const { data: rows } =
    safeQuery.length >= 3
      ? await sb
          .from('blog_posts')
          .select('*')
          .textSearch('search_vector', safeQuery, { config: 'turkish', type: 'websearch' })
          .eq('published', true)
          .range(offset, offset + limit - 1)
      : await sb
          .from('blog_posts')
          .select('*')
          .or(`title.ilike.%${safeQuery}%,excerpt.ilike.%${safeQuery}%`)
          .eq('published', true)
          .order('created_at', { ascending: false })
          .range(offset, offset + limit - 1);

  if (!rows) return [];

  const results: SearchResult[] = [];
  const fieldScores: Record<string, number> = {
    title: 10,
    excerpt: 5,
    content: 2,
    tags: 4,
  };

  for (const row of rows) {
    const parsed = parseBlogPostRow(row);
    const matchedFields: string[] = [];
    let totalScore = 0;

    const tagsValue = parsed['tags'];
    const fieldsToCheck = [
      { field: 'title', value: (parsed['title'] as string) || '' },
      { field: 'excerpt', value: (parsed['excerpt'] as string) || '' },
      { field: 'content', value: (parsed['content'] as string) || '' },
      {
        field: 'tags',
        value: Array.isArray(tagsValue) ? tagsValue.join(' ') : (tagsValue as string) || '',
      },
    ];

    for (const { field, value } of fieldsToCheck) {
      const { score, matched } = calculateMatchScore(query, value, field);
      if (matched) {
        matchedFields.push(field);
        totalScore += score * (fieldScores[field] || 1);
      }
    }

    const normalizedScore = Math.min(100, Math.round(totalScore / matchedFields.length)) || 1;
    const parsedContent = parsed['content'] as string | undefined;
    const excerpt =
      (parsed['excerpt'] as string) ||
      (parsedContent ? parsedContent.replace(/<[^>]*>/g, '').substring(0, 150) + '...' : null);

    results.push({
      id: parsed['id'] as string,
      title: (parsed['title'] as string) || '',
      slug: (parsed['slug'] as string) || '',
      type: 'blog',
      excerpt,
      tags: (parsed['tags'] as string) || null,
      keywords: (parsed['seo_keywords'] as string) || null,
      matchScore: normalizedScore,
      matchedFields,
      createdAt: parsed['created_at'] ? new Date(parsed['created_at'] as string) : null,
      url: `/blog/${parsed['slug']}`,
    });
  }

  results.sort((a, b) => b.matchScore - a.matchScore);
  return results.slice(0, limit);
}

export function registerSearchRoutes(app: Express): void {
  const router = app;

  router.get('/api/search', async (req: Request, res: Response) => {
    const startTime = Date.now();

    try {
      const query = req.query.q as string;
      const type = (req.query.type as string) || 'all';
      const limit = Math.min(parseInt(req.query.limit as string) || 10, 100);
      const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

      if (!query || typeof query !== 'string' || query.trim().length === 0) {
        return res.status(400).json({
          error: "Query parameter 'q' is required",
          example: '/api/search?q=interest&type=calculations&limit=10&offset=0',
        });
      }

      if (type !== 'all' && type !== 'calculations' && type !== 'blog') {
        return res.status(400).json({
          error: "Invalid type parameter. Must be: 'all', 'calculations', or 'blog'",
        });
      }

      // Limit validation
      if (limit < 1 || limit > 100) {
        return res.status(400).json({
          error: 'Limit must be between 1 and 100',
        });
      }

      if (offset < 0) {
        return res.status(400).json({
          error: 'Offset must be 0 or greater',
        });
      }

      let calculations: SearchResult[] = [];
      let blog: SearchResult[] = [];

      const searchPromises: Promise<void>[] = [];

      // Fetch limit + 1 to check if there are more results
      const fetchLimit = limit + 1;

      if (type === 'all' || type === 'calculations') {
        searchPromises.push(
          searchCalculations(query, fetchLimit, offset).then((results) => {
            calculations = results;
          }),
        );
      }

      if (type === 'all' || type === 'blog') {
        searchPromises.push(
          searchBlogPosts(query, fetchLimit, offset).then((results) => {
            blog = results;
          }),
        );
      }

      await Promise.all(searchPromises);

      // Check if there are more results
      const calcHasMore = calculations.length > limit;
      const blogHasMore = blog.length > limit;
      const hasMore = calcHasMore || blogHasMore;

      // Trim to actual limit
      if (calculations.length > limit) {
        calculations = calculations.slice(0, limit);
      }
      if (blog.length > limit) {
        blog = blog.slice(0, limit);
      }

      const timing = Date.now() - startTime;
      const count = calculations.length + blog.length;

      const response: SearchResponse = {
        query: query.trim(),
        type: type as 'all' | 'calculations' | 'blog',
        limit,
        offset,
        total: calculations.length + blog.length, // Total on this page
        count,
        hasMore,
        results: { calculations, blog },
        timing,
      };

      return res.json(response);
    } catch (error) {
      logger.error('Search error:', error instanceof Error ? error.message : String(error));
      return res.status(500).json(errorResponse('SEARCH_FAILED', 'Search failed'));
    }
  });

  router.get('/api/search/suggestions', async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string;
      const limit = Math.min(parseInt(req.query.limit as string) || 5, 10);

      if (!query || query.trim().length < 2) {
        return res.json({ suggestions: [] });
      }

      const sb = getSupabase();
      // SECURITY: Sanitize user input to prevent PostgREST filter injection
      const safeQuery = sanitizeSearchTerm(query);
      if (!safeQuery) return res.json({ suggestions: [] });
      const searchPattern = `%${safeQuery}%`;

      const { data: calcRows } = await sb
        .from('calculations')
        .select('title, slug')
        .ilike('title', searchPattern)
        .limit(limit);

      const { data: blogRows } = await sb
        .from('blog_posts')
        .select('title, slug')
        .ilike('title', searchPattern)
        .eq('published', true)
        .limit(limit);

      const suggestions = [
        ...(calcRows || []).map((row: Record<string, unknown>) => ({
          type: 'calculation',
          title: row['title'],
          slug: row['slug'],
        })),
        ...(blogRows || []).map((row: Record<string, unknown>) => ({
          type: 'blog',
          title: row['title'],
          slug: row['slug'],
        })),
      ].slice(0, limit);

      return res.json({ suggestions });
    } catch (error) {
      logger.error('Search suggestions error:', { error });
      return res.status(500).json({ suggestions: [] });
    }
  });

  router.get('/api/search/popular', async (req: Request, res: Response) => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 6, 20);
      const sb = getSupabase();

      const { data: rows } = await sb
        .from('calculations')
        .select('*, categories(name)')
        .or('is_featured.eq.1,is_featured.is.null')
        .order('view_count', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit);

      const popularSearches = (rows || []).map((row: Record<string, unknown>) => {
        const categories = row['categories'] as Record<string, unknown> | undefined;
        return {
          term: row['title'],
          category: categories?.['name'] || 'Hesaplama',
          slug: row['slug'],
          type: 'calculation',
          icon: getCategoryIcon(categories?.['name'] as string | null),
        };
      });

      if (popularSearches.length < limit) {
        const { data: blogRows } = await sb
          .from('blog_posts')
          .select('*')
          .eq('published', true)
          .order('view_count', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(limit - popularSearches.length);

        const blogPopular = (blogRows || []).map((row: Record<string, unknown>) => ({
          term: row['title'],
          category: 'Blog',
          slug: row['slug'],
          type: 'blog',
          icon: '📚',
        }));

        popularSearches.push(...blogPopular);
      }

      res.json({ popular: popularSearches.slice(0, limit) });
    } catch (error) {
      logger.error('Popular searches error:', { error });
      res.json({
        popular: [
          {
            term: 'Kredi Hesaplama',
            category: 'Kredi',
            slug: 'kredi-hesaplama',
            type: 'calculation',
            icon: '💰',
          },
          {
            term: 'Faiz Oranı',
            category: 'Faiz',
            slug: 'faiz-orani',
            type: 'calculation',
            icon: '📈',
          },
          {
            term: 'Yatırım Getirisi',
            category: 'Yatırım',
            slug: 'yatirim-getirisi',
            type: 'calculation',
            icon: '📊',
          },
          {
            term: 'KDV Hesaplama',
            category: 'Vergi',
            slug: 'kdv-hesaplama',
            type: 'calculation',
            icon: '🧮',
          },
          {
            term: 'Maaş Hesaplama',
            category: 'Maaş',
            slug: 'maas-hesaplama',
            type: 'calculation',
            icon: '💵',
          },
          {
            term: 'Finansal Rehber',
            category: 'Blog',
            slug: 'finansal-rehber',
            type: 'blog',
            icon: '📚',
          },
        ],
      });
    }
  });
}

function getCategoryIcon(categoryName: string | null): string {
  const iconMap: Record<string, string> = {
    Kredi: '💰',
    Faiz: '📈',
    Yatırım: '📊',
    Vergi: '🧮',
    Maaş: '💵',
    Sigorta: '🛡️',
    Emeklilik: '🏖️',
    Konut: '🏠',
    Araç: '🚗',
    Sağlık: '🏥',
  };

  if (!categoryName) return '🧮';
  return iconMap[categoryName] || '📊';
}

export default registerSearchRoutes;
