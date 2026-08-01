import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSEO } from '@/hooks/useSEO';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart3, TrendingUp, Users, DollarSign } from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

interface TuikIndicatorSummary {
  id: string;
  name: string;
  unit: string;
  category: string;
}
interface TuikIndicator extends TuikIndicatorSummary {
  yearlyData: { year: number; value: number }[];
}

const CAT_LABELS: Record<string, string> = {
  demografi: 'Demografi',
  istihdam: 'İstihdam',
  fiyatlar: 'Fiyatlar',
  ekonomi: 'Ekonomi',
  'dis-ticaret': 'Dış Ticaret',
};
const CAT_ICONS: Record<string, any> = {
  demografi: Users,
  istihdam: Users,
  fiyatlar: TrendingUp,
  ekonomi: DollarSign,
  'dis-ticaret': BarChart3,
};

/** Feature #12 — TÜİK/Resmi İstatistik Görselleştirme */
export default function TUIKIstatistikPage() {
  useSEO({
    title: 'TÜİK Resmi İstatistikler — FinancialCalcPro',
    description:
      'TÜİK resmi istatistiklerini grafiklerle görselleştirin: nüfus, işsizlik, enflasyon, büyüme.',
  });

  const [selectedId, setSelectedId] = useState('tuik-enflasyon-yillik');
  const { data: indicatorsData } = useQuery<{ data: TuikIndicatorSummary[] }>({
    queryKey: ['/api/tuik/indicators'],
    staleTime: 60 * 60 * 1000,
  });
  const { data: indicator } = useQuery<TuikIndicator>({
    queryKey: [`/api/tuik/indicators/${selectedId}`],
    enabled: !!selectedId,
    staleTime: 60 * 60 * 1000,
  });

  const indicators = indicatorsData?.data || [];
  const chartData = (indicator?.yearlyData || []).map((d) => ({
    year: d.year.toString(),
    value: d.value,
  }));
  const isPercent = indicator?.unit === '%';
  const Icon = indicator ? CAT_ICONS[indicator.category] || BarChart3 : BarChart3;

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-red-100 px-4 py-1.5 text-sm font-medium text-red-700 mb-3">
            <BarChart3 className="h-4 w-4" /> TÜİK Resmi İstatistikler
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Türkiye Resmi İstatistik Görselleştirme
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            TÜİK tarafından yayımlanan resmi istatistikleri interaktif grafiklerle inceleyin.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {indicators.map((ind) => (
            <button
              key={ind.id}
              onClick={() => setSelectedId(ind.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                ind.id === selectedId
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white border-transparent shadow-lg'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
              }`}
            >
              {ind.name}
            </button>
          ))}
        </div>

        {indicator && (
          <Card className="bg-white shadow-xl border-0 rounded-2xl overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-emerald-500 to-cyan-500" />
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-cyan-100 flex items-center justify-center">
                  <Icon className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{indicator.name}</h2>
                  <p className="text-sm text-slate-500">
                    {CAT_LABELS[indicator.category] || indicator.category} • Birim: {indicator.unit}
                  </p>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={360}>
                {isPercent ? (
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="year" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} unit="%" />
                    <RTooltip
                      formatter={(v: number) => `%${v}`}
                      contentStyle={{
                        borderRadius: 12,
                        border: 'none',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="value"
                      name={indicator.name}
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 5, fill: '#10b981' }}
                    />
                  </LineChart>
                ) : (
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="year" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <RTooltip
                      formatter={(v: number) =>
                        new Intl.NumberFormat('tr-TR').format(v) + ' ' + indicator.unit
                      }
                      contentStyle={{
                        borderRadius: 12,
                        border: 'none',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="value"
                      name={indicator.name}
                      fill="#10b981"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                )}
              </ResponsiveContainer>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-2 px-3 text-slate-600 font-medium">Yıl</th>
                      <th className="text-right py-2 px-3 text-slate-600 font-medium">Değer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {indicator.yearlyData
                      .slice()
                      .reverse()
                      .map((row) => (
                        <tr key={row.year} className="border-b border-slate-100">
                          <td className="py-2 px-3 text-slate-700">{row.year}</td>
                          <td className="py-2 px-3 text-right font-medium text-slate-900">
                            {new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(
                              row.value,
                            )}{' '}
                            {indicator.unit}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        <p className="text-center text-xs text-slate-400 mt-6">
          Veriler TÜİK resmi yayımlarından derlenmiştir. Bilgilendirme amaçlıdır.
        </p>
      </div>
    </div>
  );
}
