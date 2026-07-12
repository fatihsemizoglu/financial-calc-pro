import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  ArrowRight,
  Clock,
  Sparkles,
  Calculator,
  FileText,
  TrendingUp,
  Zap,
  Loader2,
  Star,
} from 'lucide-react';
import { useVoiceSearch } from '@/hooks/useVoiceSearch';
import { VoiceWaveform, GradientVoiceButton } from './VoiceWaveform';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import type { Calculation, BlogPost } from '@shared/schema';
import { Link, useLocation } from 'wouter';

// Types
export interface HeroSearchResult {
  id: string;
  title: string;
  description?: string;
  category?: string;
  slug: string;
  type: 'calculation' | 'blog';
  image?: string;
  createdAt?: Date | string | null;
  author?: string | null;
  badge?: 'new' | 'popular' | 'editor_pick';
}

export interface HeroSearchProps {
  placeholder?: string;
  className?: string;
  onResultSelect?: (result: HeroSearchResult) => void;
  showVoiceSearch?: boolean;
  maxResults?: number;
  compact?: boolean;
  category?: SearchCategory; // Restrict search to specific category
}

export type SearchCategory = 'all' | 'calculations' | 'blog';

export const CATEGORY_LABELS: Record<SearchCategory, string> = {
  all: 'Tümü',
  calculations: 'Hesaplamalar',
  blog: 'Blog Yazıları',
};

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

