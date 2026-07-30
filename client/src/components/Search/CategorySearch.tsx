import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight, Loader2, Zap, TrendingUp, Star, Calculator } from 'lucide-react';
import { useVoiceSearch } from '@/hooks/useVoiceSearch';
import { VoiceWaveform, GradientVoiceButton } from './VoiceWaveform';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState, useRef, useEffect, useCallback, useMemo, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import type { Calculation } from '@shared/schema';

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

interface CategorySearchProps {
  category: string;
  categoryName: string;
  placeholder?: string;
  className?: string;
  showVoiceSearch?: boolean;
  maxResults?: number;
}

export function CategorySearch({
  category,
  categoryName,
  placeholder = 'Bu kategoride ara...',
  className = '',
  showVoiceSearch = true,
  maxResults = 8,
}: CategorySearchProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState<CSSProperties>({});

  // Debounced query for search
  const debouncedQuery = useDebounce(query, 120);

  // Fetch calculations for this category only
  const { data: calculations, isLoading } = useQuery<Calculation[]>({
    queryKey: [`/api/calculations/category/${category}`],
    enabled: !!category,
    staleTime: 5 * 60 * 1000,
  });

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
        setIsDropdownOpen(true);
        setFocusedIndex(-1);
        if (isFinal) {
          saveToHistory(transcript);
        }
      }
    },
    onError: (error) => {
      console.error('Voice search error:', error);
    },
  });

  // Search history for this category
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(`categorySearchHistory_${category}`);
    if (saved) {
      try {
        setSearchHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse search history:', e);
      }
    }
  }, [category]);

  const saveToHistory = useCallback(
    (term: string) => {
      if (!term.trim()) return;
      setSearchHistory((prev) => {
        const newHistory = [term, ...prev.filter((h) => h !== term)].slice(0, 5);
        localStorage.setItem(`categorySearchHistory_${category}`, JSON.stringify(newHistory));
        return newHistory;
      });
    },
    [category],
  );

  const clearHistory = useCallback(() => {
    setSearchHistory([]);
    localStorage.removeItem(`categorySearchHistory_${category}`);
  }, [category]);

  // Filter calculations based on search query
  const searchResults = useMemo(() => {
    if (!debouncedQuery.trim() || !calculations) return [];

    const searchTerm = debouncedQuery.toLowerCase().trim();
    const results: Calculation[] = [];

    calculations.forEach((calc) => {
      const titleMatch = calc.title.toLowerCase().includes(searchTerm);
      const descMatch = calc.description?.toLowerCase().includes(searchTerm);
      const keywordsMatch = calc.keywords?.toLowerCase().includes(searchTerm);

      if (titleMatch || descMatch || keywordsMatch) {
        results.push(calc);
      }
    });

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
  }, [debouncedQuery, calculations, maxResults]);

  // Handle result selection
  const handleResultSelect = useCallback(
    (calc: Calculation) => {
      saveToHistory(query);
      setIsDropdownOpen(false);
      setQuery('');
      window.open(`/hesaplama/${calc.slug}`, '_blank');
    },
    [query, saveToHistory],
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
            return prev < itemsCount + historyItemsCount - 1 ? prev + 1 : prev;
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
          } else if (focusedIndex >= itemsCount) {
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

  // Show dropdown condition
  const showDropdown = isDropdownOpen && (query.length > 0 || searchHistory.length > 0);

  // Position dropdown directly under the category search input, matching homepage/blog search behavior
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
    <div className={`relative w-full max-w-2xl ${className}`} ref={dropdownRef}>
      {/* Main Search Container */}
      <motion.div className="relative" ref={searchContainerRef}>
        {/* Search Input Wrapper - glass-morphism for dark hero */}
        <motion.div
          animate={query ? { scale: 1.005 } : { scale: 1 }}
          transition={{ duration: 0.2 }}
          className="relative rounded-2xl border border-white/15 bg-white/10 p-1.5 shadow-xl shadow-black/20 backdrop-blur-xl"
        >
          {/* Input Row */}
          <div className="relative flex items-center gap-2">
            {/* Search Icon */}
            <motion.div
              animate={{ scale: isListening ? [1, 1.2, 1] : 1 }}
              transition={{ duration: 1, repeat: Infinity }}
              className="absolute left-3.5 top-1/2 z-10 -translate-y-1/2"
            >
              <Search className="h-4 w-4 text-slate-400" />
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
              className="h-11 rounded-xl border-0 bg-transparent py-2 pl-10 pr-28 text-sm shadow-none placeholder:text-slate-400 focus:ring-0 sm:pr-32"
              autoComplete="off"
            />

            {/* Right Side Actions */}
            <div className="absolute right-1.5 flex items-center gap-1">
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
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              )}

              {/* Voice Search Button */}
              {showVoiceSearch && isVoiceSupported && (
                <GradientVoiceButton
                  isListening={isListening}
                  onClick={isListening ? stopListening : startListening}
                  size="sm"
                />
              )}

              {/* Search Button */}
              <Button
                size="sm"
                className="h-9 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white shadow-sm transition-all hover:bg-slate-800 sm:px-4 sm:text-sm"
                onClick={() => {
                  if (query.trim()) {
                    saveToHistory(query);
                    setIsDropdownOpen(true);
                  }
                }}
              >
                <Search className="mr-0 h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Ara</span>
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

          {/* Voice Listening Indicator */}
          <AnimatePresence>
            {isListening && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 mx-1 p-4 bg-slate-800 rounded-xl"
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

      {/* Dropdown Results - Using React Portal */}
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
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-y-auto overscroll-contain"
                style={dropdownStyle}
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
                      <Calculator className="h-4 w-4 text-violet-500" />
                      <span className="text-xs font-semibold text-violet-600">
                        {searchResults.length} sonuç bulundu
                      </span>
                      <span className="text-xs text-slate-400">({categoryName})</span>
                    </div>
                    <div className="space-y-1">
                      {searchResults.map((result, idx) => {
                        const badgeConfig = getBadgeConfig(result.badge ?? undefined);
                        return (
                          <motion.button
                            key={result.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className={`w-full flex items-center gap-3 px-3 py-3.5 rounded-xl transition-all ${
                              focusedIndex === idx
                                ? 'bg-gradient-to-r from-violet-100 to-purple-100 shadow-sm'
                                : 'hover:bg-violet-50'
                            }`}
                            onClick={() => handleResultSelect(result)}
                            onMouseEnter={() => setFocusedIndex(idx)}
                          >
                            {/* Icon */}
                            <div
                              className={`p-2.5 rounded-xl ${
                                focusedIndex === idx
                                  ? 'bg-violet-500 text-white'
                                  : 'bg-violet-100 text-violet-600'
                              }`}
                            >
                              <Calculator className="h-5 w-5" />
                            </div>

                            {/* Content */}
                            <div className="flex-1 text-left min-w-0">
                              <div className="flex items-center gap-2">
                                <p
                                  className={`font-medium truncate ${
                                    focusedIndex === idx ? 'text-violet-700' : 'text-slate-700'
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
                              {result.description && (
                                <p className="text-xs text-slate-500 truncate mt-0.5">
                                  {result.description}
                                </p>
                              )}
                            </div>

                            {/* Arrow */}
                            {focusedIndex === idx && (
                              <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                              >
                                <ArrowRight className="h-5 w-5 text-violet-500" />
                              </motion.div>
                            )}
                          </motion.button>
                        );
                      })}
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
                  <div className="p-3">
                    <div className="flex items-center justify-between mb-2 px-2">
                      <div className="flex items-center gap-2">
                        <Calculator className="h-4 w-4 text-slate-400" />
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

                {/* Footer with hints */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-t border-slate-200">
                  <div className="flex gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-slate-200 rounded text-[10px] font-mono">
                        ↑↓
                      </kbd>
                      <span>Navigasyon</span>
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
