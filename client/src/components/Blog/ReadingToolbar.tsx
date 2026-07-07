import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type ReadingMode = 'comfortable' | 'compact' | 'wide';
type TextSize = 'sm' | 'md' | 'lg' | 'xl';

const textSizeMap: Record<TextSize, { fontSize: string; lineHeight: string }> = {
  sm: { fontSize: '16px', lineHeight: '1.7' },
  md: { fontSize: '18px', lineHeight: '1.8' },
  lg: { fontSize: '20px', lineHeight: '1.9' },
  xl: { fontSize: '22px', lineHeight: '2.0' },
};

const textSizeLabels: Record<TextSize, string> = {
  sm: 'Küçük',
  md: 'Normal',
  lg: 'Büyük',
  xl: 'Çok Büyük',
};

const textSizeSteps: TextSize[] = ['sm', 'md', 'lg', 'xl'];

const modeStyles: Record<ReadingMode, { maxW: string; className: string }> = {
  comfortable: { maxW: 'max-w-3xl', className: '' },
  compact: { maxW: 'max-w-2xl', className: 'tracking-tight' },
  wide: { maxW: 'max-w-5xl', className: '' },
};

const STORAGE_KEYS = {
  textSize: 'blog-text-size',
  readingMode: 'blog-reading-mode',
};

interface ReadingToolbarProps {
  articleRef: React.RefObject<HTMLDivElement | null>;
}

export function ReadingToolbar({ articleRef }: ReadingToolbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [textSize, setTextSize] = useState<TextSize>('md');
  const [readingMode, setReadingMode] = useState<ReadingMode>('comfortable');

  // Load saved preferences
  useEffect(() => {
    try {
      const savedSize = localStorage.getItem(STORAGE_KEYS.textSize) as TextSize | null;
      const savedMode = localStorage.getItem(STORAGE_KEYS.readingMode) as ReadingMode | null;
      if (savedSize && textSizeSteps.includes(savedSize)) setTextSize(savedSize);
      if (savedMode) setReadingMode(savedMode);
    } catch (e) {}
  }, []);

  // Apply styles to article
  const applyStyles = useCallback(
    (size: TextSize, mode: ReadingMode) => {
      if (!articleRef.current) return;
      const article = articleRef.current;
      const sizeStyle = textSizeMap[size];
      article.style.fontSize = sizeStyle.fontSize;
      article.style.lineHeight = sizeStyle.lineHeight;

      // Remove all max-width classes
      article.classList.remove('max-w-3xl', 'max-w-2xl', 'max-w-5xl', 'tracking-tight');
      // Apply mode
      const modeStyle = modeStyles[mode];
      article.classList.add(modeStyle.maxW);
      if (modeStyle.className) {
        article.classList.add(...modeStyle.className.split(' '));
      }
    },
    [articleRef],
  );

  const handleTextSizeChange = (newSize: TextSize) => {
    setTextSize(newSize);
    applyStyles(newSize, readingMode);
    try {
      localStorage.setItem(STORAGE_KEYS.textSize, newSize);
    } catch (e) {}
  };

  const handleModeChange = (newMode: ReadingMode) => {
    setReadingMode(newMode);
    applyStyles(textSize, newMode);
    try {
      localStorage.setItem(STORAGE_KEYS.readingMode, newMode);
    } catch (e) {}
  };

  const currentSizeIndex = textSizeSteps.indexOf(textSize);
  const canIncrease = currentSizeIndex < textSizeSteps.length - 1;
  const canDecrease = currentSizeIndex > 0;

  return (
    <div className="relative">
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all"
        title="Okuma ayarları"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
          />
        </svg>
        Okuma
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-0 mb-2 z-50 w-72 bg-white rounded-xl border border-slate-200 shadow-xl p-4"
          >
            {/* Text Size Controls */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Metin Boyutu
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  {textSizeLabels[textSize]}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    canDecrease &&
                    handleTextSizeChange(textSizeSteps[currentSizeIndex - 1] as TextSize)
                  }
                  disabled={!canDecrease}
                  className="flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  title="Metni küçült"
                >
                  <span className="text-sm font-bold">A</span>
                  <span className="text-[8px] text-slate-400 ml-0.5">−</span>
                </button>

                {/* Size indicator bar */}
                <div className="flex-1 flex items-center gap-1 h-8 px-2 bg-slate-50 rounded-lg border border-slate-100">
                  {textSizeSteps.map((step, i) => (
                    <button
                      key={step}
                      onClick={() => handleTextSizeChange(step)}
                      className={`flex-1 h-5 rounded-md transition-all text-[10px] font-bold ${
                        step === textSize
                          ? 'bg-blue-500 text-white shadow-sm'
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                      style={{ fontSize: `${12 + i * 2}px` }}
                    >
                      A
                    </button>
                  ))}
                </div>

                <button
                  onClick={() =>
                    canIncrease &&
                    handleTextSizeChange(textSizeSteps[currentSizeIndex + 1] as TextSize)
                  }
                  disabled={!canIncrease}
                  className="flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  title="Metni büyüt"
                >
                  <span className="text-sm font-bold">A</span>
                  <span className="text-[8px] text-blue-500 ml-0.5">+</span>
                </button>
              </div>
            </div>

            {/* Reading Mode Controls */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Okuma Modu
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { key: 'compact' as ReadingMode, label: 'Sık', icon: 'M4 6h16M4 12h16M4 18h16' },
                  {
                    key: 'comfortable' as ReadingMode,
                    label: 'Normal',
                    icon: 'M6 6h12M6 12h12M6 18h12',
                  },
                  { key: 'wide' as ReadingMode, label: 'Geniş', icon: 'M8 6h8M8 12h8M8 18h8' },
                ].map((mode) => (
                  <button
                    key={mode.key}
                    onClick={() => handleModeChange(mode.key)}
                    className={`flex flex-col items-center gap-1 px-2 py-2 rounded-lg border transition-all ${
                      readingMode === mode.key
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d={mode.icon}
                      />
                    </svg>
                    <span className="text-[10px] font-semibold">{mode.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
