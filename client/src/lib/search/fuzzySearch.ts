import {
  normalizeTurkish,
  getWordRoots,
  levenshteinDistance,
  tokenizeQuery,
} from './turkishNormalize';

interface SearchableItem {
  id: string;
  title: string;
  description?: string | null;
  category?: string | null;
  slug?: string;
  keywords?: string | null | undefined;
}

export interface SearchResult {
  item: SearchableItem;
  score: number;
  matchType: 'exact' | 'prefix' | 'root' | 'fuzzy' | 'partial' | 'none';
  matchedTerms: string[];
}

interface FuzzySearchOptions {
  threshold?: number;
  maxResults?: number;
  weights?: {
    title?: number;
    description?: number;
    category?: number;
    keywords?: number;
  };
}

export function fuzzySearch<T extends SearchableItem>(
  query: string,
  items: T[],
  options: FuzzySearchOptions = {},
): SearchResult[] {
  const {
    threshold = 0.15,
    maxResults = 8,
    weights = { title: 3, description: 1.5, category: 2.5, keywords: 1 },
  } = options;

  console.log('FuzzySearch: Starting search for:', query, 'items count:', items?.length);

  if (!query.trim() || !items || items.length === 0) {
    console.log('FuzzySearch: Empty query or no items');
    return [];
  }

  const normalizedQuery = normalizeTurkish(query);
  const queryTokens = tokenizeQuery(normalizedQuery);
  const queryRoots = getWordRoots(normalizedQuery);

  console.log('FuzzySearch: Normalized query:', normalizedQuery, 'tokens:', queryTokens);

  const scoredResults = items.map((item) => {
    let totalScore = 0;
    let matchType: SearchResult['matchType'] = 'none';
    const matchedTerms: string[] = [];

    // Title scoring (en yüksek ağırlık)
    const normalizedTitle = normalizeTurkish(item.title);
    const titleResult = calculateFieldScore(
      normalizedTitle,
      normalizedQuery,
      queryTokens,
      queryRoots,
      weights.title!,
    );
    totalScore += titleResult.score;
    matchedTerms.push(...titleResult.matchedTerms);
    if (titleResult.matchType !== 'none' && titleResult.score > totalScore - weights.title!) {
      matchType = titleResult.matchType;
    }

    // Description scoring
    if (item.description) {
      const normalizedDesc = normalizeTurkish(item.description);
      const descResult = calculateFieldScore(
        normalizedDesc,
        normalizedQuery,
        queryTokens,
        queryRoots,
        weights.description!,
      );
      totalScore += descResult.score;
      matchedTerms.push(...descResult.matchedTerms);
      if (descResult.score > weights.description! * 0.5 && matchType === 'none') {
        matchType = descResult.matchType;
      }
    }

    // Category scoring
    if (item.category) {
      const normalizedCat = normalizeTurkish(item.category);
      const catResult = calculateFieldScore(
        normalizedCat,
        normalizedQuery,
        queryTokens,
        queryRoots,
        weights.category!,
      );
      totalScore += catResult.score;
      matchedTerms.push(...catResult.matchedTerms);
      if (catResult.score > weights.category! * 0.5 && matchType === 'none') {
        matchType = catResult.matchType;
      }
    }

    // Keywords scoring - keywords virgülle ayrılmış string olarak geliyor
    if (item.keywords) {
      const keywordArray = item.keywords
        .split(',')
        .map((k) => k.trim())
        .filter((k) => k.length > 0);
      keywordArray.forEach((keyword) => {
        const normalizedKeyword = normalizeTurkish(keyword);
        const keywordResult = calculateFieldScore(
          normalizedKeyword,
          normalizedQuery,
          queryTokens,
          queryRoots,
          weights.keywords!,
        );
        totalScore += keywordResult.score;
        keywordResult.matchedTerms.forEach((term) => matchedTerms.push(term));
      });
    }

    // Normalize score (0-1 arası)
    const keywordCount = item.keywords
      ? item.keywords.split(',').filter((k) => k.trim().length > 0).length
      : 0;
    const maxPossibleScore =
      weights.title! +
      (item.description ? weights.description! : 0) +
      weights.category! +
      weights.keywords! * Math.max(1, keywordCount);
    const normalizedScore = maxPossibleScore > 0 ? totalScore / maxPossibleScore : 0;

    const finalMatchType: SearchResult['matchType'] =
      normalizedScore > 0.7
        ? 'exact'
        : normalizedScore > 0.5
          ? 'prefix'
          : normalizedScore > 0.3
            ? 'root'
            : normalizedScore > threshold
              ? 'fuzzy'
              : 'none';

    return {
      item,
      score: normalizedScore,
      matchType: finalMatchType,
      matchedTerms: matchedTerms,
    };
  });

  const filteredResults = scoredResults
    .filter((r) => r.score >= threshold)
    .sort((a, b) => {
      const typeOrder = { exact: 0, prefix: 1, root: 2, fuzzy: 3, partial: 4, none: 5 };
      const typeDiff = typeOrder[a.matchType] - typeOrder[b.matchType];
      if (typeDiff !== 0) return typeDiff;
      return b.score - a.score;
    })
    .slice(0, maxResults);

  console.log('FuzzySearch: Returning', filteredResults.length, 'results');
  return filteredResults;
}

