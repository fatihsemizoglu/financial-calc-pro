import { useMemo, useState } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Dices, TrendingUp, AlertTriangle, Target, Wallet, BarChart3 } from 'lucide-react';
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { runMonteCarlo, buildHistogram, mulberry32, type MonteCarloResult } from '@/lib/monteCarlo';

/** Feature — Monte Carlo Simülasyonu (Phase 3 #5): binlerce rastgele senaryo ile olasılık dağılımı */
export default function MonteCarloPage() {
  useSEO({
    title: 'Monte Carlo Simülasyonu — FinancialCalcPro',
    description:
      'Yatırım birikiminizi binlerce rastgele piyasa senaryosuyla simüle edin: olasılık dağılımı, kötü/iyi senaryo bantları ve kayıp riski analizi.',
  });

  const [baslangic, setBaslangic] = useState('10000');
  const [aylikKatki, setAylikKatki] = useState('2000');
  const [getiri, setGetiri] = useState('20');
  const [volatilite, setVolatilite] = useState('25');
  const [yil, setYil] = useState('10');
  const [result, setResult] = useState<MonteCarloResult | null>(null);

  const fmt = (n: number) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(n);

  const run = () => {
    const params = {
      initialCapital: parseFloat(baslangic) || 0,
      monthlyContribution: parseFloat(aylikKatki) || 0,
      years: parseInt(yil) || 1,
      annualReturn: (parseFloat(getiri) || 0) / 100,
      annualVolatility: Math.max((parseFloat(volatilite) || 0) / 100, 0),
      simulations: 3000,
    };
    setResult(runMonteCarlo(params, mulberry32(Math.floor(Math.random() * 1e9))));
  };

  const chartData = useMemo(
    () =>
      result?.percentilePaths.map((row) => ({
        yil: `${row.year}. yıl`,
        P10: Math.round(row.p10),
        P25: Math.round(row.p25),
        Medyan: Math.round(row.p50),
        P75: Math.round(row.p75),
        P90: Math.round(row.p90),
      })) ?? [],
    [result],
  );

  const histogramData = useMemo(() => {
    if (!result) return [];
    return buildHistogram(result.finalValues, 24).map((b) => ({
      aralik: `${fmt(Math.round(b.rangeStart / 1000))}B`,
      adet: b.count,
    }));
  }, [result]);

  const lossPct = result ? (result.stats.lossProbability * 100).toFixed(1) : null;
  const gainPct = result ? ((1 - result.stats.lossProbability) * 100).toFixed(1) : null;

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-1.5 text-sm font-medium text-violet-700 mb-3">
            <Dices className="h-4 w-4" /> Monte Carlo Simülasyonu
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Yatırım Senaryosu Simülatörü</h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Birikimlerinizi 3.000 farklı rastgele piyasa senaryosunda test edin; en kötü, en iyi ve
            en muhtemel sonuçları olasılıklarla birlikte görün.
          </p>
        </div>

        {/* Girdiler */}
        <Card className="mb-6 border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <CardContent className="p-5 grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="mc-baslangic"
                className="text-xs text-slate-600 flex items-center gap-1"
              >
                <Wallet className="h-3 w-3" /> Başlangıç Sermayesi (₺)
              </Label>
              <Input
                id="mc-baslangic"
                type="number"
                min="0"
                value={baslangic}
                onChange={(e) => setBaslangic(e.target.value)}
                className="rounded-lg bg-slate-50"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mc-katki" className="text-xs text-slate-600">
                Aylık Katkı (₺)
              </Label>
              <Input
                id="mc-katki"
                type="number"
                min="0"
                value={aylikKatki}
                onChange={(e) => setAylikKatki(e.target.value)}
                className="rounded-lg bg-slate-50"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mc-yil" className="text-xs text-slate-600">
                Süre (yıl)
              </Label>
              <Input
                id="mc-yil"
                type="number"
                min="1"
                max="40"
                value={yil}
                onChange={(e) => setYil(e.target.value)}
                className="rounded-lg bg-slate-50"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mc-getiri" className="text-xs text-slate-600 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> Beklenen Yıllık Getiri (%)
              </Label>
              <Input
                id="mc-getiri"
                type="number"
                step="0.5"
                value={getiri}
                onChange={(e) => setGetiri(e.target.value)}
                className="rounded-lg bg-slate-50"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mc-vol" className="text-xs text-slate-600 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> Yıllık Volatilite (%)
              </Label>
              <Input
                id="mc-vol"
                type="number"
                min="0"
                step="1"
                value={volatilite}
                onChange={(e) => setVolatilite(e.target.value)}
                className="rounded-lg bg-slate-50"
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={run}
                className="w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white rounded-xl py-2.5 font-semibold"
              >
                <Dices className="mr-2 h-4 w-4" /> Simülasyonu Çalıştır
              </Button>
            </div>
          </CardContent>
        </Card>

        {!result && (
          <div className="text-center py-12 text-slate-500">
            Parametreleri girip <strong>Simülasyonu Çalıştır</strong>'a basın.
          </div>
        )}

        {result && (
          <>
            {/* Özet istatistikler */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              <StatCard
                label="Kötü Senaryo (P10)"
                value={`${fmt(result.stats.p10)} ₺`}
                tone="red"
                icon={<AlertTriangle className="h-4 w-4" />}
              />
              <StatCard
                label="Medyan Sonuç"
                value={`${fmt(result.stats.median)} ₺`}
                tone="blue"
                icon={<Target className="h-4 w-4" />}
              />
              <StatCard
                label="İyi Senaryo (P90)"
                value={`${fmt(result.stats.p90)} ₺`}
                tone="emerald"
                icon={<TrendingUp className="h-4 w-4" />}
              />
              <StatCard
                label="Kayıp Riski"
                value={`%${lossPct}`}
                sub={`Kazanç olasılığı: %${gainPct}`}
                tone={result.stats.lossProbability > 0.2 ? 'red' : 'slate'}
                icon={<AlertTriangle className="h-4 w-4" />}
              />
            </div>

            {/* Yüzde bant grafiği */}
            <Card className="mb-6 border-slate-200 shadow-sm rounded-2xl overflow-hidden">
              <CardContent className="p-5">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">
                  Olasılık Bantları — Yıla Göre Portföy Değeri
                </h2>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="yil" tick={{ fontSize: 12 }} />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        tickFormatter={(v: number) => `${Math.round(v / 1000)}B`}
                      />
                      <RTooltip formatter={(v) => `${Number(v).toLocaleString('tr-TR')} ₺`} />
                      <Legend />
                      <Area
                        dataKey="P90"
                        stroke="none"
                        fill="#10b981"
                        fillOpacity={0.08}
                        name="İyi bant üstü"
                      />
                      <Area
                        dataKey="P75"
                        stroke="#34d399"
                        fill="#10b981"
                        fillOpacity={0.15}
                        name="İyi senaryo"
                      />
                      <Line
                        dataKey="Medyan"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        dot={false}
                        name="Medyan"
                      />
                      <Area
                        dataKey="P25"
                        stroke="#fbbf24"
                        fill="#f59e0b"
                        fillOpacity={0.12}
                        name="Zayıf senaryo"
                      />
                      <Line
                        dataKey="P10"
                        stroke="#ef4444"
                        strokeWidth={2}
                        strokeDasharray="6 4"
                        dot={false}
                        name="Kötü senaryo"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-xs text-slate-500 mt-3">
                  Toplam yatırılan anapara: <strong>{fmt(result.stats.totalContributed)} ₺</strong>.
                  Medyanın üzerinde kalan senaryolar %50 olasılığı temsil eder.
                </p>
              </CardContent>
            </Card>

            {/* Histogram */}
            <Card className="border-slate-200 shadow-sm rounded-2xl overflow-hidden">
              <CardContent className="p-5">
                <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-violet-500" />
                  Bitiş Değeri Dağılımı ({result.finalValues.length.toLocaleString('tr-TR')}{' '}
                  senaryo)
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={histogramData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="aralik" tick={{ fontSize: 11 }} interval={3} />
                      <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                      <RTooltip formatter={(v) => `${v} senaryo`} />
                      <Area
                        dataKey="adet"
                        stroke="#8b5cf6"
                        fill="#8b5cf6"
                        fillOpacity={0.25}
                        name="Senaryo sayısı"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-xs text-slate-500 mt-3">
                  Model: aylık geometrik rassal yürüyüş (girdiğiniz getiri ortalaması, volatilite
                  standart sapma olarak kullanılır). Geçmiş performans gelecek getirinin garantisi
                  değildir.
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  tone,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  tone: 'red' | 'blue' | 'emerald' | 'slate';
  icon: React.ReactNode;
}) {
  const tones = {
    red: 'from-red-50 to-white border-red-100 text-red-700',
    blue: 'from-blue-50 to-white border-blue-100 text-blue-700',
    emerald: 'from-emerald-50 to-white border-emerald-100 text-emerald-700',
    slate: 'from-slate-50 to-white border-slate-100 text-slate-700',
  } as const;
  return (
    <div className={`rounded-2xl border bg-gradient-to-b p-4 ${tones[tone]}`}>
      <div className="flex items-center gap-1.5 text-xs font-medium opacity-80 mb-1">
        {icon} {label}
      </div>
      <div className="text-xl font-bold text-slate-900">{value}</div>
      {sub && <div className="text-[11px] text-slate-500 mt-0.5">{sub}</div>}
    </div>
  );
}
