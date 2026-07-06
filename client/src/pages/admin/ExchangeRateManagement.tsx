import { useState, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import {
  RefreshCw,
  TrendingUp,
  DollarSign,
  CircleDollarSign,
  Percent,
  Search,
  SearchX,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface RateItem {
  code: string;
  name: string;
  buying: number;
  selling: number;
  change: number;
}

interface RawExchangeRate {
  currency_code: string;
  currency_name: string;
  unit: number;
  buy_rate: number | null;
  sell_rate: number | null;
  forex_buy: number | null;
  forex_sell: number | null;
}

interface RawGoldPrice {
  gold_type: string;
  display_name: string;
  buy_rate: number | null;
  sell_rate: number | null;
  change_rate: number | null;
}

interface RawInterestRate {
  rate_type: string;
  display_name: string;
  avg_rate: number | null;
  min_rate: number | null;
  max_rate: number | null;
  term_months: number | null;
  bank_count: number | null;
}

interface RatesData {
  exchangeRates: RawExchangeRate[];
  goldPrices: RawGoldPrice[];
  interestRates: RawInterestRate[];
  lastUpdate: string;
  source: string;
}

function ExchangeRateTable({ rates }: { rates: RawExchangeRate[] | undefined }) {
  const [search, setSearch] = useState('');

  const items = useMemo(
    () =>
      (rates || []).map((r) => ({
        code: r.currency_code,
        name: r.currency_name,
        buying: r.buy_rate ?? r.forex_buy ?? 0,
        selling: r.sell_rate ?? r.forex_sell ?? 0,
        change: 0,
      })),
    [rates],
  );

  const filtered = items.filter(
    (r) =>
      r.code.toLowerCase().includes(search.toLowerCase()) ||
      r.name.toLowerCase().includes(search.toLowerCase()),
  );

  if (items.length === 0) {
    return <EmptyState />;
  }

  return (
    <div>
      <SearchInput value={search} onChange={setSearch} />
      <table className="w-full">
        <thead>
          <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
            <th className="pb-3 font-medium">Kod</th>
            <th className="pb-3 font-medium">Ad</th>
            <th className="pb-3 font-medium text-right">Alış</th>
            <th className="pb-3 font-medium text-right">Satış</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filtered.map((item, idx) => (
            <motion.tr
              key={item.code}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
              className="hover:bg-slate-50 transition-colors"
            >
              <td className="py-3">
                <span className="font-mono font-bold text-slate-900">{item.code}</span>
              </td>
              <td className="py-3">
                <span className="text-slate-700">{item.name}</span>
              </td>
              <td className="py-3 text-right">
                <span className="font-mono text-slate-900">{item.buying.toFixed(4)}</span>
              </td>
              <td className="py-3 text-right">
                <span className="font-mono text-slate-900">{item.selling.toFixed(4)}</span>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GoldPricesTable({ rates }: { rates: RawGoldPrice[] | undefined }) {
  const [search, setSearch] = useState('');

  const items = useMemo(
    () =>
      (rates || []).map((r) => ({
        code: r.gold_type,
        name: r.display_name,
        buying: r.buy_rate ?? 0,
        selling: r.sell_rate ?? 0,
        change: r.change_rate ?? 0,
      })),
    [rates],
  );

  const filtered = items.filter(
    (r) =>
      r.code.toLowerCase().includes(search.toLowerCase()) ||
      r.name.toLowerCase().includes(search.toLowerCase()),
  );

  if (items.length === 0) {
    return <EmptyState />;
  }

  return (
    <div>
      <SearchInput value={search} onChange={setSearch} />
      <table className="w-full">
        <thead>
          <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
            <th className="pb-3 font-medium">Tür</th>
            <th className="pb-3 font-medium">Ad</th>
            <th className="pb-3 font-medium text-right">Alış</th>
            <th className="pb-3 font-medium text-right">Satış</th>
            <th className="pb-3 font-medium text-right">Değişim</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filtered.map((item, idx) => (
            <motion.tr
              key={item.code}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
              className="hover:bg-slate-50 transition-colors"
            >
              <td className="py-3">
                <span className="font-mono font-bold text-slate-900">{item.code}</span>
              </td>
              <td className="py-3">
                <span className="text-slate-700">{item.name}</span>
              </td>
              <td className="py-3 text-right">
                <span className="font-mono text-slate-900">{item.buying.toFixed(2)}</span>
              </td>
              <td className="py-3 text-right">
                <span className="font-mono text-slate-900">{item.selling.toFixed(2)}</span>
              </td>
              <td className="py-3 text-right">
                <span
                  className={`font-mono ${item.change >= 0 ? 'text-emerald-600' : 'text-red-600'}`}
                >
                  {item.change >= 0 ? '+' : ''}
                  {item.change.toFixed(2)}%
                </span>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InterestRatesTable({ rates }: { rates: RawInterestRate[] | undefined }) {
  const [search, setSearch] = useState('');

  const items = useMemo(
    () =>
      (rates || []).map((r) => ({
        code: r.rate_type,
        name: r.display_name,
        buying: r.avg_rate ?? 0,
        selling: r.max_rate ?? 0,
        change: 0,
        min_rate: r.min_rate,
        max_rate: r.max_rate,
        term_months: r.term_months,
        bank_count: r.bank_count,
      })),
    [rates],
  );

  const filtered = items.filter(
    (r) =>
      r.code.toLowerCase().includes(search.toLowerCase()) ||
      r.name.toLowerCase().includes(search.toLowerCase()),
  );

  if (items.length === 0) {
    return <EmptyState />;
  }

  return (
    <div>
      <SearchInput value={search} onChange={setSearch} />
      <table className="w-full">
        <thead>
          <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
            <th className="pb-3 font-medium">Tür</th>
            <th className="pb-3 font-medium">Ad</th>
            <th className="pb-3 font-medium text-right">Ort. Oran</th>
            <th className="pb-3 font-medium text-right">Min</th>
            <th className="pb-3 font-medium text-right">Max</th>
            <th className="pb-3 font-medium text-right">Banka</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filtered.map((item, idx) => (
            <motion.tr
              key={item.code}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
              className="hover:bg-slate-50 transition-colors"
            >
              <td className="py-3">
                <span className="font-mono font-bold text-slate-900">{item.code}</span>
              </td>
              <td className="py-3">
                <span className="text-slate-700">
                  {item.name}
                  {item.term_months ? ` (${item.term_months} Ay)` : ''}
                </span>
              </td>
              <td className="py-3 text-right">
                <span className="font-mono text-slate-900">%{item.buying.toFixed(2)}</span>
              </td>
              <td className="py-3 text-right">
                <span className="font-mono text-slate-500">
                  %{item.min_rate?.toFixed(2) ?? '-'}
                </span>
              </td>
              <td className="py-3 text-right">
                <span className="font-mono text-slate-500">
                  %{item.max_rate?.toFixed(2) ?? '-'}
                </span>
              </td>
              <td className="py-3 text-right">
                <span className="font-mono text-slate-500">{item.bank_count ?? '-'}</span>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SearchInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative mb-4">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
      <Input
        placeholder="Ara..."
        className="pl-9 w-64 rounded-lg"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12 text-slate-500">
      <SearchX className="h-12 w-12 mx-auto mb-3 text-slate-300" />
      <p>Veri bulunamadı. Kurları Güncelle butonuna tıklayarak verileri çekebilirsiniz.</p>
    </div>
  );
}

export default function ExchangeRateManagement() {
  const { toast } = useToast();

  const { data: rates, isLoading } = useQuery<RatesData>({
    queryKey: ['/api/rates'],
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
  });

  const refreshMutation = useMutation({
    mutationFn: async () => apiRequest('POST', '/api/rates/refresh', {}),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['/api/rates'] });
      await queryClient.refetchQueries({ queryKey: ['/api/rates'] });
      toast({ title: 'Kurlar güncellendi' });
    },
    onError: (err: any) => {
      toast({
        title: 'Hata',
        description: err?.message || 'Kurlar güncellenemedi',
        variant: 'destructive',
      });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl shadow-lg shadow-emerald-500/20">
            <DollarSign className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Kur Yönetimi</h1>
            <p className="text-sm text-slate-500">
              {rates?.lastUpdate
                ? `Son güncelleme: ${new Date(rates.lastUpdate).toLocaleString('tr-TR')} — Kaynak: ${rates.source}`
                : 'Döviz kurları, altın fiyatları ve faiz oranları'}
            </p>
          </div>
        </div>
        <Button
          onClick={() => refreshMutation.mutate()}
          disabled={refreshMutation.isPending}
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${refreshMutation.isPending ? 'animate-spin' : ''}`} />
          {refreshMutation.isPending ? 'Güncelleniyor...' : 'Kurları Güncelle'}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : (
        <Tabs defaultValue="exchange">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="exchange" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Döviz Kurları
            </TabsTrigger>
            <TabsTrigger value="gold" className="gap-2">
              <CircleDollarSign className="h-4 w-4" />
              Altın Fiyatları
            </TabsTrigger>
            <TabsTrigger value="interest" className="gap-2">
              <Percent className="h-4 w-4" />
              Faiz Oranları
            </TabsTrigger>
          </TabsList>
          <div className="mt-6">
            <TabsContent value="exchange">
              <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-emerald-500" />
                    Döviz Kurları
                  </CardTitle>
                  <CardDescription>Güncel döviz alış-satış fiyatları</CardDescription>
                </CardHeader>
                <CardContent>
                  <ExchangeRateTable rates={rates?.exchangeRates} />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="gold">
              <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CircleDollarSign className="h-5 w-5 text-amber-500" />
                    Altın Fiyatları
                  </CardTitle>
                  <CardDescription>Güncel altın fiyatları</CardDescription>
                </CardHeader>
                <CardContent>
                  <GoldPricesTable rates={rates?.goldPrices} />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="interest">
              <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Percent className="h-5 w-5 text-blue-500" />
                    Faiz Oranları
                  </CardTitle>
                  <CardDescription>Güncel faiz oranları</CardDescription>
                </CardHeader>
                <CardContent>
                  <InterestRatesTable rates={rates?.interestRates} />
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      )}
    </div>
  );
}
