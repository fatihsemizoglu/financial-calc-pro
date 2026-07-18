import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSEO } from '@/hooks/useSEO';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Loader2, Download, TrendingUp, BarChart3 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const KNOWN_SERIES = [
  {
    id: 'TP.FE.OK0A01',
    name: 'TÜFE (2003=100)',
    topic: 'Enflasyon',
    frequency: 'Aylık',
    unit: 'Endeks',
  },
  {
    id: 'TP.FE.OK0B01',
    name: 'Yİ-ÜFE (2003=100)',
    topic: 'Enflasyon',
    frequency: 'Aylık',
    unit: 'Endeks',
  },
  {
    id: 'TP.FA.0001',
    name: 'Politika Faizi (Haftalık Repo)',
    topic: 'Faiz',
    frequency: 'Günlük',
    unit: 'Yüzde',
  },
  {
    id: 'TP.FA.0002',
    name: 'Ağırlıklı Ortalama Fonlama Faizi',
    topic: 'Faiz',
    frequency: 'Günlük',
    unit: 'Yüzde',
  },
  {
    id: 'TP.FA.0010',
    name: 'Mevduat Faizi (1 Aya Kadar)',
    topic: 'Faiz',
    frequency: 'Günlük',
    unit: 'Yüzde',
  },
  {
    id: 'TP.FA.0011',
    name: 'Mevduat Faizi (3 Aya Kadar)',
    topic: 'Faiz',
    frequency: 'Günlük',
    unit: 'Yüzde',
  },
  {
    id: 'TP.FA.0012',
    name: 'Mevduat Faizi (6 Aya Kadar)',
    topic: 'Faiz',
    frequency: 'Günlük',
    unit: 'Yüzde',
  },
  {
    id: 'TP.FA.0013',
    name: 'Mevduat Faizi (1 Yıla Kadar)',
    topic: 'Faiz',
    frequency: 'Günlük',
    unit: 'Yüzde',
  },
  {
    id: 'TP.MK.0001',
    name: 'M1 Para Arzı',
    topic: 'Para Arzı',
    frequency: 'Aylık',
    unit: 'Bin TL',
  },
  {
    id: 'TP.MK.0002',
    name: 'M2 Para Arzı',
    topic: 'Para Arzı',
    frequency: 'Aylık',
    unit: 'Bin TL',
  },
  {
    id: 'TP.MK.0003',
    name: 'M3 Para Arzı',
    topic: 'Para Arzı',
    frequency: 'Aylık',
    unit: 'Bin TL',
  },
  { id: 'TP.DO.0001', name: 'USD/TRY', topic: 'Döviz Kuru', frequency: 'Günlük', unit: 'TL' },
  { id: 'TP.DO.0002', name: 'EUR/TRY', topic: 'Döviz Kuru', frequency: 'Günlük', unit: 'TL' },
  {
    id: 'TP.OD.0001',
    name: 'TCMB Toplam Rezervler',
    topic: 'Rezervler',
    frequency: 'Günlük',
    unit: 'Milyon USD',
  },
  {
    id: 'TP.OD.0002',
    name: 'Altın Rezervleri',
    topic: 'Rezervler',
    frequency: 'Günlük',
    unit: 'Milyon USD',
  },
  {
    id: 'TP.GR.0001',
    name: 'GSYH (Cari Fiyatlarla)',
    topic: 'GSYH',
    frequency: '3 Aylık',
    unit: 'Bin TL',
  },
  {
    id: 'TP.GR.0002',
    name: 'GSYH Büyüme Hızı',
    topic: 'GSYH',
    frequency: '3 Aylık',
    unit: 'Yüzde',
  },
];

const TOPICS = Array.from(new Set(KNOWN_SERIES.map((s) => s.topic)));

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('tr-TR', { year: 'numeric', month: 'short', day: 'numeric' });
}

function getDefaultStartDate(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 1);
  return d.toISOString().split('T')[0] || '';
}

function getDefaultEndDate(): string {
  return new Date().toISOString().split('T')[0] || '';
}

