import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Mic,
  X,
  ArrowRight,
  Clock,
  Sparkles,
  Calculator,
  TrendingUp,
  Command,
  FileText,
} from 'lucide-react';
import { useEnhancedSearch } from '@/hooks/useEnhancedSearch';
import { useVoiceSearch } from '@/hooks/useVoiceSearch';
import { Input } from '@/components/ui/input';
import { useState, useRef, useEffect } from 'react';

export function SearchBar() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const {
    query,
    setQuery,
    calcResults,
    blogResults,
    suggestions,
    history,
    focusedIndex,
    setFocusedIndex,
    saveToHistory,
    clearHistory,
    executeSearch,
    handleKeyDown,
    navigateToCalc,
    navigateToBlog,
  } = useEnhancedSearch({ maxResults: 8, debounceMs: 100, enableHistory: true });

  const {
    isListening,
    startListening,
    stopListening,
    interimTranscript,
    isSupported: isVoiceSupported,
  } = useVoiceSearch({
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

  const showDropdown = isDropdownOpen || query.length > 0 || history.length > 0;

  const popularSearches = [
    { term: 'Kredi Hesaplama', category: 'Kredi', icon: '💰' },
    { term: 'Faiz Oranı', category: 'Faiz', icon: '📈' },
    { term: 'Yatırım Getirisi', category: 'Yatırım', icon: '📊' },
    { term: 'KDV Hesaplama', category: 'Vergi', icon: '🧮' },
    { term: 'Maaş Hesaplama', category: 'Maaş', icon: '💵' },
    { term: 'Sigorta', category: 'Sigorta', icon: '🛡️' },
  ];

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

  const handleInputFocus = () => {
    setIsDropdownOpen(true);
    setFocusedIndex(0);
  };

  const handleCalcResultClick = (result: any) => {
    setQuery(result.item.title);
    setIsDropdownOpen(false);
    navigateToCalc(result);
  };

  const handleBlogResultClick = (result: any) => {
    setQuery(result.item.title);
    setIsDropdownOpen(false);
    navigateToBlog(result);
  };

  const handlePopularSearchClick = (term: string) => {
    setQuery(term);
    setIsDropdownOpen(false);
    executeSearch(term);
  };

  let currentIndex = 0;

  return (
    <div className="relative w-full max-w-3xl mx-auto" ref={dropdownRef} style={{ zIndex: 9999 }}>
      <motion.div
        className="relative search-glow rounded-3xl overflow-hidden"
        animate={query ? { scale: 1.02 } : { scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 rounded-3xl blur opacity-20" />

        <div className="relative glass-card rounded-3xl p-2 md:p-3">
          <div className="relative flex items-center gap-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 md:h-6 md:w-6 text-violet-500" />

            <Input
              ref={inputRef}
              id="site-search"
              name="q"
              type="text"
              placeholder="Hangi hesaplamayı arıyorsun?"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setFocusedIndex(-1);
                setIsDropdownOpen(true);
              }}
              onFocus={handleInputFocus}
              onKeyDown={handleKeyDown}
              className="pl-12 pr-28 py-4 md:py-5 text-base md:text-lg bg-transparent border-0 focus:ring-0 placeholder:text-slate-400 rounded-2xl"
              autoComplete="off"
            />

            <div className="absolute right-2 md:right-3 flex items-center gap-1">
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

              {isVoiceSupported && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={isListening ? stopListening : startListening}
                  className={`p-2.5 md:p-3 rounded-xl transition-all duration-300 ${
                    isListening
                      ? 'bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-lg animate-pulse'
                      : 'bg-violet-100 text-violet-600 hover:bg-violet-200'
                  }`}
                  title={isListening ? 'Dinlemeyi durdur' : 'Sesli arama'}
                >
                  <Mic className={`h-4 w-4 md:h-5 md:w-5 ${isListening ? 'animate-pulse' : ''}`} />
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setIsDropdownOpen(false);
                  executeSearch();
                }}
                className="hidden sm:flex bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-600 text-white px-4 md:px-6 py-2.5 md:py-3 rounded-xl font-semibold text-sm md:text-base shadow-lg hover:shadow-xl transition-shadow"
              >
                Ara
              </motion.button>
            </div>
          </div>

          <AnimatePresence>
            {showDropdown && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute top-full left-0 right-0 mt-2 mx-1 bg-white rounded-2xl shadow-2xl border border-violet-200/30 overflow-hidden z-[9999] max-h-[500px] overflow-y-auto"
                style={{ zIndex: 9999 }}
              >
                {query.length > 0 && (calcResults.length > 0 || blogResults.length > 0) && (
                  <div className="p-3 border-b border-violet-200/30">
                    {calcResults.length > 0 && (
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-2 px-2">
                          <Calculator className="h-4 w-4 text-blue-500" />
                          <span className="text-xs font-semibold text-blue-600">
                            Hesaplamalar ({calcResults.length})
                          </span>
                        </div>
                        <div className="space-y-1">
                          {calcResults.map((result) => {
                            const idx = currentIndex++;
                            return (
                              <motion.button
                                key={result.item.id}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                                  focusedIndex === idx ? 'bg-blue-50 shadow-sm' : 'hover:bg-blue-50'
                                }`}
                                onClick={() => handleCalcResultClick(result)}
                                whileHover={{ x: 2 }}
                              >
                                <div
                                  className={`p-2 rounded-lg ${
                                    focusedIndex === idx
                                      ? 'bg-blue-500 text-white'
                                      : 'bg-blue-100 text-blue-600'
                                  }`}
                                >
                                  <Calculator className="h-4 w-4" />
                                </div>
                                <div className="flex-1 text-left">
                                  <p
                                    className={`font-medium text-sm no-underline ${
                                      focusedIndex === idx ? 'text-blue-700' : 'text-slate-700'
                                    }`}
                                  >
                                    {result.item.title}
                                  </p>
                                  <p className="text-xs text-slate-500">{result.item.category}</p>
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {blogResults.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2 px-2">
                          <FileText className="h-4 w-4 text-violet-500" />
                          <span className="text-xs font-semibold text-violet-600">
                            Blog Yazıları ({blogResults.length})
                          </span>
                        </div>
                        <div className="space-y-1">
                          {blogResults.map((result) => {
                            const idx = currentIndex++;
                            return (
                              <motion.button
                                key={result.item.id}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                                  focusedIndex === idx
                                    ? 'bg-violet-50 shadow-sm'
                                    : 'hover:bg-violet-50'
                                }`}
                                onClick={() => handleBlogResultClick(result)}
                                whileHover={{ x: 2 }}
                              >
                                <div
                                  className={`p-2 rounded-lg ${
                                    focusedIndex === idx
                                      ? 'bg-violet-500 text-white'
                                      : 'bg-violet-100 text-violet-600'
                                  }`}
                                >
                                  <FileText className="h-4 w-4" />
                                </div>
                                <div className="flex-1 text-left">
                                  <p
                                    className={`font-medium text-sm no-underline ${
                                      focusedIndex === idx ? 'text-violet-700' : 'text-slate-700'
                                    }`}
                                  >
                                    {result.item.title}
                                  </p>
                                  <p className="text-xs text-slate-500">{result.item.category}</p>
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {query.length > 0 && calcResults.length === 0 && blogResults.length === 0 && (
                  <div className="p-6 text-center text-slate-500">
                    <div className="w-16 h-16 mx-auto mb-3 bg-slate-100 rounded-full flex items-center justify-center">
                      <Search className="h-8 w-8 text-slate-400" />
                    </div>
                    <p className="font-medium">Sonuç bulunamadı</p>
                    <p className="text-sm mt-1 text-slate-400">Farklı anahtar kelimeler deneyin</p>
                  </div>
                )}

                {query.length > 0 && suggestions.length > 0 && (
                  <div className="p-3 border-b border-violet-200/30">
                    <div className="flex items-center gap-2 mb-2 px-2">
                      <Command className="h-4 w-4 text-violet-500" />
                      <span className="text-xs font-semibold text-violet-600">Öneriler</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((suggestion) => (
                        <motion.button
                          key={suggestion}
                          className="px-3 py-1.5 text-sm rounded-full border border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100 transition-colors"
                          onClick={() => {
                            setQuery(suggestion);
                            executeSearch(suggestion);
                          }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {suggestion}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {!query && history.length > 0 && (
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
                      {history.map((item) => {
                        const idx = currentIndex++;
                        return (
                          <motion.button
                            key={item.query}
                            className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                              focusedIndex === idx
                                ? 'bg-violet-100 border-violet-300 text-violet-700'
                                : 'bg-slate-50 border-slate-200 hover:bg-violet-50 hover:border-violet-200'
                            }`}
                            onClick={() => {
                              setQuery(item.query);
                              executeSearch(item.query);
                            }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            {item.query}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {!query && (
                  <div className="p-3">
                    <div className="flex items-center gap-2 mb-3 px-2">
                      <TrendingUp className="h-4 w-4 text-violet-500" />
                      <span className="text-xs font-semibold text-violet-600">
                        Popüler Aramalar
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {popularSearches.map((search) => (
                        <motion.button
                          key={search.term}
                          className="flex items-center gap-2 px-3 py-2 text-sm rounded-xl border border-slate-200 hover:bg-violet-50 hover:border-violet-200 transition-all text-left"
                          onClick={() => handlePopularSearchClick(search.term)}
                          whileHover={{ scale: 1.01, x: 2 }}
                          whileTap={{ scale: 0.99 }}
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

                <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-t border-violet-200/30">
                  <div className="flex gap-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-slate-200 rounded text-[10px] font-mono">
                        ↑↓
                      </kbd>
                      <span className="hidden sm:inline">Navigasyon</span>
                    </span>
                    <span className="hidden sm:flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-slate-200 rounded text-[10px] font-mono">
                        ↵
                      </kbd>
                      <span>Seç</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 bg-slate-200 rounded text-[10px] font-mono">
                        esc
                      </kbd>
                      <span className="hidden sm:inline">Kapat</span>
                    </span>
                  </div>
                  {query && (calcResults.length > 0 || blogResults.length > 0) && (
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        executeSearch();
                      }}
                      className="text-xs text-violet-600 hover:text-violet-700 font-medium flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      Tüm sonuçları gör <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isListening && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 mx-1 p-4 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 rounded-xl"
              >
                <div className="flex items-center justify-center gap-4">
                  <VoiceWaveform />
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
        </div>
      </motion.div>
    </div>
  );
}

function VoiceWaveform() {
  return (
    <div className="flex items-center gap-1 h-10">
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1.5 bg-white rounded-full"
          animate={{
            height: [12, 36, 18, 32, 12],
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.08,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
