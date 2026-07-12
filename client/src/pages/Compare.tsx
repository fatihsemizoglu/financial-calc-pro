import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, Search, X, Plus, GitCompare, TrendingUp, TrendingDown } from 'lucide-react';
import { SEO, Breadcrumb } from '@/components/EnhancedSEO';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link } from 'wouter';
import { useCalculationsPaginated } from '@/lib/apiQueries';
import { useComparisonBasket } from '@/contexts/ComparisonBasketContext';
import type { CalculationData } from '@/lib/api';

const MAX_COMPARE = 3;

interface CalculationField {
  name: string;
  label: string;
  type: string;
  placeholder?: string;
}

function parseFields(fields: unknown): CalculationField[] {
  if (Array.isArray(fields)) return fields as CalculationField[];
  if (typeof fields === 'string') {
    try {
      const parsed = JSON.parse(fields);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function parseFormula(formula: string | null | undefined): Record<string, string> {
  if (!formula) return {};
  try {
    return JSON.parse(formula);
  } catch {
    return {};
  }
}

function safeEval(expression: string): number {
  const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');
  if (!sanitized.trim()) return 0;
  try {
    // eslint-disable-next-line no-new-func
    return Function(`"use strict"; return (${sanitized})`)() as number;
  } catch {
    return 0;
  }
}

export default function Compare() {
  const [selectedCalcs, setSelectedCalcs] = useState<CalculationData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [formDataMap, setFormDataMap] = useState<Record<string, Record<string, string>>>({});
  const [resultsMap, setResultsMap] = useState<Record<string, Record<string, number | string>>>({});
  const { items: basketItems } = useComparisonBasket();

  // Fetch calculations for the selector
  const { data: paginatedData } = useCalculationsPaginated(1, 100, {
    search: searchQuery || undefined,
  });
  const availableCalcs = paginatedData?.data || [];

  // Load basket items into comparison on mount
  const initialLoadDone = useRef(false);
  useEffect(() => {
    if (initialLoadDone.current || !paginatedData?.data || basketItems.length === 0) return;
    initialLoadDone.current = true;
    const allCalcs = paginatedData.data as CalculationData[];
    basketItems.forEach((basketItem) => {
      const match = allCalcs.find(
        (c) => c.slug === basketItem.slug || String(c.id) === basketItem.slug,
      );
      if (
        match &&
        !selectedCalcs.some((c) => c.id === match.id) &&
        selectedCalcs.length < MAX_COMPARE
      ) {
        setSelectedCalcs((prev) => [...prev, match]);
        setFormDataMap((prev) => ({
          ...prev,
          [match.id]: basketItem.formData || {},
        }));
        if (basketItem.results && Object.keys(basketItem.results).length > 0) {
          setResultsMap((prev) => ({
            ...prev,
            [match.id]: basketItem.results,
          }));
        }
      }
    });
  }, [paginatedData?.data, basketItems, selectedCalcs]);

  const addCalculation = useCallback(
    (calc: CalculationData) => {
      if (selectedCalcs.length >= MAX_COMPARE) return;
      if (selectedCalcs.some((c) => c.id === calc.id)) return;
      setSelectedCalcs((prev) => [...prev, calc]);

      // Initialize form data for this calculation
      const fields = parseFields(calc.fields);
      const initial: Record<string, string> = {};
      fields.forEach((f) => (initial[f.name] = ''));
      setFormDataMap((prev) => ({ ...prev, [calc.id]: initial }));
    },
    [selectedCalcs],
  );

  const removeCalculation = useCallback((id: string) => {
    setSelectedCalcs((prev) => prev.filter((c) => c.id !== id));
    setFormDataMap((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setResultsMap((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const updateField = useCallback((calcId: string, field: string, value: string) => {
    setFormDataMap((prev) => ({
      ...prev,
      [calcId]: { ...prev[calcId], [field]: value },
    }));
  }, []);

  const calculateResult = useCallback(
    (calc: CalculationData) => {
      const formData = formDataMap[calc.id] || {};
      const formula = parseFormula(calc.formula);
      const results: Record<string, number | string> = {};

      Object.entries(formula).forEach(([key, expression]) => {
        let result = expression;
        Object.entries(formData).forEach(([field, value]) => {
          result = result.replace(new RegExp(`\\{${field}\\}`, 'g'), value);
        });
        try {
          results[key] = safeEval(result);
        } catch {
          results[key] = 'Hata';
        }
      });

      setResultsMap((prev) => ({ ...prev, [calc.id]: results }));
    },
    [formDataMap],
  );

  const calculateAll = useCallback(() => {
    selectedCalcs.forEach(calculateResult);
  }, [selectedCalcs, calculateResult]);

  // Collect all unique result keys across all calculations
  const allResultKeys = useMemo(() => {
    const keys = new Set<string>();
    Object.values(resultsMap).forEach((results) => {
      Object.keys(results).forEach((k) => keys.add(k));
    });
    return Array.from(keys);
  }, [resultsMap]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <SEO
        title="Hesaplama Karşılaştırma"
        description="Farklı finansal hesaplamaları yan yana karşılaştırın."
        keywords={['karşılaştırma', 'hesaplama karşılaştırma', 'finansal karşılaştırma']}
        type="website"
        url={`${window.location.origin}/karsilastir`}
      />

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Breadcrumb
          items={[
            { name: 'Anasayfa', url: '/' },
            { name: 'Karşılaştır', url: '/karsilastir' },
          ]}
          className="mb-6"
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <Badge className="px-4 py-1.5 bg-gradient-to-r from-blue-100 to-cyan-100 border border-blue-300 text-blue-900 text-sm font-semibold rounded-full mb-4">
            <GitCompare className="h-4 w-4 mr-2" />
            Karşılaştırma Aracı
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
            Hesaplamaları Karşılaştır
          </h1>
          <p className="text-slate-600 max-w-xl mx-auto">
            En fazla {MAX_COMPARE} hesaplamayı yan yana karşılaştırarak sonuçları analiz edin.
          </p>
        </motion.div>

        {/* Calculator Selector */}
        {selectedCalcs.length < MAX_COMPARE && (
          <Card className="mb-6 bg-white shadow-lg border-0 rounded-2xl overflow-hidden">
            <CardContent className="p-5">
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Hesaplama ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-50 border-slate-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                {availableCalcs
                  .filter((c) => !selectedCalcs.some((s) => s.id === c.id))
                  .slice(0, 12)
                  .map((calc) => (
                    <button
                      key={calc.id}
                      onClick={() => addCalculation(calc)}
                      className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all text-left group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                        <Calculator className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-medium text-slate-700 group-hover:text-blue-700 line-clamp-2">
                        {calc.title}
                      </span>
                      <Plus className="w-4 h-4 text-slate-400 group-hover:text-blue-500 flex-shrink-0 ml-auto" />
                    </button>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Selected Calculations - Input Forms */}
        {selectedCalcs.length > 0 && (
          <>
            <div
              className={`grid gap-4 mb-6 ${
                selectedCalcs.length === 1
                  ? 'grid-cols-1 max-w-lg mx-auto'
                  : selectedCalcs.length === 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1 md:grid-cols-3'
              }`}
            >
              {selectedCalcs.map((calc) => {
                const fields = parseFields(calc.fields);
                const formData = formDataMap[calc.id] || {};
                return (
                  <Card
                    key={calc.id}
                    className="bg-white shadow-lg border-0 rounded-2xl overflow-hidden"
                  >
                    <div className="h-1 bg-gradient-to-r from-blue-500 to-cyan-500" />
                    <CardHeader className="pb-2 p-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-bold text-slate-900 line-clamp-2">
                          {calc.title}
                        </CardTitle>
                        <button
                          onClick={() => removeCalculation(calc.id)}
                          className="p-1 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                          aria-label="Kaldır"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0 space-y-3">
                      {fields.map((field) => (
                        <div key={field.name} className="space-y-1">
                          <Label
                            htmlFor={`${calc.id}-${field.name}`}
                            className="text-xs text-slate-600"
                          >
                            {field.label}
                          </Label>
                          <Input
                            id={`${calc.id}-${field.name}`}
                            type={field.type}
                            placeholder={field.placeholder || `${field.label} girin`}
                            value={formData[field.name] || ''}
                            onChange={(e) => updateField(calc.id, field.name, e.target.value)}
                            className="h-9 text-sm bg-slate-50 border-slate-200 rounded-lg"
                          />
                        </div>
                      ))}
                      <Button
                        onClick={() => calculateResult(calc)}
                        size="sm"
                        className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs rounded-lg"
                      >
                        Hesapla
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Compare All Button */}
            <div className="flex justify-center mb-6">
              <Button
                onClick={calculateAll}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold px-8 shadow-lg"
              >
                <GitCompare className="mr-2 h-4 w-4" />
                Tümünü Karşılaştır
              </Button>
            </div>

            {/* Comparison Results Table with Diff Highlighting */}
            {allResultKeys.length > 0 && (
              <Card className="bg-white shadow-xl border-0 rounded-2xl overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-slate-900 flex items-center gap-2">
                    <GitCompare className="h-5 w-5 text-emerald-600" />
                    Karşılaştırma Sonuçları
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-3 px-4 font-semibold text-slate-700">
                            Sonuç
                          </th>
                          {selectedCalcs.map((calc, idx) => (
                            <th
                              key={calc.id}
                              className="text-center py-3 px-4 font-semibold text-slate-700"
                            >
                              <span className="line-clamp-2 text-xs">
                                {idx === 0 && selectedCalcs.length > 1 ? (
                                  <span className="inline-flex items-center gap-1">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                    {calc.title}
                                  </span>
                                ) : (
                                  calc.title
                                )}
                              </span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <AnimatePresence>
                          {allResultKeys.map((key) => {
                            const values = selectedCalcs.map((calc) => resultsMap[calc.id]?.[key]);
                            const numValues = values.filter(
                              (v): v is number => typeof v === 'number',
                            );
                            const best = numValues.length > 0 ? Math.max(...numValues) : null;
                            const worst = numValues.length > 0 ? Math.min(...numValues) : null;
                            return (
                              <motion.tr
                                key={key}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.2 }}
                                className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                              >
                                <td className="py-3 px-4 font-medium text-slate-600 capitalize">
                                  {key.replace(/_/g, ' ')}
                                </td>
                                {selectedCalcs.map((calc) => {
                                  const value = resultsMap[calc.id]?.[key];
                                  const display =
                                    value !== undefined
                                      ? typeof value === 'number'
                                        ? value.toLocaleString('tr-TR', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                          })
                                        : value
                                      : '-';
                                  const isBest =
                                    typeof value === 'number' &&
                                    best !== null &&
                                    value === best &&
                                    numValues.length > 1;
                                  const isWorst =
                                    typeof value === 'number' &&
                                    worst !== null &&
                                    value === worst &&
                                    numValues.length > 1 &&
                                    value !== best;
                                  return (
                                    <td
                                      key={calc.id}
                                      className={`py-3 px-4 text-center font-bold transition-colors ${
                                        isBest
                                          ? 'bg-emerald-50 text-emerald-700'
                                          : isWorst
                                            ? 'bg-red-50 text-red-700'
                                            : 'text-slate-900'
                                      }`}
                                    >
                                      <span className="inline-flex items-center gap-1">
                                        {isBest && (
                                          <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                                        )}
                                        {isWorst && (
                                          <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                                        )}
                                        {display}
                                      </span>
                                    </td>
                                  );
                                })}
                              </motion.tr>
                            );
                          })}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  </div>
                  {selectedCalcs.length > 1 && (
                    <div className="flex items-center justify-center gap-4 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3 text-emerald-500" /> En iyi değer
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingDown className="h-3 w-3 text-red-500" /> En düşük değer
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        )}

        {selectedCalcs.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
              <GitCompare className="h-10 w-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-700 mb-2">
              Karşılaştırmak istediğiniz hesaplamaları seçin
            </h3>
            <p className="text-slate-500 mb-4">
              Yukarıdaki arama kutusunu kullanarak hesaplamaları bulabilir ve ekleyebilirsiniz.
            </p>
            <Link href="/hesaplamalar">
              <Button variant="outline" className="rounded-xl">
                <Calculator className="mr-2 h-4 w-4" />
                Tüm Hesaplamaları Gör
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
