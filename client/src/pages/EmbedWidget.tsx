import { useRoute } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Calculator, ArrowRight } from 'lucide-react';
import type { Calculation } from '@shared/schema';
import '@/index.css';

interface CalcField {
  name: string;
  label: string;
  type: string;
  placeholder?: string;
}

/**
 * Lightweight embeddable calculator widget.
 * Usage: <iframe src="/embed/kredi-hesaplama" width="400" height="600"></iframe>
 */
export default function EmbedWidget() {
  const [, routeParams] = useRoute('/embed/:slug');
  const params = routeParams as { slug: string } | null;
  const slug = params?.slug;

  const [formData, setFormData] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, number | string> | null>(null);
  const hasCalculated = useRef(false);

  const { data: calculation, isLoading } = useQuery<Calculation>({
    queryKey: slug ? [`/api/calculations/${slug}`] : [],
    enabled: !!slug,
    staleTime: 10 * 60 * 1000,
  });

  const fields: CalcField[] = (() => {
    if (!calculation?.fields) return [];
    if (Array.isArray(calculation.fields)) return calculation.fields as CalcField[];
    try {
      const parsed = JSON.parse(calculation.fields as string);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  const formula: Record<string, string> = (() => {
    if (!calculation?.formula) return {};
    try {
      const trimmed = calculation.formula.trim();
      return trimmed && trimmed !== '{}' ? JSON.parse(trimmed) : {};
    } catch {
      return {};
    }
  })();

  const safeEval = (expr: string): number => {
    const sanitized = expr.replace(/[^0-9+\-*/().\s]/g, '');
    if (!sanitized.trim()) throw new Error('Invalid');
    const tokens = sanitized.match(/(\d+\.?\d*|[+\-*/()])/g);
    if (!tokens || tokens.join('') !== sanitized.replace(/\s/g, '')) throw new Error('Invalid');
    let pos = 0;
    const parseExpr = (): number => {
      let left = parseTerm();
      while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
        const op = tokens[pos++];
        left = op === '+' ? left + parseTerm() : left - parseTerm();
      }
      return left;
    };
    const parseTerm = (): number => {
      let left = parseFactor();
      while (pos < tokens.length && (tokens[pos] === '*' || tokens[pos] === '/')) {
        const op = tokens[pos++];
        left = op === '*' ? left * parseFactor() : left / parseFactor();
      }
      return left;
    };
    const parseFactor = (): number => {
      if (tokens[pos] === '-') {
        pos++;
        return -parseFactor();
      }
      if (tokens[pos] === '(') {
        pos++;
        const val = parseExpr();
        if (tokens[pos] !== ')') throw new Error('Paren');
        pos++;
        return val;
      }
      const num = parseFloat(tokens[pos++] ?? '');
      if (isNaN(num)) throw new Error('Num');
      return num;
    };
    const result = parseExpr();
    if (pos !== tokens.length) throw new Error('Extra');
    return result;
  };

  const calculate = useCallback(() => {
    try {
      const calculated: Record<string, number | string> = {};
      Object.entries(formula).forEach(([key, expr]) => {
        let result = expr;
        Object.entries(formData).forEach(([field, value]) => {
          result = result.replace(new RegExp(`\\{${field}\\}`, 'g'), value);
        });
        try {
          calculated[key] = safeEval(result);
        } catch {
          calculated[key] = 'Hata';
        }
      });
      setResults(calculated);
    } catch {
      // silent
    }
  }, [formData, formula]);

  // Auto-calculate on load
  useEffect(() => {
    if (calculation && fields.length > 0 && !hasCalculated.current) {
      hasCalculated.current = true;
      calculate();
    }
  }, [calculation, fields, calculate]);

  // Auto-recalculate on input change
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => {
    if (!hasCalculated.current) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(calculate, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [formData, calculate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!calculation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Calculator className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">Hesaplama bulunamadı</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <div className="p-1.5 bg-gradient-to-br from-blue-500 to-violet-600 rounded-lg">
              <Calculator className="h-4 w-4 text-white" />
            </div>
            {calculation.title}
          </h1>
          {calculation.description && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{calculation.description}</p>
          )}
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-lg border-0 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-blue-500 via-violet-500 to-purple-500" />
          <div className="p-4 space-y-3">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {field.label}
                </label>
                <input
                  type={field.type === 'number' ? 'number' : 'text'}
                  value={formData[field.name] || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, [field.name]: e.target.value }))
                  }
                  placeholder={field.placeholder || ''}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            ))}

            {/* Results */}
            {results && Object.keys(results).length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                {Object.entries(results).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex justify-between items-center p-2.5 bg-gradient-to-r from-emerald-50 to-white rounded-lg border border-emerald-100"
                  >
                    <span className="text-xs font-medium text-slate-700 capitalize">
                      {key.replace(/_/g, ' ')}
                    </span>
                    <span className="text-sm font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                      {typeof value === 'number'
                        ? value.toLocaleString('tr-TR', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })
                        : value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer link */}
        <a
          href={
            typeof window !== 'undefined'
              ? window.location.origin
              : 'https://financialcalcpro.vercel.app'
          }
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1 mt-3 text-xs text-slate-500 hover:text-blue-600 transition-colors"
        >
          <span>FinancialCalcPro ile hesaplandı</span>
          <ArrowRight className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
