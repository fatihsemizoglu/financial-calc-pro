import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Maximize2, BookOpen, BookOpenCheck } from 'lucide-react';

type ReadingMode = 'compact' | 'comfortable' | 'wide';
type TextSize = 'sm' | 'base' | 'lg';

const proseSizeMap: Record<TextSize, string> = {
  sm: 'prose-sm',
  base: 'prose-base',
  lg: 'prose-lg',
};

const textSizeSteps: TextSize[] = ['sm', 'base', 'lg'];

const modeStyles: Record<ReadingMode, string> = {
  compact: 'max-w-2xl',
  comfortable: 'max-w-3xl',
  wide: 'max-w-5xl',
};

const modeLabels: Record<ReadingMode, string> = {
  compact: 'Sık',
  comfortable: 'Normal',
  wide: 'Geniş',
};

const STORAGE_KEYS = {
  textSize: 'blog-text-size',
  readingMode: 'blog-reading-mode',
};

interface ReadingToolbarProps {
  articleRef: React.RefObject<HTMLDivElement | null>;
  focusMode?: boolean;
  onToggleFocus?: () => void;
}

export function ReadingProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setVisible(window.scrollY > 100);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed top-0 left-0 right-0 z-50 h-1 bg-slate-200"
        >
          <motion.div
            className="h-full bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 origin-left"
            style={{ scaleX }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ReadingToolbar({ articleRef, focusMode, onToggleFocus }: ReadingToolbarProps) {
  const [textSize, setTextSize] = useState<TextSize>('base');
  const [readingMode, setReadingMode] = useState<ReadingMode>('comfortable');
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    try {
      const savedSize = localStorage.getItem(STORAGE_KEYS.textSize) as TextSize | null;
      const savedMode = localStorage.getItem(STORAGE_KEYS.readingMode) as ReadingMode | null;
      if (savedSize && textSizeSteps.includes(savedSize)) setTextSize(savedSize);
      if (savedMode) setReadingMode(savedMode);
    } catch {
      // intentionally ignored
    }
  }, []);

  const applyStyles = useCallback(
    (size: TextSize, mode: ReadingMode) => {
      if (!articleRef.current) return;
      const article = articleRef.current;

      article.classList.remove('prose-sm', 'prose-base', 'prose-lg');
      article.classList.add(proseSizeMap[size]);

      article.classList.remove('max-w-2xl', 'max-w-3xl', 'max-w-5xl');
      article.classList.add(modeStyles[mode]);
    },
    [articleRef],
  );

  useEffect(() => {
    if (articleRef.current) {
      applyStyles(textSize, readingMode);
    }
  }, [textSize, readingMode, applyStyles, articleRef]);

  const handleTextSizeChange = (newSize: TextSize) => {
    setTextSize(newSize);
    try {
      localStorage.setItem(STORAGE_KEYS.textSize, newSize);
    } catch {
      // intentionally ignored
    }
  };

  const handleModeChange = (newMode: ReadingMode) => {
    setReadingMode(newMode);
    try {
      localStorage.setItem(STORAGE_KEYS.readingMode, newMode);
    } catch {
      // intentionally ignored
    }
  };

  const toggleWakeLock = async () => {
    if (wakeLockActive) {
      await wakeLockRef.current?.release();
      wakeLockRef.current = null;
      setWakeLockActive(false);
      return;
    }
    try {
      const wl = await navigator.wakeLock.request('screen');
      wakeLockRef.current = wl;
      setWakeLockActive(true);
      wl.addEventListener('release', () => {
        setWakeLockActive(false);
        wakeLockRef.current = null;
      });
    } catch {
      setWakeLockActive(false);
    }
  };

  useEffect(() => {
    return () => {
      wakeLockRef.current?.release();
    };
  }, []);

  return (
    <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm overflow-x-auto sm:overflow-visible scrollbar-none">
      {/* Odaklan / Okuma Modu */}
      {onToggleFocus && (
        <>
          <button
            onClick={onToggleFocus}
            className={`flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              focusMode
                ? 'bg-violet-100 text-violet-700 border border-violet-200 shadow-sm'
                : 'text-slate-500 hover:text-slate-700 bg-slate-100'
            }`}
            title={focusMode ? 'Odak modundan çık' : 'Odak modu'}
          >
            {focusMode ? (
              <BookOpenCheck className="w-3.5 h-3.5" />
            ) : (
              <BookOpen className="w-3.5 h-3.5" />
            )}
            {focusMode ? 'Çık' : 'Odaklan'}
          </button>
          <div className="w-px h-6 bg-slate-200 shrink-0" />
        </>
      )}

      {/* Metin Boyutu */}
      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 shrink-0">
        {textSizeSteps.map((step) => (
          <button
            key={step}
            onClick={() => handleTextSizeChange(step)}
            className={`flex items-center justify-center w-9 h-9 rounded-lg text-sm font-bold transition-all ${
              step === textSize
                ? 'bg-white text-violet-600 shadow-sm border border-slate-200'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {step === 'sm' ? 'A' : step === 'base' ? 'A' : 'A'}
            {step === 'sm' && <span className="text-[10px] ml-0.5">−</span>}
            {step === 'lg' && <span className="text-[10px] ml-0.5">+</span>}
          </button>
        ))}
      </div>

      <div className="w-px h-6 bg-slate-200 shrink-0" />

      {/* Okuma Modu */}
      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 shrink-0">
        {(['compact', 'comfortable', 'wide'] as ReadingMode[]).map((mode) => (
          <button
            key={mode}
            onClick={() => handleModeChange(mode)}
            className={`flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-semibold transition-all ${
              readingMode === mode
                ? 'bg-white text-violet-600 shadow-sm border border-slate-200'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {mode === 'wide' && <Maximize2 className="w-3.5 h-3.5" />}
            {modeLabels[mode]}
          </button>
        ))}
      </div>

      <div className="w-px h-6 bg-slate-200 shrink-0" />

      {/* Ekranı Açık Tut */}
      <button
        onClick={toggleWakeLock}
        className={`flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
          wakeLockActive
            ? 'bg-amber-100 text-amber-700 border border-amber-200 shadow-sm'
            : 'text-slate-500 hover:text-slate-700 bg-slate-100'
        }`}
        title="Ekranı açık tut"
      >
        {wakeLockActive ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        Ekranı Açık Tut
      </button>
    </div>
  );
}
