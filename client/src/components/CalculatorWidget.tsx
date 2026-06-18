import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, X, Delete } from 'lucide-react';

export function CalculatorWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [display, setDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState<string | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const inputDigit = useCallback(
    (digit: string) => {
      if (waitingForOperand) {
        setDisplay(digit);
        setWaitingForOperand(false);
      } else {
        setDisplay(display === '0' ? digit : display + digit);
      }
    },
    [display, waitingForOperand],
  );

  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  }, [display, waitingForOperand]);

  const clear = useCallback(() => {
    setDisplay('0');
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  }, []);

  const backspace = useCallback(() => {
    if (display.length === 1 || (display.length === 2 && display.startsWith('-'))) {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  }, [display]);

  const toggleSign = useCallback(() => {
    if (display === '0') return;
    setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
  }, [display]);

  const calculate = useCallback((left: string, op: string, right: string): number => {
    const a = parseFloat(left);
    const b = parseFloat(right);
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
      case '/':
        return b !== 0 ? a / b : NaN;
      default:
        return b;
    }
  }, []);

  const handleOperator = useCallback(
    (nextOp: string) => {
      const current = display;

      if (prevValue === null) {
        setPrevValue(current);
      } else if (operator && !waitingForOperand) {
        const result = calculate(prevValue, operator, current);
        const resultStr = String(result);
        setDisplay(resultStr);
        setPrevValue(resultStr);
      }

      setWaitingForOperand(true);
      setOperator(nextOp);
    },
    [display, prevValue, operator, waitingForOperand, calculate],
  );

  const handleEquals = useCallback(() => {
    if (operator === null || prevValue === null) return;
    const result = calculate(prevValue, operator, display);
    const resultStr = String(result);
    setDisplay(resultStr);
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  }, [display, prevValue, operator, calculate]);

  const handlePercent = useCallback(() => {
    const current = parseFloat(display);
    setDisplay(String(current / 100));
    setWaitingForOperand(true);
  }, [display]);

  const formatDisplay = (val: string): string => {
    if (val.includes('.') && val.endsWith('0') && !val.endsWith('.')) {
      return val;
    }
    const num = parseFloat(val);
    if (isNaN(num)) return val;
    if (val.endsWith('.')) return val;
    if (Number.isInteger(num) && !val.includes('.')) {
      return num.toLocaleString('tr-TR');
    }
    return num.toLocaleString('tr-TR', { maximumFractionDigits: 8 });
  };

  const buttons = [
    [
      { label: 'AC', type: 'function', action: clear },
      { label: '⌫', type: 'function', action: backspace, icon: true },
      { label: '%', type: 'function', action: handlePercent },
      { label: '÷', type: 'operator', action: () => handleOperator('/') },
    ],
    [
      { label: '7', type: 'digit', action: () => inputDigit('7') },
      { label: '8', type: 'digit', action: () => inputDigit('8') },
      { label: '9', type: 'digit', action: () => inputDigit('9') },
      { label: '×', type: 'operator', action: () => handleOperator('*') },
    ],
    [
      { label: '4', type: 'digit', action: () => inputDigit('4') },
      { label: '5', type: 'digit', action: () => inputDigit('5') },
      { label: '6', type: 'digit', action: () => inputDigit('6') },
      { label: '-', type: 'operator', action: () => handleOperator('-') },
    ],
    [
      { label: '1', type: 'digit', action: () => inputDigit('1') },
      { label: '2', type: 'digit', action: () => inputDigit('2') },
      { label: '3', type: 'digit', action: () => inputDigit('3') },
      { label: '+', type: 'operator', action: () => handleOperator('+') },
    ],
    [
      { label: '±', type: 'function', action: toggleSign },
      { label: '0', type: 'digit', action: () => inputDigit('0') },
      { label: ',', type: 'function', action: inputDecimal },
      { label: '=', type: 'equals', action: handleEquals },
    ],
  ];

  const getButtonClass = (type: string) => {
    switch (type) {
      case 'digit':
        return 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200';
      case 'operator':
        return 'bg-gradient-to-br from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white shadow-md';
      case 'equals':
        return 'bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-md';
      case 'function':
        return 'bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200';
      default:
        return 'bg-white text-slate-800';
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-20 right-4 sm:right-6 z-50 p-3 min-h-[44px] min-w-[44px] bg-gradient-to-br from-violet-500 to-purple-600 text-white rounded-full shadow-lg shadow-violet-500/30 hover:shadow-xl hover:shadow-violet-500/40 transition-shadow"
            aria-label="Hesap makinesi aç"
          >
            <Calculator className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Calculator Panel - Mobile: fullscreen modal, Desktop: floating panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Mobile: fullscreen modal with backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm"
              onClick={() => {
                setIsOpen(false);
                clear();
              }}
            />

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="md:hidden fixed inset-x-2 top-12 bottom-2 z-[101] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-violet-500 to-purple-600 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-white" />
                  <span className="text-base font-semibold text-white">Hesap Makinesi</span>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    clear();
                  }}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  aria-label="Kapat"
                >
                  <X className="h-5 w-5 text-white" />
                </button>
              </div>

              {/* Display */}
              <div className="px-4 py-3 bg-slate-50 flex-shrink-0">
                <div
                  className="text-right text-4xl font-light text-slate-800 truncate tabular-nums"
                  title={display}
                >
                  {formatDisplay(display)}
                </div>
                {operator && prevValue !== null && (
                  <div className="text-right text-xs text-slate-400 mt-1">
                    {formatDisplay(prevValue)} {operator}
                  </div>
                )}
              </div>

              {/* Buttons - flex-1 to fill remaining space */}
              <div className="p-2 grid gap-1.5 flex-1 content-evenly">
                {buttons.map((row, rowIdx) => (
                  <div key={rowIdx} className="grid grid-cols-4 gap-1.5">
                    {row.map((btn, colIdx) => (
                      <button
                        key={colIdx}
                        onClick={btn.action}
                        className={`
                          min-h-[44px] rounded-xl text-xl font-medium transition-all duration-150
                          active:scale-95 flex items-center justify-center
                          ${getButtonClass(btn.type)}
                        `}
                      >
                        {btn.icon ? <Delete className="h-5 w-5" /> : btn.label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Desktop: small floating panel */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="hidden md:block fixed bottom-4 right-4 sm:right-6 z-50 w-72 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-violet-500 to-purple-600">
                <div className="flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-white" />
                  <span className="text-sm font-semibold text-white">Hesap Makinesi</span>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    clear();
                  }}
                  className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                  aria-label="Kapat"
                >
                  <X className="h-4 w-4 text-white" />
                </button>
              </div>

              {/* Display */}
              <div className="px-4 py-4 bg-slate-50">
                <div
                  className="text-right text-3xl font-light text-slate-800 truncate tabular-nums"
                  title={display}
                >
                  {formatDisplay(display)}
                </div>
                {operator && prevValue !== null && (
                  <div className="text-right text-xs text-slate-400 mt-1">
                    {formatDisplay(prevValue)} {operator}
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className="p-3 grid gap-2">
                {buttons.map((row, rowIdx) => (
                  <div key={rowIdx} className="grid grid-cols-4 gap-2">
                    {row.map((btn, colIdx) => (
                      <button
                        key={colIdx}
                        onClick={btn.action}
                        className={`
                          h-12 rounded-xl text-lg font-medium transition-all duration-150
                          active:scale-95 flex items-center justify-center
                          ${getButtonClass(btn.type)}
                        `}
                      >
                        {btn.icon ? <Delete className="h-4 w-4" /> : btn.label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
