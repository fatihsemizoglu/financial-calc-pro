import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, RotateCcw, Info, Upload, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CustomHtmlCalculator } from '@/components/CustomHtmlCalculator';
import { BulkInputDialog, type BulkFieldSpec } from '@/components/BulkInputDialog';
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

  // Toplu veri girişi (Feature #9)
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkRows, setBulkRows] = useState<Record<string, string>[]>([]);
  const [bulkIndex, setBulkIndex] = useState(0);

  const applyBulkRows = (rows: Record<string, string>[]) => {
    setBulkRows(rows);
    setBulkIndex(0);
    if (rows[0]) {
      setFormData({ ...rows[0] });
      onCalculate();
    }
  };

  const goScenario = (dir: 1 | -1) => {
    if (bulkRows.length === 0) return;
    const next = (bulkIndex + dir + bulkRows.length) % bulkRows.length;
    setBulkIndex(next);
    setFormData({ ...bulkRows[next] });
  };

  return (
    <Card className="max-w-full overflow-hidden rounded-2xl border-0 bg-white shadow-xl">
      {/* Top gradient bar */}
      <div className={`h-1.5 bg-gradient-to-r ${categoryColor}`} />

      <CardContent className="min-w-0 p-4 sm:p-8">
        {/* Section Header */}

        {calculation.calculationType === 'custom_html' ? (
          <CustomHtmlCalculator customHtml={calculation.customHtml || ''} />
        ) : (
          <>
            {/* Form Fields */}
            <div
              role="form"
              aria-label={`${calculation.title} hesaplama formu`}
              onKeyDown={handleKeyDown}
              className="min-w-0 space-y-5"
            >
              {fields.map((field, index) => (
                <motion.div
                  key={field.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="min-w-0 space-y-2"
                >
                  <Label
                    htmlFor={field.name}
                    className="flex min-w-0 items-start gap-1.5 text-sm font-semibold text-slate-700 sm:items-center"
                  >
                    <span className={`w-1 h-4 bg-gradient-to-b ${categoryColor} rounded-full`} />
                    <span className="min-w-0 break-words">{field.label}</span>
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
                    className="h-11 min-w-0 rounded-xl border-slate-200 bg-slate-50/80 text-base transition-all focus:border-primary focus:ring-primary sm:text-sm"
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
              className="mt-6 flex flex-col gap-3 sm:flex-row"
            >
              <Button
                onClick={onCalculate}
                className={`h-12 w-full flex-1 rounded-xl bg-gradient-to-r ${categoryColor} py-3 text-base font-bold text-white shadow-lg shadow-violet-500/20 transition-all hover:opacity-90 sm:w-auto`}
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
                  className="h-12 w-full rounded-xl border-slate-300 px-5 hover:border-slate-400 gap-2 sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4" />
                  Yeniden Hesapla
                </Button>
              )}
              <Button
                onClick={() => setBulkOpen(true)}
                variant="outline"
                size="lg"
                className="h-12 w-full rounded-xl border-slate-300 px-4 hover:border-slate-400 gap-2 sm:w-auto"
                title="CSV ile toplu veri girişi"
              >
                <Upload className="h-4 w-4" />
                <span>Toplu Giriş</span>
              </Button>
            </motion.div>

            {bulkRows.length > 0 && (
              <div className="mt-3 flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
                <button
                  onClick={() => goScenario(-1)}
                  className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
                >
                  <ChevronLeft className="h-4 w-4" /> Önceki
                </button>
                <span className="text-xs text-slate-500">
                  Senaryo {bulkIndex + 1} / {bulkRows.length}
                </span>
                <button
                  onClick={() => goScenario(1)}
                  className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
                >
                  Sonraki <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </CardContent>

      <BulkInputDialog
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        fields={fields.map((f): BulkFieldSpec => ({ name: f.name, label: f.label }))}
        onLoadRows={applyBulkRows}
      />
    </Card>
  );
}
