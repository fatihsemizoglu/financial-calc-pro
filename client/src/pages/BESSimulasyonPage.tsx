import { useState } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PiggyBank, TrendingUp, Gift, Percent } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

/** Feature #13 — Derinleştirilmiş BES Simülasyonu */
export default function BESSimulasyonPage() {
  useSEO({
    title: 'BES Simülasyonu — FinancialCalcPro',
    description:
      'Bireysel Emeklilik Sistemi simülasyonu: devlet katkısı, vergi avantajı, fon projeksiyonu.',
  });

  const [aylikKatki, setAylikKatki] = useState('2000');
  const [yil, setYil] = useState('25');
  const [getiri, setGetiri] = useState('20'); // yıllık %
  const [maas, setMaas] = useState('50000'); // vergi matrahı (yıllık)

  const aylik = parseFloat(aylikKatki) || 0;
  const yilSayi = parseInt(yil) || 0;
  const yillikGetiri = (parseFloat(getiri) || 0) / 100;

  // Vergi dilimi (%15 basit varsayım)
  const vergiOrani = 0.15;

  // Aylık BES katkısı → vergi avantajı (%15'e kadar indirim)
  const aylikVergiAvantaji = Math.min(aylik * vergiOrani, aylik * 0.15);
  const yillikVergiAvantaji = aylikVergiAvantaji * 12;

  // Devlet katkısı: katkının %25'i (aylık üst limit ~brüt asgari ücretin %10'una kadar)
  const aylikDevletKatki = aylik * 0.25;
  const yillikDevletKatki = aylikDevletKatki * 12;

  // Birikim projeksiyonu (her yıl: anapara + getiri + devlet katkısı)
  const data: { year: number; birikim: number; devlet: number }[] = [];
  let toplam = 0;
  let devletToplam = 0;
  for (let y = 1; y <= yilSayi; y++) {
    const yillikKatki = aylik * 12;
    devletToplam += yillikDevletKatki;
    // Yıl başında katkı, yıl sonunda getiri
    toplam += yillikKatki;
    toplam *= 1 + yillikGetiri;
    data.push({ year: y, birikim: Math.round(toplam), devlet: Math.round(devletToplam) });
  }

  const toplamBirikim = Math.round(toplam);
  const toplamDevlet = Math.round(devletToplam);
  const toplamVergiAvantaji = Math.round(yillikVergiAvantaji * yilSayi);
  const toplamAnapara = aylik * 12 * yilSayi;
  const netKazanc = toplamBirikim - toplamAnapara - toplamDevlet;

  const fmt = (n: number) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(n);

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-medium text-emerald-700 mb-3">
            <PiggyBank className="h-4 w-4" /> BES Simülasyonu
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Bireysel Emeklilik Simülasyonu</h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Devlet katkısı, vergi avantajı ve fon getirisini birlikte hesaplayarak emeklilik
            birikiminizi projekte edin.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="bg-white shadow-xl border-0 rounded-2xl lg:col-span-1">
            <div className="h-1.5 bg-gradient-to-r from-emerald-500 to-cyan-500" />
            <CardContent className="p-6 space-y-4">
              <div>
                <Label htmlFor="bes-aylik" className="text-sm font-semibold text-slate-700">
                  Aylık Katkı (₺)
                </Label>
                <Input
                  id="bes-aylik"
                  type="number"
                  value={aylikKatki}
                  onChange={(e) => setAylikKatki(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="bes-yil" className="text-sm font-semibold text-slate-700">
                  Süre (yıl)
                </Label>
                <Input
                  id="bes-yil"
                  type="number"
                  value={yil}
                  onChange={(e) => setYil(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="bes-getiri" className="text-sm font-semibold text-slate-700">
                  Yıllık Getiri (%)
                </Label>
                <Input
                  id="bes-getiri"
                  type="number"
                  value={getiri}
                  onChange={(e) => setGetiri(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="bes-maas" className="text-sm font-semibold text-slate-700">
                  Yıllık Vergi Matrahı (₺)
                </Label>
                <Input
                  id="bes-maas"
                  type="number"
                  value={maas}
                  onChange={(e) => setMaas(e.target.value)}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                <div className="flex items-center gap-2 text-emerald-700 mb-1">
                  <PiggyBank className="h-4 w-4" />
                  <span className="text-xs font-medium">Toplam Birikim</span>
                </div>
                <p className="text-xl font-bold text-emerald-900">₺{fmt(toplamBirikim)}</p>
              </div>
              <div className="rounded-xl bg-cyan-50 border border-cyan-200 p-4">
                <div className="flex items-center gap-2 text-cyan-700 mb-1">
                  <Gift className="h-4 w-4" />
                  <span className="text-xs font-medium">Devlet Katkısı</span>
                </div>
                <p className="text-xl font-bold text-cyan-900">₺{fmt(toplamDevlet)}</p>
              </div>
              <div className="rounded-xl bg-violet-50 border border-violet-200 p-4">
                <div className="flex items-center gap-2 text-violet-700 mb-1">
                  <Percent className="h-4 w-4" />
                  <span className="text-xs font-medium">Vergi Avantajı</span>
                </div>
                <p className="text-xl font-bold text-violet-900">₺{fmt(toplamVergiAvantaji)}</p>
              </div>
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
                <div className="flex items-center gap-2 text-amber-700 mb-1">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-xs font-medium">Net Kazanç</span>
                </div>
                <p className="text-xl font-bold text-amber-900">₺{fmt(netKazanc)}</p>
              </div>
            </div>

            <Card className="bg-white shadow-lg border-0 rounded-2xl">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Birikim Projeksiyonu</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="year" stroke="#64748b" fontSize={11} />
                    <YAxis
                      stroke="#64748b"
                      fontSize={11}
                      tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
                    />
                    <RTooltip
                      formatter={(v: number) => `₺${fmt(v)}`}
                      contentStyle={{
                        borderRadius: 12,
                        border: 'none',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="birikim"
                      name="Toplam Birikim"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.2}
                    />
                    <Area
                      type="monotone"
                      dataKey="devlet"
                      name="Devlet Katkısı"
                      stroke="#06b6d4"
                      fill="#06b6d4"
                      fillOpacity={0.15}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          Sonuçlar tahminîdir; gerçek getiri ve devlet katkısı koşulları değişebilir.
        </p>
      </div>
    </div>
  );
}
