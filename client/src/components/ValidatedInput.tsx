import { forwardRef } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface ValidatedInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  isValid?: boolean;
  placeholder?: string;
  required?: boolean;
  type?: string;
  inputMode?: 'text' | 'decimal' | 'numeric' | 'tel' | 'url' | 'email';
  className?: string;
}

export const ValidatedInput = forwardRef<HTMLInputElement, ValidatedInputProps>(
  (
    {
      id,
      label,
      value,
      onChange,
      onBlur,
      error,
      isValid,
      placeholder,
      required,
      type = 'text',
      inputMode,
      className = '',
    },
    ref,
  ) => {
    const borderColor = error
      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
      : isValid
        ? 'border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500'
        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500';

    return (
      <div className={`space-y-2 ${className}`}>
        <Label htmlFor={id} className="flex items-center justify-between">
          <span>
            {label}
            {required && <span className="text-red-500 ml-0.5">*</span>}
          </span>
          {isValid && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
        </Label>
        <div className="relative">
          <Input
            ref={ref}
            id={id}
            type={type}
            inputMode={inputMode || (type === 'number' ? 'decimal' : undefined)}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            required={required}
            className={`bg-slate-50 rounded-lg transition-all pr-10 ${borderColor}`}
          />
          {error && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <AlertCircle className="h-4 w-4 text-red-500" />
            </div>
          )}
        </div>
        {error && (
          <p className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {error}
          </p>
        )}
      </div>
    );
  },
);

ValidatedInput.displayName = 'ValidatedInput';
