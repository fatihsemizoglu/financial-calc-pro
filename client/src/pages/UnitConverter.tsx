import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Ruler, Weight, Thermometer, Maximize2, Beaker, Gauge } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useSEO } from '@/hooks/useSEO';

// ─── Conversion Definitions ───────────────────────────────────
interface UnitDef {
  id: string;
  label: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

interface Category {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  units: UnitDef[];
}

const CATEGORIES: Category[] = [
  {
    id: 'length',
    label: 'Uzunluk',
    icon: Ruler,
    gradient: 'from-blue-500 to-cyan-500',
    units: [
      { id: 'mm', label: 'Milimetre (mm)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'cm', label: 'Santimetre (cm)', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
      { id: 'm', label: 'Metre (m)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'km', label: 'Kilometre (km)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'in', label: 'İnç (in)', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
      { id: 'ft', label: 'Fit (ft)', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      { id: 'yd', label: 'Yarda (yd)', toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
      { id: 'mi', label: 'Mil (mi)', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
    ],
  },
  {
    id: 'weight',
    label: 'Ağırlık',
    icon: Weight,
    gradient: 'from-emerald-500 to-green-500',
    units: [
      {
        id: 'mg',
        label: 'Miligram (mg)',
        toBase: (v) => v / 1000000,
        fromBase: (v) => v * 1000000,
      },
      { id: 'g', label: 'Gram (g)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'kg', label: 'Kilogram (kg)', toBase: (v) => v, fromBase: (v) => v },
      { id: 't', label: 'Ton (t)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'oz', label: 'Ons (oz)', toBase: (v) => v * 0.0283495, fromBase: (v) => v / 0.0283495 },
      { id: 'lb', label: 'Pound (lb)', toBase: (v) => v * 0.453592, fromBase: (v) => v / 0.453592 },
    ],
  },
  {
    id: 'temperature',
    label: 'Sıcaklık',
    icon: Thermometer,
    gradient: 'from-red-500 to-orange-500',
    units: [
      { id: 'c', label: 'Celsius (°C)', toBase: (v) => v, fromBase: (v) => v },
      {
        id: 'f',
        label: 'Fahrenheit (°F)',
        toBase: (v) => (v - 32) * (5 / 9),
        fromBase: (v) => v * (9 / 5) + 32,
      },
      { id: 'k', label: 'Kelvin (K)', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  {
    id: 'area',
    label: 'Alan',
    icon: Maximize2,
    gradient: 'from-violet-500 to-purple-500',
    units: [
      { id: 'mm2', label: 'mm²', toBase: (v) => v / 1e6, fromBase: (v) => v * 1e6 },
      { id: 'cm2', label: 'cm²', toBase: (v) => v / 1e4, fromBase: (v) => v * 1e4 },
      { id: 'm2', label: 'm²', toBase: (v) => v, fromBase: (v) => v },
      { id: 'km2', label: 'km²', toBase: (v) => v * 1e6, fromBase: (v) => v / 1e6 },
      { id: 'ha', label: 'Hektar (ha)', toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
      { id: 'acre', label: 'Dönüm', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    ],
  },
  {
    id: 'volume',
    label: 'Hacim',
    icon: Beaker,
    gradient: 'from-amber-500 to-yellow-500',
    units: [
      { id: 'ml', label: 'Mililitre (ml)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'l', label: 'Litre (L)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'm3', label: 'm³', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'gal', label: 'Galon (gal)', toBase: (v) => v * 3.78541, fromBase: (v) => v / 3.78541 },
      { id: 'cup', label: 'Su bardağı', toBase: (v) => v * 0.24, fromBase: (v) => v / 0.24 },
    ],
  },
  {
    id: 'speed',
    label: 'Hız',
    icon: Gauge,
    gradient: 'from-pink-500 to-rose-500',
    units: [
      { id: 'ms', label: 'm/s', toBase: (v) => v, fromBase: (v) => v },
      { id: 'kmh', label: 'km/s', toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
      { id: 'mph', label: 'mph', toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
      { id: 'knot', label: 'Knot', toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
    ],
  },
];

function formatNumber(n: number): string {
  if (Math.abs(n) >= 1e9) return n.toExponential(4);
  if (Number.isInteger(n)) return n.toLocaleString('tr-TR');
  const decimals = Math.abs(n) < 0.01 ? 6 : Math.abs(n) < 1 ? 4 : 2;
  return n.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: decimals });
}

export default function UnitConverter() {
  const [activeCategory, setActiveCategory] = useState<string>('length');
  const [fromUnit, setFromUnit] = useState<string>('m');
  const [toUnit, setToUnit] = useState<string>('km');
  const [inputValue, setInputValue] = useState<string>('1');

  const category = CATEGORIES.find((c) => c.id === activeCategory)!;

  const convert = useCallback(
    (val: number, from: string, to: string): number => {
      const fromDef = category.units.find((u) => u.id === from);
      const toDef = category.units.find((u) => u.id === to);
      if (!fromDef || !toDef) return 0;
      return toDef.fromBase(fromDef.toBase(val));
    },
    [category],
  );

  const numericValue = parseFloat(inputValue) || 0;
  const result = convert(numericValue, fromUnit, toUnit);

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const handleCategoryChange = (catId: string) => {
    const cat = CATEGORIES.find((c) => c.id === catId);
    if (cat && cat.units.length >= 2 && cat.units[0] && cat.units[1]) {
      setActiveCategory(catId);
      setFromUnit(cat.units[0].id);
      setToUnit(cat.units[1].id);
      setInputValue('1');
    }
  };

  useSEO({
    title: 'Birim Dönüştürücü | FinancialCalcPro',
    description:
      'Uzunluk, ağırlık, sıcaklık, alan, hacim ve hız birimlerini anında dönüştürün. Ücretsiz online birim dönüştürücü.',
    keywords: [
      'birim dönüştürücü',
      'uzunluk',
      'ağırlık',
      'sıcaklık',
      'alan',
      'hacim',
      'hız',
      'metre',
      'kilometre',
      'kilogram',
    ],
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-emerald-50/20">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(59,130,246,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(16,185,129,0.08),transparent_50%)]" />
        <div className="relative max-w-4xl mx-auto px-4 pt-16 pb-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-emerald-100 rounded-full text-sm font-medium text-slate-700 mb-6">
              <ArrowLeftRight className="h-4 w-4 text-blue-600" />
              Birim Dönüştürücü
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">
              Anında Birim{' '}
              <span className="text-transparent bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text">
                Dönüşümü
              </span>
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              6 farklı kategoride yüzlerce birim dönüşümünü ücretsiz yapın.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-16">
        {/* Category Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-2 justify-center mb-8"
        >
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.id)}
                className={`
                  flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${
                    isActive
                      ? `bg-gradient-to-r ${cat.gradient} text-white shadow-lg shadow-blue-500/20`
                      : 'bg-white/80 text-slate-600 hover:bg-white hover:shadow-md border border-slate-200'
                  }
                `}
              >
                <Icon className="h-4 w-4" />
                {cat.label}
              </button>
            );
          })}
        </motion.div>

        {/* Converter Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-white/90 backdrop-blur-xl border-0 shadow-2xl overflow-hidden">
            <div className={`h-1.5 bg-gradient-to-r ${category.gradient}`} />
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div
                  className={`p-2.5 rounded-xl bg-gradient-to-br ${category.gradient} shadow-lg`}
                >
                  <category.icon className="h-5 w-5 text-white" />
                </div>
                {category.label} Dönüştürücü
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* From */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-600">Kaynak Birim</label>
                <div className="flex gap-3">
                  <Select value={fromUnit} onValueChange={setFromUnit}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {category.units.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="flex-1 text-lg font-semibold"
                    placeholder="Değer girin"
                  />
                </div>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleSwap}
                  className="rounded-full h-10 w-10 hover:bg-slate-100 transition-transform hover:rotate-180 duration-300"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </Button>
              </div>

              {/* To */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-600">Hedef Birim</label>
                <div className="flex gap-3">
                  <Select value={toUnit} onValueChange={setToUnit}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {category.units.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex-1 flex items-center bg-gradient-to-r from-slate-50 to-emerald-50 border-2 border-emerald-200 rounded-lg px-4">
                    <span className="text-xl font-bold text-emerald-700">
                      {formatNumber(result)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick reference */}
              <div className="pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-500 text-center">
                  <strong className="text-slate-700">{inputValue || '0'}</strong>{' '}
                  {category.units.find((u) => u.id === fromUnit)?.label} ={' '}
                  <strong className="text-emerald-700">{formatNumber(result)}</strong>{' '}
                  {category.units.find((u) => u.id === toUnit)?.label}
                </p>
              </div>

              {/* All conversions table */}
              {category.units.length > 3 && (
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-sm font-medium text-slate-600 mb-3">
                    {inputValue || '0'} {category.units.find((u) => u.id === fromUnit)?.label} diğer
                    birimlerde:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {category.units
                      .filter((u) => u.id !== fromUnit)
                      .map((u) => {
                        const converted = convert(numericValue, fromUnit, u.id);
                        return (
                          <div
                            key={u.id}
                            className={`px-3 py-2 rounded-lg text-sm ${
                              u.id === toUnit
                                ? 'bg-emerald-100 text-emerald-800 font-semibold'
                                : 'bg-slate-50 text-slate-700'
                            }`}
                          >
                            <span className="text-slate-500 text-xs">{u.label.split('(')[0]}</span>
                            <br />
                            <span className="font-medium">{formatNumber(converted)}</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
