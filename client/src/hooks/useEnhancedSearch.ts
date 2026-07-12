import { useState, useCallback, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  fuzzySearch,
  getSuggestions,
  type SearchResult as FuzzySearchResult,
} from '@/lib/search/fuzzySearch';
import logger from '@/lib/logger';
import type { Calculation, Category } from '@shared/schema';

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
  resultCount?: number;
}

interface SearchResult {
  item: Calculation;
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

  const { data: calculations } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations'],
    staleTime: 5 * 60 * 1000, // 5 dakika boyunca fresh tut
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 10 * 60 * 1000, // 10 dakika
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
          setHistory(JSON.parse(saved));
        } catch (e) {
          logger.error('Failed to parse search history:', e);
        }
      }
    }
  }, [enableHistory]);

  const results = useMemo((): SearchResult[] => {
    if (!debouncedQuery.trim() || !calculations || calculations.length === 0) {
      return [];
    }

    // Search debug logging removed in production
    // console.log('Search: Searching for:', debouncedQuery, 'in', calculations.length, 'calculations');

    if (enableFuzzy) {
      const searchResults = fuzzySearch(debouncedQuery, calculations, {
        maxResults,
        threshold: 0.1,
      });
      console.log('Search: Fuzzy results:', searchResults.length);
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

    console.log('Search: Filtered results:', filteredResults.length);
    return filteredResults;
  }, [debouncedQuery, calculations, maxResults, enableFuzzy]);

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

  const saveToHistory = useCallback(
    (searchQuery: string, resultCount: number = 0) => {
      if (!enableHistory || !searchQuery.trim()) return;

      const updated = [
        { query: searchQuery, timestamp: Date.now(), resultCount },
        ...history.filter((h) => h.query !== searchQuery),
      ].slice(0, 10);

      setHistory(updated);
      localStorage.setItem('searchHistory', JSON.stringify(updated));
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
      saveToHistory(q, results.length);
      window.location.href = `/arama?q=${encodeURIComponent(q)}`;
    },
    [query, results.length, saveToHistory],
  );

  const navigateToResult = useCallback(
    (result: SearchResult) => {
      saveToHistory(query, 1);
      window.location.href = `/hesaplama/${result.item.slug}`;
    },
    [query, saveToHistory],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const totalItems =
        results.length + suggestions.length + (enableHistory ? history.length : 0) + 1;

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
          } else if (focusedIndex <= results.length) {
            const result = results[focusedIndex - 1];
            if (result) navigateToResult(result);
          } else if (focusedIndex <= results.length + suggestions.length) {
            const suggestionIndex = focusedIndex - results.length - 1;
            const suggestion = suggestions[suggestionIndex];
            if (suggestion) {
              executeSearch(suggestion);
            }
          } else if (enableHistory) {
            const historyIndex = focusedIndex - results.length - suggestions.length - 1;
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
      results,
      suggestions,
      history,
      focusedIndex,
      enableHistory,
      executeSearch,
      navigateToResult,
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
    results,
    suggestions,
    history,
    focusedIndex,
    setFocusedIndex,
    isSearchOpen,
    openSearch,
    closeSearch,
    saveToHistory,
    clearHistory,
    executeSearch,
    navigateToResult,
    handleKeyDown,
    hasResults: results.length > 0,
    hasSuggestions: suggestions.length > 0,
    isEmpty: !query && (!enableHistory || history.length === 0),
    categories,
  };
}
