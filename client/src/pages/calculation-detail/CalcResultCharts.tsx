import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  Bar,
  BarChart as RechartsBarChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { PieChart as PieChartIcon, ChevronDown, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface CalculationResult {
  [key: string]: number | string;
}

interface CalcResultChartsProps {
  results: CalculationResult;
}

// Color palette for chart segments
const CHART_COLORS = [
  '#6366f1', // indigo
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
  '#3b82f6', // blue
];

type ChartView = 'pie' | 'bar';

export function CalcResultCharts({ results }: CalcResultChartsProps) {
  const [chartView, setChartView] = useState<ChartView>('pie');
  const [expanded, setExpanded] = useState(false);

  // Filter only numeric, non-zero results for charts
  const numericEntries = Object.entries(results).filter(
    ([, value]) => typeof value === 'number' && value !== 0,
  );

  // Need at least 2 numeric values for a meaningful chart
  if (numericEntries.length < 2) return null;

  const data = numericEntries.map(([key, value]) => ({
    name: key.replace(/_/g, ' '),
    value: Math.abs(value as number),
    raw: value as number,
  }));

  const formatValue = (val: number) =>
    val.toLocaleString('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length > 0) {
      const entry = payload[0].payload;
      return (
        <div className="bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-sm">
          <p className="font-semibold text-slate-800 capitalize">{entry.name}</p>
          <p className="text-emerald-600 font-bold">{formatValue(entry.raw)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="mt-4">
      <Button
        variant="ghost"
        onClick={() => setExpanded(!expanded)}
        className="w-full justify-between text-slate-600 hover:text-slate-900 hover:bg-indigo-50 rounded-xl p-3 h-auto"
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          <BarChart3 className="h-4 w-4 text-indigo-500" />
          Görsel Dağılım
        </span>
        <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="h-4 w-4" />
        </motion.div>
      </Button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <Card className="mt-2 border border-slate-100 shadow-sm">
              <CardHeader className="pb-2 pt-3 px-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-slate-700">
                    Sonuç Dağılımı
                  </CardTitle>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setChartView('pie')}
                      className={`px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                        chartView === 'pie'
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <PieChartIcon className="h-3.5 w-3.5 inline mr-1" />
                      Pasta
                    </button>
                    <button
                      onClick={() => setChartView('bar')}
                      className={`px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                        chartView === 'bar'
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <BarChart3 className="h-3.5 w-3.5 inline mr-1" />
                      Çubuk
                    </button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-2 pb-4">
                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer>
                    {chartView === 'pie' ? (
                      <PieChart>
                        <Pie
                          data={data}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          innerRadius={45}
                          paddingAngle={2}
                          label={({ name, percent }) =>
                            `${name}: %${(percent * 100).toFixed(0)}`
                          }
                          labelLine={false}
                          fontSize={11}
                        >
                          {data.map((_, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={CHART_COLORS[index % CHART_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    ) : (
                      <RechartsBarChart
                        data={data}
                        margin={{ top: 10, right: 10, left: 0, bottom: 30 }}
                      >
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 10 }}
                          angle={-25}
                          textAnchor="end"
                          interval={0}
                        />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                          {data.map((_, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={CHART_COLORS[index % CHART_COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </RechartsBarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
