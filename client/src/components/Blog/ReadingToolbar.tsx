import { useState, useEffect, useCallback } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { Type, Maximize2, Minimize2 } from 'lucide-react';

type ReadingMode = 'compact' | 'comfortable' | 'wide';
type TextSize = 'sm' | 'base' | 'lg';

const proseSizeMap: Record<TextSize, string> = {
  sm: 'prose-sm',
  base: 'prose-base',
  lg: 'prose-lg',
};

const textSizeLabels: Record<TextSize, string> = {
  sm: 'A-',
  base: 'A',
  lg: 'A+',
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

export function ReadingToolbar({ articleRef }: ReadingToolbarProps) {
  const [textSize, setTextSize] = useState<TextSize>('base');
  const [readingMode, setReadingMode] = useState<ReadingMode>('comfortable');

  useEffect(() => {
    try {
      const savedSize = localStorage.getItem(STORAGE_KEYS.textSize) as TextSize | null;
      const savedMode = localStorage.getItem(STORAGE_KEYS.readingMode) as ReadingMode | null;
      if (savedSize && textSizeSteps.includes(savedSize)) setTextSize(savedSize);
      if (savedMode) setReadingMode(savedMode);
    } catch (e) {}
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
    applyStyles(textSize, readingMode);
  }, [textSize, readingMode, applyStyles]);

  const handleTextSizeChange = (newSize: TextSize) => {
    setTextSize(newSize);
    try {
      localStorage.setItem(STORAGE_KEYS.textSize, newSize);
    } catch (e) {}
  };

  const handleModeChange = (newMode: ReadingMode) => {
    setReadingMode(newMode);
    try {
      localStorage.setItem(STORAGE_KEYS.readingMode, newMode);
    } catch (e) {}
  };

  const currentSizeIndex = textSizeSteps.indexOf(textSize);
  const canIncrease = currentSizeIndex < textSizeSteps.length - 1;
  const canDecrease = currentSizeIndex > 0;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
      <div className="flex items-center gap-1 pl-1">
        <button
          onClick={() => {
            const prev = textSizeSteps[currentSizeIndex - 1];
            if (prev) handleTextSizeChange(prev);
          }}
          disabled={!canDecrease}
          className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-xs font-bold"
          title="Metni küçült"
        >
          A-
        </button>
        <div className="flex items-center gap-0.5 bg-slate-100 rounded-lg p-0.5">
          {textSizeSteps.map((step) => (
            <button
              key={step}
              onClick={() => handleTextSizeChange(step)}
              className={`flex items-center justify-center w-7 h-6 rounded-md text-[11px] font-bold transition-all ${
                step === textSize
                  ? 'bg-white text-violet-600 shadow-sm border border-slate-200'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {textSizeLabels[step]}
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            const next = textSizeSteps[currentSizeIndex + 1];
            if (next) handleTextSizeChange(next);
          }}
          disabled={!canIncrease}
          className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-xs font-bold"
          title="Metni büyüt"
        >
          A+
        </button>
      </div>

      <div className="w-px h-5 bg-slate-200" />

      <div className="flex items-center gap-0.5 bg-slate-100 rounded-lg p-0.5">
        {(['compact', 'comfortable', 'wide'] as ReadingMode[]).map((mode) => (
          <button
            key={mode}
            onClick={() => handleModeChange(mode)}
            className={`flex items-center gap-1 px-2.5 h-7 rounded-md text-[11px] font-semibold transition-all ${
              readingMode === mode
                ? 'bg-white text-violet-600 shadow-sm border border-slate-200'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {mode === 'compact' && <Minimize2 className="w-3 h-3" />}
            {mode === 'wide' && <Maximize2 className="w-3 h-3" />}
            {mode === 'comfortable' && <Type className="w-3 h-3" />}
            {modeLabels[mode]}
          </button>
        ))}
      </div>
    </div>
  );
}
