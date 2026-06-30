import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, RotateCcw, Info } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CustomHtmlCalculator } from '@/components/CustomHtmlCalculator';
import type { Calculation } from '@shared/schema';

interface CalculationField {
  name: string;
  label: string;
  type: string;
  placeholder?: string;
  required?: boolean;
  helpText?: string;
}

interface CalcDetailFormProps {
  calculation: Calculation;
  fields: CalculationField[];
  formData: Record<string, string>;
  setFormData: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  categoryColor: string;
  onCalculate: () => void;
  onReset?: () => void;
}

export function CalcDetailForm({
  calculation,
  fields,
  formData,
  setFormData,
  categoryColor,
  onCalculate,
  onReset,
}: CalcDetailFormProps) {
  const [htmlResetKey, setHtmlResetKey] = useState(0);

  // Keyboard shortcut: Enter key triggers calculation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        onCalculate();
      }
    },
    [onCalculate],
  );

  return (
    <Card className="bg-white shadow-xl border-0 overflow-hidden rounded-2xl">
      {/* Top gradient bar */}
      <div className={`h-1.5 bg-gradient-to-r ${categoryColor}`} />

      <CardContent className="p-5 sm:p-8">
        {/* Section Header */}

        {calculation.calculationType === 'custom_html' ? (
          <>
            <CustomHtmlCalculator key={htmlResetKey} customHtml={calculation.customHtml || ''} />
            <div className="mt-4 flex justify-center">
              <Button
                onClick={() => setHtmlResetKey((k) => k + 1)}
                variant="outline"
                size="lg"
                className="h-12 px-5 rounded-xl border-slate-300 hover:border-slate-400 gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Yeniden Hesapla
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* Form Fields */}
            <div
              role="form"
              aria-label={`${calculation.title} hesaplama formu`}
              onKeyDown={handleKeyDown}
              className="space-y-5"
            >
              {fields.map((field, index) => (
                <motion.div
                  key={field.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="space-y-2"
                >
                  <Label
                    htmlFor={field.name}
                    className="text-slate-700 font-semibold text-sm flex items-center gap-1.5"
                  >
                    <span className={`w-1 h-4 bg-gradient-to-b ${categoryColor} rounded-full`} />
                    {field.label}
                    {field.required && (
                      <span className="text-red-500 text-xs" aria-hidden="true">
                        *
                      </span>
                    )}
                    {field.helpText && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span
                              className="ml-1 cursor-help"
                              tabIndex={0}
                              role="button"
                              aria-label={`${field.label} hakkında bilgi`}
                            >
                              <Info className="h-3.5 w-3.5 text-slate-400 hover:text-slate-600 transition-colors" />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="max-w-xs">
                            <p className="text-xs">{field.helpText}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </Label>
                  <Input
                    id={field.name}
                    type={field.type}
                    placeholder={field.placeholder || `${field.label} girin`}
                    value={formData[field.name] || ''}
                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    className="bg-slate-50/80 border-slate-200 focus:border-primary focus:ring-primary h-11 rounded-xl transition-all"
                    data-testid={`input-${field.name}`}
                    aria-required={field.required || false}
                    aria-describedby={field.helpText ? `${field.name}-help` : undefined}
                    autoComplete="off"
                  />
                  {field.helpText && (
                    <p id={`${field.name}-help`} className="sr-only">
                      {field.helpText}
                    </p>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Calculate Button */}
            <motion.div
              whileHover={{ scale: 1.01, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="mt-6 flex gap-3"
            >
              <Button
                onClick={onCalculate}
                className={`flex-1 bg-gradient-to-r ${categoryColor} hover:opacity-90 text-white font-bold py-3 h-12 text-base shadow-lg shadow-violet-500/20 rounded-xl transition-all`}
                size="lg"
                data-testid="button-calculate"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Hesapla
              </Button>
              {onReset && (
                <Button
                  onClick={onReset}
                  variant="outline"
                  size="lg"
                  className="h-12 px-5 rounded-xl border-slate-300 hover:border-slate-400 gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Yeniden Hesapla
                </Button>
              )}
            </motion.div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
