import { useState, useRef, useEffect } from 'react';
import { DayPicker, type CustomComponents } from 'react-day-picker';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import 'react-day-picker/style.css';

interface MobileDatePickerProps {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  label?: string;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
}

export function MobileDatePicker({
  value,
  onChange,
  label,
  placeholder = 'Tarih seçin',
  minDate,
  maxDate,
  disabled = false,
}: MobileDatePickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  return (
    <div ref={ref} className="relative">
      {label && <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>}
      <button
        type="button"
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className="w-full flex items-center justify-between gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm hover:border-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed tap-target-44"
      >
        <span className={value ? 'text-slate-900' : 'text-slate-400'}>
          {value ? format(value, 'd MMMM yyyy', { locale: tr }) : placeholder}
        </span>
        <CalendarIcon className="h-4 w-4 text-slate-400 flex-shrink-0" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-1 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
          >
            <DayPicker
              mode="single"
              selected={value}
              onSelect={(date) => {
                onChange(date);
                setOpen(false);
              }}
              locale={tr}
              disabled={{
                before: minDate ?? new Date('1900-01-01'),
                after: maxDate ?? new Date('2100-01-01'),
              }}
              className="!m-0"
              components={
                {
                  ChevronLeftIcon: () => <ChevronLeft className="h-4 w-4" />,
                  ChevronRightIcon: () => <ChevronRight className="h-4 w-4" />,
                } as Partial<CustomComponents>
              }
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
