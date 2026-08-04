import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Mic,
  X,
  ArrowRight,
  Clock,
  Calculator,
  FileText,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { useVoiceSearch } from '@/hooks/useVoiceSearch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import type { Calculation, BlogPost } from '@shared/schema';
import { Link, useLocation } from 'wouter';
import { fuzzySearch } from '@/lib/search/fuzzySearch';

interface SearchResult {
  id: string;
  title: string;
  description?: string;
  category?: string;
  slug: string;
  type: 'calculation' | 'blog';
  image?: string;
  createdAt?: Date | string | null;
  author?: string | null;
}

interface SearchableItem {
  id: string;
  title: string;
  description?: string | null;
  category?: string | null;
  slug?: string;
  keywords?: string | null | undefined;
}

interface AdvancedSearchProps {
  placeholder?: string;
  className?: string;
  onResultSelect?: (result: SearchResult) => void;
  showVoiceSearch?: boolean;
  maxResults?: number;
  hidePopularCalculations?: boolean;
}

export function AdvancedSearch({
  placeholder = 'Hesaplama veya blog yazısı ara...',
  className = '',
  onResultSelect,
  showVoiceSearch = true,
  maxResults = 8,
  hidePopularCalculations = false,
}: AdvancedSearchProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const [, setLocation] = useLocation();

  // Fetch calculations and blogs
  const { data: calculations, isLoading: isCalculationsLoading } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations?summary=true&limit=100'],
    staleTime: 5 * 60 * 1000,
  });

  const { data: blogs, isLoading: isBlogsLoading } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog'],
    staleTime: 5 * 60 * 1000,
  });

  // Debounce query input (120ms)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedQuery(query);
    }, 120);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  // Load search history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('advancedSearchHistory');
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
      localStorage.setItem('advancedSearchHistory', JSON.stringify(newHistory));
      return newHistory;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setSearchHistory([]);
    localStorage.removeItem('advancedSearchHistory');
  }, []);

  // Voice search hook
  const {
    isListening,
    startListening,
    stopListening,
    interimTranscript,
    isSupported: isVoiceSupported,
    error: voiceError,
  } = useVoiceSearch({
    onResult: (transcript, isFinal) => {
      if (transcript) {
        setQuery(transcript);
        setIsDropdownOpen(true);
        setFocusedIndex(-1);
        if (isFinal) {
          saveToHistory(transcript);
        }
      }
    },
    onError: (error) => {
      console.error('Voice search error:', error);
      setIsDropdownOpen(true);
    },
    onStart: () => {
      setIsDropdownOpen(true);
      setFocusedIndex(-1);
      inputRef.current?.focus({ preventScroll: true });
    },
  });

  // Fuzzy search through data with Turkish support
  const searchResults = useMemo((): SearchResult[] => {
    if (!debouncedQuery.trim() || (!calculations && !blogs)) return [];

    const items: (SearchableItem & {
      _type: 'calculation' | 'blog';
      _image?: string;
      _createdAt?: Date | string | null;
      _author?: string | null;
    })[] = [];

    if (calculations) {
      calculations.forEach((calc) => {
        items.push({
          id: calc.id,
          title: calc.title,
          description: calc.description,
          category: calc.category,
          slug: calc.slug,
          keywords: calc.keywords,
          _type: 'calculation',
        });
      });
    }

    if (blogs) {
      blogs.forEach((blog) => {
        items.push({
          id: blog.id,
          title: blog.title,
          description: blog.excerpt,
          category: blog.category,
          slug: blog.slug,
          keywords: undefined,
          _type: 'blog',
          _image: blog.featuredImage || '',
          _createdAt: blog.createdAt,
          _author: blog.author,
        });
      });
    }

    const results = fuzzySearch(debouncedQuery, items, { maxResults });

    return results.map((r) => {
      const item = r.item as SearchableItem & {
        _type: 'calculation' | 'blog';
        _image?: string;
        _createdAt?: Date | string | null;
        _author?: string | null;
      };
      return {
        id: item.id,
        title: item.title,
        description: item.description || '',
        category: item.category || '',
        slug: item.slug || '',
        type: item._type,
        image: item._image,
        createdAt: item._createdAt,
        author: item._author,
      };
    });
  }, [debouncedQuery, calculations, blogs, maxResults]);

  // Split results by type for categorized display
  const calculationResults = useMemo(() => {
    return searchResults.filter((r) => r.type === 'calculation');
  }, [searchResults]);

  const blogResults = useMemo(() => {
    return searchResults.filter((r) => r.type === 'blog');
  }, [searchResults]);

  // Handle result selection
  const handleResultSelect = useCallback(
    (result: SearchResult) => {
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

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setFocusedIndex((prev) => {
            const maxIndex = itemsCount + historyItemsCount - 1;
            return prev < maxIndex ? prev + 1 : prev;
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
            // Execute search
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
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
        setFocusedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Display query (including interim voice transcript)
  const displayQuery = isListening && interimTranscript ? interimTranscript : query;

  // Show dropdown condition
  const showDropdown =
    isDropdownOpen && (query.length > 0 || searchHistory.length > 0 || isListening || !!voiceError);

  // Calculate dropdown position when open (for portal)
  const updateDropdownPosition = useCallback(() => {
    if (!searchContainerRef.current) return;
    const rect = searchContainerRef.current.getBoundingClientRect();
    const viewportPadding = 16;
    const top = rect.bottom + 8;
    const availableHeight = Math.max(220, window.innerHeight - top - viewportPadding);

    setDropdownStyle({
      position: 'fixed',
      top,
      left: rect.left,
      width: rect.width,
      maxHeight: Math.min(520, availableHeight),
      zIndex: 10000,
    });
  }, []);

  useEffect(() => {
    if (showDropdown) {
      updateDropdownPosition();
      window.addEventListener('scroll', updateDropdownPosition, true);
      window.addEventListener('resize', updateDropdownPosition);
    }
    return () => {
      window.removeEventListener('scroll', updateDropdownPosition, true);
      window.removeEventListener('resize', updateDropdownPosition);
    };
  }, [showDropdown, updateDropdownPosition]);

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

  const isLoading = isCalculationsLoading || isBlogsLoading;

  return (
    <div className={`relative w-full max-w-3xl mx-auto ${className}`} ref={dropdownRef}>
      {/* Search Input Container */}
      <motion.div
        ref={searchContainerRef}
        className="relative"
        animate={query ? { scale: 1.02 } : { scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        {/* Input Wrapper - Clean White Design */}
        <div className="relative bg-white rounded-2xl shadow-lg border border-gray-200 p-2.5">
          <div className="relative flex items-center gap-2">
            {/* Search Icon */}
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />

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
              className="pl-12 pr-32 py-4 text-base bg-transparent border-0 focus:ring-0 placeholder:text-slate-400 rounded-xl"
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
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={isListening ? stopListening : startListening}
                  className={`p-2.5 rounded-xl transition-all duration-300 ${
                    isListening
                      ? 'bg-red-500 text-white shadow-lg animate-pulse'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title={isListening ? 'Dinlemeyi durdur' : 'Sesli arama'}
                >
                  <Mic className={`h-4 w-4 ${isListening ? 'animate-pulse' : ''}`} />
                </motion.button>
              )}

              {/* Search Button */}
              <Button
                size="sm"
                className="hidden sm:flex bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-xl font-medium text-sm shadow transition-all"
                onClick={() => {
                  if (query.trim()) {
                    saveToHistory(query);
                    setIsDropdownOpen(true);
                  }
                }}
              >
                Ara
              </Button>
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
        </div>
      </motion.div>

      {/* Popular Calculations - Show when not searching */}
      {!hidePopularCalculations && !query && calculations && calculations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-center gap-2 mt-4"
        >
          <span className="text-sm text-gray-500 flex items-center gap-1">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-full transition-colors"
              >
                <Calculator className="h-3.5 w-3.5" />
                {calc.title}
              </Link>
            ))}
        </motion.div>
      )}

      {/* Dropdown Results - Portal to escape stacking contexts */}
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
                style={dropdownStyle}
                className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-y-auto overscroll-contain"
              >
                {/* Voice Listening State */}
                {isListening && !query && (
                  <div className="p-6 text-center border-b border-slate-100">
                    <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-red-50 text-red-500 flex items-center justify-center animate-pulse">
                      <Mic className="h-6 w-6" />
                    </div>
                    <p className="font-medium text-slate-700">Dinliyorum...</p>
                    <p className="text-sm mt-1 text-slate-500">
                      Aramak istediğiniz hesaplamayı söyleyin
                    </p>
                  </div>
                )}

                {/* Voice Error State */}
                {!isListening && voiceError && !query && (
                  <div className="p-5 text-center border-b border-slate-100 bg-red-50/60">
                    <p className="font-medium text-red-600">Sesli arama başlatılamadı</p>
                    <p className="text-sm mt-1 text-red-500">{voiceError}</p>
                  </div>
                )}

                {/* Loading State */}
                {isLoading && (
                  <div className="p-8 text-center">
                    <Loader2 className="h-8 w-8 mx-auto mb-3 text-violet-500 animate-spin" />
                    <p className="text-slate-500">Yükleniyor...</p>
                  </div>
                )}

                {/* Search Results */}
                {!isLoading && query.length > 0 && searchResults.length > 0 && (
                  <div className="p-3">
                    {/* Calculations section */}
                    {calculationResults.length > 0 && (
                      <div className="mb-2">
                        <div className="flex items-center gap-2 mb-1.5 px-2">
                          <Calculator className="h-4 w-4 text-blue-500" />
                          <span className="text-xs font-semibold text-blue-600">
                            Hesaplamalar ({calculationResults.length})
                          </span>
                        </div>
                        <div className="space-y-1">
                          {calculationResults.map((result, idx) => {
                            const globalIdx = searchResults.indexOf(result);
                            return (
                              <motion.button
                                key={`${result.type}-${result.id}`}
                                custom={idx}
                                variants={resultItemVariants}
                                initial="hidden"
                                animate="visible"
                                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
                                  focusedIndex === globalIdx
                                    ? 'bg-blue-100 shadow-sm'
                                    : 'hover:bg-blue-50'
                                }`}
                                onClick={() => handleResultSelect(result)}
                                onMouseEnter={() => setFocusedIndex(globalIdx)}
                              >
                                <div
                                  className={`p-2 rounded-lg ${
                                    focusedIndex === globalIdx
                                      ? 'bg-blue-500 text-white'
                                      : 'bg-blue-100 text-blue-600'
                                  }`}
                                >
                                  <Calculator className="h-4 w-4" />
                                </div>
                                <div className="flex-1 text-left min-w-0">
                                  <p
                                    className={`font-medium text-sm truncate ${
                                      focusedIndex === globalIdx
                                        ? 'text-blue-700'
                                        : 'text-slate-700'
                                    }`}
                                  >
                                    {result.title}
                                  </p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-xs text-slate-500">
                                      {result.category}
                                    </span>
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">
                                      Hesaplama
                                    </span>
                                  </div>
                                </div>
                                {focusedIndex === globalIdx && (
                                  <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                  >
                                    <ArrowRight className="h-4 w-4 text-blue-500" />
                                  </motion.div>
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Blog section */}
                    {blogResults.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-1.5 px-2">
                          <FileText className="h-4 w-4 text-cyan-500" />
                          <span className="text-xs font-semibold text-cyan-600">
                            Blog ({blogResults.length})
                          </span>
                        </div>
                        <div className="space-y-1">
                          {blogResults.map((result, idx) => {
                            const globalIdx = searchResults.indexOf(result);
                            return (
                              <motion.button
                                key={`${result.type}-${result.id}`}
                                custom={idx}
                                variants={resultItemVariants}
                                initial="hidden"
                                animate="visible"
                                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
                                  focusedIndex === globalIdx
                                    ? 'bg-cyan-100 shadow-sm'
                                    : 'hover:bg-cyan-50'
                                }`}
                                onClick={() => handleResultSelect(result)}
                                onMouseEnter={() => setFocusedIndex(globalIdx)}
                              >
                                <div
                                  className={`p-2 rounded-lg ${
                                    focusedIndex === globalIdx
                                      ? 'bg-cyan-500 text-white'
                                      : 'bg-cyan-100 text-cyan-600'
                                  }`}
                                >
                                  <FileText className="h-4 w-4" />
                                </div>
                                <div className="flex-1 text-left min-w-0">
                                  <p
                                    className={`font-medium text-sm truncate ${
                                      focusedIndex === globalIdx
                                        ? 'text-cyan-700'
                                        : 'text-slate-700'
                                    }`}
                                  >
                                    {result.title}
                                  </p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-xs text-slate-500">
                                      {result.category}
                                    </span>
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-600">
                                      Blog
                                    </span>
                                  </div>
                                </div>
                                {focusedIndex === globalIdx && (
                                  <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                  >
                                    <ArrowRight className="h-4 w-4 text-cyan-500" />
                                  </motion.div>
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* No Results */}
                {!isLoading && query.length > 0 && searchResults.length === 0 && (
                  <div className="p-8 text-center">
                    <div className="w-16 h-16 mx-auto mb-3 bg-slate-100 rounded-full flex items-center justify-center">
                      <Search className="h-8 w-8 text-slate-400" />
                    </div>
                    <p className="font-medium text-slate-700">Sonuç bulunamadı</p>
                    <p className="text-sm mt-1 text-slate-500">Farklı anahtar kelimeler deneyin</p>
                  </div>
                )}

                {/* Search History */}
                {!isLoading && !query && searchHistory.length > 0 && (
                  <div className="p-3 border-b border-slate-100">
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
                          className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                            focusedIndex === searchResults.length + idx
                              ? 'bg-blue-100 border-blue-300 text-blue-700'
                              : 'bg-slate-50 border-slate-200 hover:bg-blue-50 hover:border-blue-200'
                          }`}
                          onClick={() => handleHistoryClick(item)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {item}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Keyboard Shortcuts Hint */}
                <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-xs text-slate-400 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-white rounded border border-slate-200 font-sans">
                        ↑
                      </kbd>
                      <kbd className="px-1.5 py-0.5 bg-white rounded border border-slate-200 font-sans">
                        ↓
                      </kbd>
                      <span>Gezin</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-white rounded border border-slate-200 font-sans">
                        ↵
                      </kbd>
                      <span>Seç</span>
                    </span>
                  </div>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 bg-white rounded border border-slate-200 font-sans">
                      Esc
                    </kbd>
                    <span>Kapat</span>
                  </span>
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