export default function TCMBEvdsPage() {
  useSEO({
    title: 'TCMB EVDS Verileri',
    description:
      'Türkiye Cumhuriyet Merkez Bankası Elektronik Veri Dağıtım Sistemi (EVDS) üzerinden enflasyon, faiz, döviz kuru ve diğer ekonomik verilere canlı erişim.',
  });

  const [selectedSeries, setSelectedSeries] = useState<string>('TP.FE.OK0A01');
  const [startDate, setStartDate] = useState(getDefaultStartDate);
  const [endDate, setEndDate] = useState(getDefaultEndDate);
  const [topicFilter, setTopicFilter] = useState<string>('all');

  const seriesInfo = KNOWN_SERIES.find((s) => s.id === selectedSeries);

  interface QueryResponse {
    series: Array<{
      serieId: string;
      serieName: string;
      data: Array<{ date: string; value: number | null }>;
    }>;
    startDate: string;
    endDate: string;
  }

  const { data, isLoading, error, refetch } = useQuery<QueryResponse>({
    queryKey: ['tcmb-evds', 'data', selectedSeries, startDate, endDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('series', selectedSeries);
      params.set('startDate', startDate);
      params.set('endDate', endDate);

      if (seriesInfo?.frequency === 'Günlük') {
        params.set('frequency', '1');
      } else if (seriesInfo?.frequency === 'Aylık') {
        params.set('frequency', '3');
      } else if (seriesInfo?.frequency === '3 Aylık') {
        params.set('frequency', '4');
      }

      const response = await fetch(`/api/tcmb-evds/data?${params.toString()}`);
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || `Veri alınamadı (${response.status})`);
      }
      return response.json();
    },
    enabled: !!selectedSeries && !!startDate && !!endDate,
    staleTime: 5 * 60 * 1000,
  });

  interface ChartRow {
    date: string;
    value: number;
  }

  const chartData: ChartRow[] = useMemo(() => {
    if (!data?.series?.[0]?.data) return [];
    return data.series[0].data
      .filter((d): d is { date: string; value: number } => d.value !== null)
      .map((d) => ({
        date: d.date,
        value: d.value,
      }));
  }, [data]);

  const filteredSeries =
    topicFilter === 'all' ? KNOWN_SERIES : KNOWN_SERIES.filter((s) => s.topic === topicFilter);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-blue-100 rounded-xl">
            <BarChart3 className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">TCMB EVDS Verileri</h1>
            <p className="text-gray-500 mt-1">Merkez Bankası Elektronik Veri Dağıtım Sistemi</p>
          </div>
        </div>

        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label>Konu</Label>
                <Select value={topicFilter} onValueChange={setTopicFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tüm Konular" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tüm Konular</SelectItem>
                    {TOPICS.map((topic) => (
                      <SelectItem key={topic} value={topic}>
                        {topic}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Seri</Label>
                <Select value={selectedSeries} onValueChange={setSelectedSeries}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seri Seçin" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {filteredSeries.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Başlangıç Tarihi</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div>
                <Label>Başlangıç Tarihi</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value || '')}
                />
              </div>

              <div>
                <Label>Bitiş Tarihi</Label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value || '')}
                />
              </div>
            </div>

            {seriesInfo && (
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="secondary">{seriesInfo.topic}</Badge>
                <Badge variant="outline">{seriesInfo.frequency}</Badge>
                <Badge variant="outline">{seriesInfo.unit}</Badge>
              </div>
            )}

            <div className="flex gap-2 mt-4">
              <Button onClick={() => refetch()} disabled={isLoading} variant="outline" size="sm">
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <TrendingUp className="w-4 h-4 mr-2" />
                )}
                Veriyi Yenile
              </Button>
              {chartData.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const csv = [
                      ['Tarih', 'Değer'].join(','),
                      ...chartData.map((d) => [d.date, d.value].join(',')),
                    ].join('\n');
                    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `evds-${selectedSeries}-${startDate}-${endDate}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  <Download className="w-4 h-4 mr-2" />
                  CSV İndir
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {error && (
          <Alert variant="destructive" className="mb-8">
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>
              Veri yüklenirken hata oluştu: {(error as any).message}
            </AlertDescription>
          </Alert>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        )}

        {!isLoading && chartData.length > 0 && (
          <Tabs defaultValue="chart">
            <TabsList className="mb-6">
              <TabsTrigger value="chart">Grafik</TabsTrigger>
              <TabsTrigger value="table">Tablo</TabsTrigger>
            </TabsList>

            <TabsContent value="chart">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{seriesInfo?.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={chartData}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 11 }}
                          tickFormatter={(val) => {
                            const d = new Date(val);
                            return d.toLocaleDateString('tr-TR', {
                              month: 'short',
                              year: '2-digit',
                            });
                          }}
                        />
                        <YAxis
                          tick={{ fontSize: 11 }}
                          tickFormatter={(val) => {
                            if (val >= 1000000) return (val / 1000000).toFixed(1) + 'M';
                            if (val >= 1000) return (val / 1000).toFixed(1) + 'B';
                            return val.toLocaleString('tr-TR');
                          }}
                        />
                        <Tooltip
                          labelFormatter={(label: string) => formatDate(label)}
                          formatter={(value: number) => [
                            value.toLocaleString('tr-TR', { maximumFractionDigits: 2 }),
                            seriesInfo?.unit || 'Değer',
                          ]}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="#2563eb"
                          strokeWidth={2}
                          dot={false}
                          name={seriesInfo?.name || selectedSeries}
                          connectNulls
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="table">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{seriesInfo?.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="max-h-[500px] overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tarih</TableHead>
                          <TableHead className="text-right">Değer ({seriesInfo?.unit})</TableHead>
                          <TableHead className="text-right">Aylık Değişim</TableHead>
                          <TableHead className="text-right">Yıllık Değişim</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {chartData.map((row, i) => {
                          const prevVal = i > 0 ? chartData[i - 1]?.value : null;
                          const yearAgoVal = chartData.find((d, j) => {
                            const dDate = new Date(d.date);
                            const rowDate = new Date(row.date);
                            dDate.setFullYear(dDate.getFullYear() + 1);
                            return dDate <= rowDate && j < i;
                          })?.value;

                          const monthlyChange =
                            prevVal && row.value ? ((row.value - prevVal) / prevVal) * 100 : null;
                          const yearlyChange =
                            yearAgoVal && row.value
                              ? ((row.value - yearAgoVal) / yearAgoVal) * 100
                              : null;

                          return (
                            <TableRow key={row.date}>
                              <TableCell className="font-medium">{formatDate(row.date)}</TableCell>
                              <TableCell className="text-right font-mono">
                                {row.value?.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) ??
                                  '-'}
                              </TableCell>
                              <TableCell className="text-right font-mono">
                                {monthlyChange !== null ? (
                                  <span
                                    className={
                                      monthlyChange >= 0 ? 'text-red-600' : 'text-green-600'
                                    }
                                  >
                                    {monthlyChange >= 0 ? '+' : ''}
                                    {monthlyChange.toFixed(2)}%
                                  </span>
                                ) : (
                                  '-'
                                )}
                              </TableCell>
                              <TableCell className="text-right font-mono">
                                {yearlyChange !== null ? (
                                  <span
                                    className={
                                      yearlyChange >= 0 ? 'text-red-600' : 'text-green-600'
                                    }
                                  >
                                    {yearlyChange >= 0 ? '+' : ''}
                                    {yearlyChange.toFixed(2)}%
                                  </span>
                                ) : (
                                  '-'
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        {!isLoading && !error && chartData.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-20 text-gray-400">
              <BarChart3 className="w-12 h-12 mb-4" />
              <p className="text-lg font-medium">Veri bulunamadı</p>
              <p className="text-sm">Lütfen farklı bir seri veya tarih aralığı seçin.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