export function HeroSearch({
  placeholder = 'Hesaplama veya blog yazısı ara...',
  className = '',
  onResultSelect,
  showVoiceSearch = true,
  maxResults = 10,
  compact = false,
  category,
}: HeroSearchProps) {
  const [, setIsDropdownOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<SearchCategory>(category || 'all');
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [, setLocation] = useLocation();

  // Debounced query for search
  const debouncedQuery = useDebounce(query, 120);

  // Fetch calculations and blogs
  const { data: calculations, isLoading: isCalculationsLoading } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations'],
    staleTime: 5 * 60 * 1000,
  });

  const { data: blogs, isLoading: isBlogsLoading } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog'],
    staleTime: 5 * 60 * 1000,
  });

  const isLoading = isCalculationsLoading || isBlogsLoading;

  // Popular searches state
  const [popularSearches, setPopularSearches] = useState<
    Array<{
      term: string;
      category: string;
      slug: string;
      type: 'calculation' | 'blog';
      icon: string;
    }>
  >([]);

  // Fetch popular searches from API
  useEffect(() => {
    const fetchPopular = async () => {
      try {
        const res = await fetch('/api/search/popular');
        if (res.ok) {
          const data = await res.json();
          if (data.popular && Array.isArray(data.popular)) {
            setPopularSearches(data.popular);
          }
        }
      } catch (error) {
        console.error('Failed to fetch popular searches:', error);
      }
    };
    fetchPopular();
  }, []);

  // Load search history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('heroSearchHistory');
    if (saved) {
      try {
        setSearchHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse search history:', e);
      }
    }
  }, []);

  // Save search history to localStorage
  const saveToHistory = useCallback((term: string) => {
    if (!term.trim()) return;
    setSearchHistory((prev) => {
      const newHistory = [term, ...prev.filter((h) => h !== term)].slice(0, 5);
      localStorage.setItem('heroSearchHistory', JSON.stringify(newHistory));
      return newHistory;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setSearchHistory([]);
    localStorage.removeItem('heroSearchHistory');
  }, []);

  // Voice search hook with Turkish language support
  const {
    isListening,
    startListening,
    stopListening,
    interimTranscript,
    isSupported: isVoiceSupported,
    error: voiceError,
  } = useVoiceSearch({
    language: 'tr-TR',
    onResult: (transcript, isFinal) => {
      if (transcript) {
        setQuery(transcript);
        if (isFinal) {
          saveToHistory(transcript);
        }
      }
    },
    onError: (error) => {
      console.error('Voice search error:', error);
    },
  });

  // Filter and search through data
  const searchResults = useMemo((): HeroSearchResult[] => {
    if (!debouncedQuery.trim() || (!calculations && !blogs)) return [];

    const searchTerm = debouncedQuery.toLowerCase().trim();
    const results: HeroSearchResult[] = [];

    // Search calculations (only if 'all' or 'calculations' category)
    if ((activeCategory === 'all' || activeCategory === 'calculations') && calculations) {
      calculations.forEach((calc) => {
        const titleMatch = calc.title.toLowerCase().includes(searchTerm);
        const descMatch = calc.description?.toLowerCase().includes(searchTerm);
        const catMatch = calc.category?.toLowerCase().includes(searchTerm);
        const keywordsMatch = calc.keywords?.toLowerCase().includes(searchTerm);

        if (titleMatch || descMatch || catMatch || keywordsMatch) {
          results.push({
            id: calc.id,
            title: calc.title,
            description: calc.description || '',
            category: calc.category || '',
            slug: calc.slug,
            type: 'calculation',
          });
        }
      });
    }

    // Search blogs (only if 'all' or 'blog' category)
    if ((activeCategory === 'all' || activeCategory === 'blog') && blogs) {
      blogs.forEach((blog) => {
        const titleMatch = blog.title.toLowerCase().includes(searchTerm);
        const excerptMatch = blog.excerpt?.toLowerCase().includes(searchTerm);
        const catMatch = blog.category?.toLowerCase().includes(searchTerm);
        const contentMatch = blog.content?.toLowerCase().includes(searchTerm);
        const tagsMatch = blog.tags?.toLowerCase().includes(searchTerm);

        if (titleMatch || excerptMatch || catMatch || contentMatch || tagsMatch) {
          results.push({
            id: blog.id,
            title: blog.title,
            description: blog.excerpt || '',
            category: blog.category || '',
            slug: blog.slug,
            type: 'blog',
            image: blog.featuredImage || '',
            createdAt: blog.createdAt,
            author: blog.author,
          });
        }
      });
    }

    // Sort by relevance (title matches first)
    return results
      .sort((a, b) => {
        const aTitleMatch = a.title.toLowerCase().includes(searchTerm);
        const bTitleMatch = b.title.toLowerCase().includes(searchTerm);
        if (aTitleMatch && !bTitleMatch) return -1;
        if (!aTitleMatch && bTitleMatch) return 1;
        return 0;
      })
      .slice(0, maxResults);
  }, [debouncedQuery, calculations, blogs, activeCategory, maxResults]);

  // Handle result selection
  const handleResultSelect = useCallback(
    (result: HeroSearchResult) => {
      saveToHistory(query);
      setIsDropdownOpen(false);
      setQuery('');

      if (onResultSelect) {
        onResultSelect(result);
      } else {
        const path =
          result.type === 'calculation' ? `/hesaplama/${result.slug}` : `/blog/${result.slug}`;
        setLocation(path);
      }
    },
    [query, onResultSelect, setLocation, saveToHistory],
  );

  // Handle popular search click
  const handlePopularSearchClick = useCallback(
    (term: string) => {
      setQuery(term);
      saveToHistory(term);
    },
    [saveToHistory],
  );

  // Handle history click
  const handleHistoryClick = useCallback((term: string) => {
    setQuery(term);
    inputRef.current?.focus();
  }, []);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const itemsCount = searchResults.length;
      const historyItemsCount = searchHistory.length;
      const popularItemsCount = popularSearches.length;

      // Calculate total items based on current view
      let totalItems = 0;
      if (query.length > 0 && searchResults.length > 0) {
        totalItems = itemsCount;
      } else if (query.length === 0 && searchHistory.length > 0) {
        totalItems = historyItemsCount;
      } else if (query.length === 0 && searchHistory.length === 0) {
        totalItems = popularItemsCount;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setFocusedIndex((prev) => {
            return prev < totalItems - 1 ? prev + 1 : prev;
          });
          break;
        case 'ArrowUp':
          e.preventDefault();
          setFocusedIndex((prev) => (prev > -1 ? prev - 1 : prev));
          break;
        case 'Enter':
          e.preventDefault();
          if (focusedIndex >= 0 && focusedIndex < itemsCount) {
            const result = searchResults[focusedIndex];
            if (result) handleResultSelect(result);
          } else if (focusedIndex >= itemsCount && focusedIndex < itemsCount + historyItemsCount) {
            const historyIndex = focusedIndex - itemsCount;
            const historyItem = searchHistory[historyIndex];
            if (historyItem) handleHistoryClick(historyItem);
          } else if (query.trim()) {
            saveToHistory(query);
          }
          break;
        case 'Escape':
          setIsDropdownOpen(false);
          setFocusedIndex(-1);
          inputRef.current?.blur();
          break;
      }
    },
    [
      searchResults,
      searchHistory,
      popularSearches,
      focusedIndex,
      query,
      handleResultSelect,
      handleHistoryClick,
      saveToHistory,
    ],
  );

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Display query (including interim voice transcript)
  const displayQuery = isListening && interimTranscript ? interimTranscript : query;

  // Show dropdown condition - only when there's a query
  const showDropdown = query.length > 0;

  // Animation variants
  const dropdownVariants = {
    hidden: { opacity: 0, y: -10, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.2, ease: 'easeOut' },
    },
    exit: {
      opacity: 0,
      y: -10,
      scale: 0.95,
      transition: { duration: 0.15, ease: 'easeIn' },
    },
  };

  const resultItemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      transition: { delay: i * 0.05, duration: 0.2 },
    }),
  };

  // Get badge icon and color
  const getBadgeConfig = (badge?: string) => {
    switch (badge) {
      case 'new':
        return { icon: Zap, color: 'bg-green-100 text-green-600', label: 'Yeni' };
      case 'popular':
        return { icon: TrendingUp, color: 'bg-orange-100 text-orange-600', label: 'Popüler' };
      case 'editor_pick':
        return { icon: Star, color: 'bg-purple-100 text-purple-600', label: 'Editörün Seçimi' };
      default:
        return null;
    }
  };

  return (
    <div className={`relative w-full max-w-4xl mx-auto ${className}`} ref={dropdownRef}>
      {/* Main Search Container */}
      <motion.div className="relative">
        {/* Search Input Wrapper */}
        <motion.div
          animate={query ? { scale: compact ? 1 : 1.005 } : { scale: 1 }}
          transition={{ duration: 0.2 }}
          className={`relative ${compact ? 'bg-white border border-gray-200' : 'bg-white'} rounded-2xl ${compact ? 'p-2' : 'p-3'} shadow-lg border border-gray-100`}
        >
          {/* Category Tabs */}
          {!compact && !category && (
            <div className="flex gap-1 mb-3 px-1 overflow-x-auto">
              {(['all', 'calculations', 'blog'] as SearchCategory[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-gray-800 text-white shadow'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          )}

          {/* Input Row */}
          <div className="relative flex items-center gap-2">
            {/* Search Icon */}
            <motion.div
              animate={{ scale: isListening ? [1, 1.2, 1] : 1 }}
              transition={{ duration: 1, repeat: Infinity }}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10"
            >
              <Search className={`${compact ? 'h-4 w-4' : 'h-5 w-5'} text-gray-400`} />
            </motion.div>

            {/* Input */}
            <Input
              ref={inputRef}
              type="text"
              placeholder={placeholder}
              value={displayQuery}
              onChange={(e) => {
                setQuery(e.target.value);
                setFocusedIndex(-1);
                setIsDropdownOpen(true);
              }}
              onFocus={() => setIsDropdownOpen(true)}
              onKeyDown={handleKeyDown}
              className={`pl-12 ${compact ? 'pr-24' : 'pr-36'} py-4 text-base bg-transparent border-0 focus:ring-0 placeholder:text-slate-400 rounded-xl shadow-none`}
              autoComplete="off"
            />

            {/* Right Side Actions */}
            <div className="absolute right-2 flex items-center gap-1">
              {/* Clear Button */}
              {query && (
                <motion.button
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              )}

              {/* Voice Search Button */}
              {showVoiceSearch && isVoiceSupported && (
                <GradientVoiceButton
                  isListening={isListening}
                  onClick={isListening ? stopListening : startListening}
                  size={compact ? 'sm' : 'md'}
                />
              )}

              {/* Search Button */}
              {!compact && (
                <Button
                  size="sm"
                  className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-xl font-medium text-sm shadow transition-all"
                  onClick={() => {
                    if (query.trim()) {
                      saveToHistory(query);
                      setIsDropdownOpen(true);
                    }
                  }}
                >
                  <Search className="h-4 w-4 mr-2" />
                  Ara
                </Button>
              )}
            </div>
          </div>

          {/* Voice Error Message */}
          {voiceError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-full left-0 right-0 mt-2 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-200"
            >
              {voiceError}
            </motion.div>
          )}

          {/* Voice Listening Indicator */}
          <AnimatePresence>
            {isListening && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 mx-1 p-4 bg-gray-800 rounded-xl"
              >
                <div className="flex items-center justify-center gap-4">
                  <VoiceWaveform isListening={true} />
                  <div className="text-center">
                    <span className="text-white font-medium block">Dinliyorum...</span>
                    <span className="text-white/70 text-sm">
                      {interimTranscript || 'Konuşmaya başlayın'}
                    </span>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={stopListening}
                    className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
                  >
                    <X className="h-5 w-5 text-white" />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Popular Calculations - Show when not searching */}
      {!query && calculations && calculations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-center gap-2 mt-4"
        >
          <span className="text-sm text-gray-400 flex items-center gap-1">
            <TrendingUp className="h-4 w-4" />
            En Çok Aranan:
          </span>
          {calculations
            .filter((c) => c.featured)
            .slice(0, 3)
            .map((calc) => (
              <Link
                key={calc.id}
                href={`/hesaplama/${calc.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-sm rounded-full transition-colors backdrop-blur-sm"
              >
                <Calculator className="h-3.5 w-3.5" />
                {calc.title}
              </Link>
            ))}
        </motion.div>
      )}

      {/* Dropdown Results - Using React Portal to escape stacking contexts */}
      {createPortal(
        <AnimatePresence>
          {showDropdown && (
            <>
              {/* Backdrop overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/30 z-[9998]"
                onClick={() => setIsDropdownOpen(false)}
              />

              {/* Dropdown */}
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="fixed z-[9999] left-1/2 -translate-x-1/2 w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl border border-violet-200/30 overflow-visible max-h-[600px] overflow-y-auto"
                style={{
                  zIndex: 9999,
                  position: 'fixed',
                  top: '20%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                }}
              >
                {/* Loading State */}
                {isLoading && (
                  <div className="p-8 text-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="inline-block"
                    >
                      <Loader2 className="h-8 w-8 text-violet-500" />
                    </motion.div>
                    <p className="text-slate-500 mt-3">Sonuçlar yükleniyor...</p>
                  </div>
                )}

                {/* Search Results */}
                {!isLoading && query.length > 0 && searchResults.length > 0 && (
                  <div className="p-3">
                    <div className="flex items-center gap-2 mb-3 px-2">
                      <Sparkles className="h-4 w-4 text-violet-500" />
                      <span className="text-xs font-semibold text-violet-600">
                        {searchResults.length} sonuç bulundu
                      </span>
                      {activeCategory !== 'all' && (
                        <span className="text-xs text-slate-400">
                          ({CATEGORY_LABELS[activeCategory]})
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      {(() => {
                        const calcResults = searchResults.filter((r) => r.type === 'calculation');
                        const blogResults = searchResults.filter((r) => r.type === 'blog');
                        let idx = 0;
                        const renderItem = (result: HeroSearchResult) => {
                          const currentIdx = idx++;
                          const badgeConfig = getBadgeConfig(result.badge);
                          return (
                            <motion.button
                              key={`${result.type}-${result.id}`}
                              custom={currentIdx}
                              variants={resultItemVariants}
                              initial="hidden"
                              animate="visible"
                              className={`w-full flex items-center gap-3 px-3 py-3.5 rounded-xl transition-all ${
                                focusedIndex === currentIdx
                                  ? 'bg-gradient-to-r from-violet-100 to-purple-100 shadow-sm'
                                  : 'hover:bg-violet-50'
                              }`}
                              onClick={() => handleResultSelect(result)}
                              onMouseEnter={() => setFocusedIndex(currentIdx)}
                            >
                              <div
                                className={`p-2.5 rounded-xl ${
                                  focusedIndex === currentIdx
                                    ? 'bg-violet-500 text-white'
                                    : result.type === 'calculation'
                                      ? 'bg-violet-100 text-violet-600'
                                      : 'bg-blue-100 text-blue-600'
                                }`}
                              >
                                {result.type === 'calculation' ? (
                                  <Calculator className="h-5 w-5" />
                                ) : (
                                  <FileText className="h-5 w-5" />
                                )}
                              </div>
                              <div className="flex-1 text-left min-w-0">
                                <div className="flex items-center gap-2">
                                  <p
                                    className={`font-medium truncate ${
                                      focusedIndex === currentIdx
                                        ? 'text-violet-700'
                                        : 'text-slate-700'
                                    }`}
                                  >
                                    {result.title}
                                  </p>
                                  {badgeConfig && (
                                    <span
                                      className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${badgeConfig.color}`}
                                    >
                                      <badgeConfig.icon className="h-3 w-3" />
                                      {badgeConfig.label}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-xs text-slate-500">{result.category}</span>
                                </div>
                              </div>
                              {focusedIndex === currentIdx && (
                                <motion.div
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                >
                                  <ArrowRight className="h-5 w-5 text-violet-500" />
                                </motion.div>
                              )}
                            </motion.button>
                          );
                        };
                        return (
                          <>
                            {calcResults.length > 0 && (
                              <div>
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">
                                  Hesaplamalar
                                </p>
                                <div className="space-y-1">{calcResults.map(renderItem)}</div>
                              </div>
                            )}
                            {blogResults.length > 0 && (
                              <div
                                className={
                                  calcResults.length > 0
                                    ? 'mt-3 pt-3 border-t border-slate-100'
                                    : ''
                                }
                              >
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">
                                  Blog
                                </p>
                                <div className="space-y-1">{blogResults.map(renderItem)}</div>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* No Results State */}
                {!isLoading && query.length > 0 && searchResults.length === 0 && (
                  <div className="p-8 text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                      className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center"
                    >
                      <Search className="h-8 w-8 text-slate-400" />
                    </motion.div>
                    <p className="font-medium text-slate-700">Sonuç bulunamadı</p>
                    <p className="text-sm text-slate-500 mt-1">Farklı anahtar kelimeler deneyin</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setQuery('');
                        inputRef.current?.focus();
                      }}
                    >
                      Temizle
                    </Button>
                  </div>
                )}

                {/* Search History */}
                {!isLoading && query.length === 0 && searchHistory.length > 0 && (
                  <div className="p-3 border-b border-violet-200/30">
                    <div className="flex items-center justify-between mb-2 px-2">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-slate-400" />
                        <span className="text-xs font-semibold text-slate-500">Son Aramalar</span>
                      </div>
                      <button
                        onClick={clearHistory}
                        className="text-xs text-slate-400 hover:text-red-500 transition-colors"
                      >
                        Temizle
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {searchHistory.map((item, idx) => (
                        <motion.button
                          key={item}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                            focusedIndex === idx
                              ? 'bg-violet-100 border-violet-300 text-violet-700'
                              : 'bg-slate-50 border-slate-200 hover:bg-violet-50 hover:border-violet-200'
                          }`}
                          onClick={() => handleHistoryClick(item)}
                          onMouseEnter={() => setFocusedIndex(idx)}
                        >
                          {item}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Popular Searches */}
                {!isLoading && query.length === 0 && (
                  <div className="p-3">
                    <div className="flex items-center gap-2 mb-3 px-2">
                      <TrendingUp className="h-4 w-4 text-violet-500" />
                      <span className="text-xs font-semibold text-violet-600">
                        Popüler Aramalar
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {popularSearches.map((search, idx) => (
                        <motion.button
                          key={search.term}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex items-center gap-2 px-3 py-2.5 text-sm rounded-xl border border-slate-200 hover:bg-violet-50 hover:border-violet-200 transition-all text-left"
                          onClick={() => handlePopularSearchClick(search.term)}
                        >
                          <span className="text-lg">{search.icon}</span>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-700 truncate">{search.term}</p>
                            <p className="text-xs text-slate-400">{search.category}</p>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Keyboard Hints */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-t border-violet-200/30">
                  <div className="flex gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-slate-200 rounded text-[10px] font-mono">
                        ↑↓
                      </kbd>
                      <span className="hidden sm:inline">Navigasyon</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-slate-200 rounded text-[10px] font-mono">
                        ↵
                      </kbd>
                      <span>Seç</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-slate-200 rounded text-[10px] font-mono">
                        esc
                      </kbd>
                      <span>Kapat</span>
                    </span>
                  </div>
                  {query && searchResults.length > 0 && (
                    <button
                      onClick={() => {
                        saveToHistory(query);
                        // Navigate to full search page
                        setLocation(`/arama?q=${encodeURIComponent(query)}`);
                      }}
                      className="text-xs text-violet-600 hover:text-violet-700 font-medium flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      Tüm sonuçları gör <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}

export default HeroSearch;
