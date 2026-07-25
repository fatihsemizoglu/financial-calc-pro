import { useState, useCallback, useMemo, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import {
  fuzzySearch,
  getSuggestions,
  didYouMean,
  type SearchResult as FuzzySearchResult,
} from '@/lib/search/fuzzySearch';
import logger from '@/lib/logger';
import type { Calculation, BlogPost, Category } from '@shared/schema';

interface UseEnhancedSearchOptions {
  maxResults?: number;
  debounceMs?: number;
  enableFuzzy?: boolean;
  enableHistory?: boolean;
  enableSuggestions?: boolean;
}

interface SearchHistoryItem {
  query: string;
  timestamp: number;
  count: number;
  resultCount?: number;
}

export interface SearchResult {
  item: Calculation;
  score: number;
  matchType: 'exact' | 'prefix' | 'root' | 'fuzzy' | 'partial' | 'none';
  matchedTerms: string[];
}

export interface BlogSearchResult {
  item: BlogPost;
  score: number;
  matchType: 'exact' | 'prefix' | 'root' | 'fuzzy' | 'partial' | 'none';
  matchedTerms: string[];
}

export function useEnhancedSearch(options: UseEnhancedSearchOptions = {}) {
  const {
    maxResults = 8,
    debounceMs = 150,
    enableFuzzy = true,
    enableHistory = true,
    enableSuggestions = true,
  } = options;

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [, setLocation] = useLocation();

  const { data: calculations } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations'],
    staleTime: 5 * 60 * 1000,
  });

  const { data: blogPosts } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog'],
    staleTime: 5 * 60 * 1000,
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 10 * 60 * 1000,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [query, debounceMs]);

  useEffect(() => {
    if (enableHistory) {
      const saved = localStorage.getItem('searchHistory');
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as SearchHistoryItem[];
          // Backward-compat: ensure count exists for older entries.
          const migrated = parsed.map((h) => ({
            ...h,
            count: h.count ?? 1,
          }));
          setHistory(migrated);
        } catch (e) {
          logger.error('Failed to parse search history:', e);
        }
      }
    }
  }, [enableHistory]);

  const calcResults = useMemo((): SearchResult[] => {
    if (!debouncedQuery.trim() || !calculations || calculations.length === 0) {
      return [];
    }

    if (enableFuzzy) {
      const searchResults = fuzzySearch(debouncedQuery, calculations, {
        maxResults,
        threshold: 0.2,
      });
      return searchResults.map((r: FuzzySearchResult) => ({
        item: r.item as Calculation,
        score: r.score,
        matchType: r.matchType,
        matchedTerms: r.matchedTerms || [],
      }));
    }

    const filteredResults = calculations
      .filter((calc) => {
        const queryLower = debouncedQuery.toLowerCase();
        const titleMatch = calc.title.toLowerCase().includes(queryLower);
        const descMatch = calc.description?.toLowerCase().includes(queryLower);
        const catMatch = calc.category?.toLowerCase().includes(queryLower);
        return titleMatch || descMatch || catMatch;
      })
      .slice(0, maxResults)
      .map((item) => ({
        item,
        score: 1,
        matchType: 'exact' as const,
        matchedTerms: [] as string[],
      }));

    return filteredResults;
  }, [debouncedQuery, calculations, maxResults, enableFuzzy]);

  const blogResults = useMemo((): BlogSearchResult[] => {
    if (!debouncedQuery.trim() || !blogPosts || blogPosts.length === 0) {
      return [];
    }

    if (enableFuzzy) {
      const searchResults = fuzzySearch(debouncedQuery, blogPosts, {
        maxResults,
        threshold: 0.2,
      });
      return searchResults.map((r: FuzzySearchResult) => ({
        item: r.item as BlogPost,
        score: r.score,
        matchType: r.matchType,
        matchedTerms: r.matchedTerms || [],
      }));
    }

    const filteredResults = blogPosts
      .filter((post) => {
        const queryLower = debouncedQuery.toLowerCase();
        const titleMatch = post.title.toLowerCase().includes(queryLower);
        const excerptMatch = post.excerpt?.toLowerCase().includes(queryLower);
        const catMatch = post.category?.toLowerCase().includes(queryLower);
        return titleMatch || excerptMatch || catMatch;
      })
      .slice(0, maxResults)
      .map((item) => ({
        item,
        score: 1,
        matchType: 'exact' as const,
        matchedTerms: [] as string[],
      }));

    return filteredResults;
  }, [debouncedQuery, blogPosts, maxResults, enableFuzzy]);

  const suggestions = useMemo((): string[] => {
    if (
      !enableSuggestions ||
      !debouncedQuery.trim() ||
      debouncedQuery.length < 2 ||
      !calculations
    ) {
      return [];
    }
    return getSuggestions(debouncedQuery, calculations, 5);
  }, [debouncedQuery, calculations, enableSuggestions]);

  const hasAnyResults = calcResults.length > 0 || blogResults.length > 0;

  // "Bunu mu demek istediniz?" — only computed when there are no results.
  const didYouMeanSuggestions = useMemo((): string[] => {
    if (!debouncedQuery.trim() || debouncedQuery.length < 3 || hasAnyResults) {
      return [];
    }
    const items: Array<{
      id: string;
      title: string;
      description?: string | null;
      category?: string | null;
      keywords?: string | null;
    }> = [];
    if (calculations) items.push(...calculations);
    if (blogPosts) items.push(...blogPosts);
    return didYouMean(debouncedQuery, items, 3);
  }, [debouncedQuery, calculations, blogPosts, hasAnyResults]);

  const saveToHistory = useCallback(
    (searchQuery: string, resultCount: number = 0) => {
      if (!enableHistory || !searchQuery.trim()) return;

      const now = Date.now();
      const existing = history.find((h) => h.query === searchQuery);
      const updated: SearchHistoryItem[] = [
        {
          query: searchQuery,
          timestamp: now,
          count: (existing?.count || 0) + 1,
          resultCount,
        },
        ...history.filter((h) => h.query !== searchQuery),
      ];

      // Rank by recency-weighted frequency: frequent recent searches float
      // to the top. Score = count * 0.7 + recencyDecay * 0.3, where recency
      // decays exponentially after 7 days.
      const WEEK = 7 * 24 * 60 * 60 * 1000;
      const ranked = updated
        .map((h) => ({
          ...h,
          _score: h.count * 0.7 + Math.exp(-(now - h.timestamp) / WEEK) * 0.3,
        }))
        .sort((a, b) => b._score - a._score)
        .slice(0, 10)
        .map(({ _score, ...rest }) => rest);

      setHistory(ranked);
      localStorage.setItem('searchHistory', JSON.stringify(ranked));
    },
    [history, enableHistory],
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem('searchHistory');
  }, []);

  const executeSearch = useCallback(
    (searchQuery?: string) => {
      const q = searchQuery || query;
      if (!q.trim()) return;
      saveToHistory(q, calcResults.length);
      setLocation(`/arama?q=${encodeURIComponent(q)}`);
    },
    [query, calcResults.length, saveToHistory, setLocation],
  );

  const navigateToCalc = useCallback(
    (result: SearchResult) => {
      saveToHistory(query, 1);
      setLocation(`/hesaplama/${result.item.slug}`);
    },
    [query, saveToHistory, setLocation],
  );

  const navigateToBlog = useCallback(
    (result: BlogSearchResult) => {
      saveToHistory(query, 1);
      setLocation(`/blog/${result.item.slug}`);
    },
    [query, saveToHistory, setLocation],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const totalItems =
        calcResults.length + blogResults.length + (enableHistory ? history.length : 0) + 1;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setFocusedIndex((prev) => (prev + 1) % totalItems);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setFocusedIndex((prev) => (prev - 1 + totalItems) % totalItems);
          break;
        case 'Enter':
          e.preventDefault();
          if (focusedIndex === 0) {
            executeSearch();
          } else if (focusedIndex <= calcResults.length) {
            const result = calcResults[focusedIndex - 1];
            if (result) navigateToCalc(result);
          } else if (focusedIndex <= calcResults.length + blogResults.length) {
            const blogIndex = focusedIndex - calcResults.length - 1;
            const result = blogResults[blogIndex];
            if (result) navigateToBlog(result);
          } else if (enableHistory) {
            const historyIndex = focusedIndex - calcResults.length - blogResults.length - 1;
            if (historyIndex < history.length) {
              const histItem = history[historyIndex];
              if (histItem) {
                setQuery(histItem.query);
                saveToHistory(histItem.query, histItem.resultCount || 0);
              }
            }
          }
          break;
        case 'Escape':
          setFocusedIndex(-1);
          setIsSearchOpen(false);
          break;
      }
    },
    [
      calcResults,
      blogResults,
      history,
      focusedIndex,
      enableHistory,
      executeSearch,
      navigateToCalc,
      navigateToBlog,
      saveToHistory,
    ],
  );

  const openSearch = useCallback(() => {
    setIsSearchOpen(true);
    setFocusedIndex(0);
  }, []);

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    setFocusedIndex(-1);
  }, []);

  return {
    query,
    setQuery,
    calcResults,
    blogResults,
    suggestions,
    didYouMeanSuggestions,
    history,
    focusedIndex,
    setFocusedIndex,
    isSearchOpen,
    openSearch,
    closeSearch,
    saveToHistory,
    clearHistory,
    executeSearch,
    navigateToCalc,
    navigateToBlog,
    handleKeyDown,
    hasResults: hasAnyResults,
    hasSuggestions: suggestions.length > 0,
    isEmpty: !query && (!enableHistory || history.length === 0),
    categories,
  };
}
