import { useState } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface RateItem {
  code: string;
  name: string;
  buying: number;
  selling: number;
  change: number;
  updatedAt: string;
}

interface RatesData {
  exchangeRates: RateItem[];
  goldPrices: RateItem[];
  interestRates: RateItem[];
  lastUpdate: string;
  source: string;
}

function RateTable({ rates, type }: { rates: RateItem[] | undefined; type: string }) {
  const [search, setSearch] = useState('');

  const filtered = (rates || []).filter(
    (r) =>
      r.code.toLowerCase().includes(search.toLowerCase()) ||
      r.name.toLowerCase().includes(search.toLowerCase()),
  );

  if (!rates || rates.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500">
        <SearchX className="h-12 w-12 mx-auto mb-3 text-slate-300" />
        <p>Kur bilgisi bulunamadı</p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Ara..."
          className="pl-9 w-64 rounded-lg"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
              <th className="pb-3 font-medium">Kod</th>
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
                  <span className="font-mono text-slate-900">{item.buying.toFixed(4)}</span>
                </td>
                <td className="py-3 text-right">
                  <span className="font-mono text-slate-900">{item.selling.toFixed(4)}</span>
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
    </div>
  );
}

export default function ExchangeRateManagement() {
  const { toast } = useToast();

  const { data: rates, isLoading } = useQuery<RatesData>({
    queryKey: ['/api/rates'],
  });

  const refreshMutation = useMutation({
    mutationFn: async () => apiRequest('POST', '/api/rates/refresh', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/rates'] });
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
                  <RateTable rates={rates?.exchangeRates} type="exchange" />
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
                  <RateTable rates={rates?.goldPrices} type="gold" />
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
                  <RateTable rates={rates?.interestRates} type="interest" />
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      )}
    </div>
  );
}