function calculateFieldScore(
  fieldText: string,
  query: string,
  queryTokens: string[],
  queryRoots: string[],
  weight: number,
): { score: number; matchType: SearchResult['matchType']; matchedTerms: string[] } {
  let score = 0;
  let matchType: SearchResult['matchType'] = 'none';
  const matchedTerms: string[] = [];

  // Exact match (en yüksek puan)
  if (fieldText === query || fieldText.includes(query)) {
    score += weight * 1;
    matchType = 'exact';
    matchedTerms.push(query);
    return { score, matchType, matchedTerms };
  }

  // Prefix match
  if (fieldText.startsWith(query)) {
    score += weight * 0.85;
    matchType = 'prefix';
    matchedTerms.push(query);
  }

  // Token exact match
  queryTokens.forEach((token) => {
    if (fieldText.includes(token)) {
      score += weight * 0.5;
      if (!matchedTerms.includes(token)) {
        matchedTerms.push(token);
      }
      if (matchType === 'none') matchType = 'partial';
    }
  });

  // Root word match
  queryRoots.forEach((root) => {
    if (fieldText.includes(root) && root.length > 2) {
      score += weight * 0.4;
      if (!matchedTerms.includes(root)) {
        matchedTerms.push(root);
      }
      if (matchType === 'none') matchType = 'root';
    }
  });

  // Fuzzy match (yazım hatası toleransı)
  const words = fieldText.split(/\s+/);
  words.forEach((word) => {
    if (word.length < 3) return;

    queryRoots.forEach((root) => {
      if (root.length < 2) return;

      const distance = levenshteinDistance(word, root);
      const maxLength = Math.max(word.length, root.length);
      const similarity = 1 - distance / maxLength;

      if (similarity > 0.6 && similarity < 0.95) {
        const fuzzyScore = weight * 0.3 * similarity;
        score += fuzzyScore;
        if (matchType === 'none') matchType = 'fuzzy';
      }
    });
  });

  return { score, matchType, matchedTerms };
}

// Hızlı arama (threshold yüksek, sadece exact ve prefix)
export function quickSearch<T extends SearchableItem>(
  query: string,
  items: T[],
  maxResults: number = 5,
): SearchResult[] {
  return fuzzySearch(query, items, {
    threshold: 0.5,
    maxResults,
    weights: { title: 3, description: 1, category: 2, keywords: 0.5 },
  });
}

// Kategori bazlı arama
export function searchByCategory<T extends SearchableItem>(
  category: string,
  items: T[],
  maxResults: number = 10,
): T[] {
  const normalizedCategory = normalizeTurkish(category);
  return items
    .filter((item) => normalizeTurkish(item.category || '').includes(normalizedCategory))
    .slice(0, maxResults);
}

// Öneri getir (kısmi sorgu için)
export function getSuggestions<T extends SearchableItem>(
  query: string,
  items: T[],
  maxSuggestions: number = 5,
): string[] {
  if (!query.trim() || query.length < 2) return [];

  const normalizedQuery = normalizeTurkish(query);
  const suggestions = new Set<string>();

  items.forEach((item) => {
    // Başlık kelimelerinden öneriler
    item.title.split(/\s+/).forEach((word) => {
      if (normalizeTurkish(word).startsWith(normalizedQuery) && word.length > 2) {
        suggestions.add(word);
      }
    });

    // Kategori
    if (item.category && normalizeTurkish(item.category).startsWith(normalizedQuery)) {
      suggestions.add(item.category);
    }

    // Keywords - virgülle ayrılmış string
    if (item.keywords) {
      const keywordArray = item.keywords
        .split(',')
        .map((k) => k.trim())
        .filter((k) => k.length > 0);
      keywordArray.forEach((keyword) => {
        if (normalizeTurkish(keyword).startsWith(normalizedQuery)) {
          suggestions.add(keyword);
        }
      });
    }
  });

  return Array.from(suggestions).slice(0, maxSuggestions);
}
