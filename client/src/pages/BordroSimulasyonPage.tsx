import { useMemo, useState } from 'react';
import { useSEO } from '@/hooks/useSEO';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wallet, Landmark, Percent, TrendingDown, ReceiptText, Building2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { hesaplaBordro, GV_DILIMLERI_2026, BORDRO_2026 } from '@/lib/bordro';

const AY_ADLARI = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];

export default function BordroSimulasyonPage() {
  useSEO({
    title: 'Brütten Nete Maaş Hesaplama 2026 | FinancialCalcPro',
    description:
      '2026 gelir vergisi dilimleriyle brütten nete bordro simülasyonu: SGK, işsizlik, gelir ve damga vergisi kesintileri, asgari ücret istisnası ve aylık döküm.',
    keywords: [
      'brütten nete',
      'maaş hesaplama',
      'bordro',
      '2026 vergi dilimleri',
      'asgari ücret istisnası',
      'SGK kesintisi',
    ],
  });

  const [brutMaas, setBrutMaas] = useState('100000');
  const [oncekiMatrahStr, setOncekiMatrahStr] = useState('');

  const brut = parseFloat(brutMaas) || 0;
  const oncekiMatrah = parseFloat(oncekiMatrahStr) || 0;

  const sonuc = useMemo(
    () => hesaplaBordro(brut, { oncekiKumulatifMatrah: oncekiMatrah }),
    [brut, oncekiMatrah],
  );

  const chartData = sonuc.aylar.map((a) => ({
    ay: AY_ADLARI[a.ay - 1],
    net: a.net,
    gelirVergisi: a.gelirVergisi,
    kesinti: a.kesintiToplam,
    dilim: a.dilimOrani,
  }));

  const fmt = (n: number) =>
    new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
      n,
    );
  const fmt0 = (n: number) =>
    new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(n);

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-700 mb-3">
            <Landmark className="h-4 w-4" /> 2026 Bordro Hesaplaması
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Brütten Nete Maaş Hesaplama</h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            2026 gelir vergisi dilimleriyle aylık brüt maaşınızdan kesintileri ve elinize geçecek
            net tutarı hesaplayın. SGK, işsizlik, gelir ve damga vergisi ile asgari ücret istisnası
            dikkate alınır.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Giriş */}
          <Card className="bg-white shadow-xl border-0 rounded-2xl lg:col-span-1 h-fit">
            <div className="h-1.5 bg-gradient-to-r from-blue-500 to-indigo-500" />
            <CardContent className="p-6 space-y-4">
              <div>
                <Label htmlFor="bordro-brut" className="text-sm font-semibold text-slate-700">
                  Aylık Brüt Maaş (₺)
                </Label>
                <Input
                  id="bordro-brut"
                  type="number"
                  min="0"
                  value={brutMaas}
                  onChange={(e) => setBrutMaas(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="bordro-onceki" className="text-sm font-semibold text-slate-700">
                  Önceki Kümülatif Matrah (₺)
                  <span className="block text-xs font-normal text-slate-400">
                    Yıl içinde iş değişikliği varsa girin, yoksa boş bırakın
                  </span>
                </Label>
                <Input
                  id="bordro-onceki"
                  type="number"
                  min="0"
                  value={oncekiMatrahStr}
                  onChange={(e) => setOncekiMatrahStr(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-1.5">
                <p className="font-semibold text-slate-700 mb-1">Hesaplama Parametreleri</p>
                <p>SGK işçi payı: %{BORDRO_2026.sgkIsciOrani * 100}</p>
                <p>İşsizlik işçi payı: %{BORDRO_2026.issizlikIsciOrani * 100}</p>
                <p>Damga vergisi: %{(BORDRO_2026.damgaVergisiOrani * 100).toFixed(3)}</p>
                <p>SGK tavanı: {fmt0(BORDRO_2026.sgkTavanAylik)} ₺/ay</p>
                <p>Asgari ücret (brüt): {fmt0(BORDRO_2026.asgariUcretBrutAylik)} ₺/ay</p>
              </div>
            </CardContent>
          </Card>

          {/* Sonuçlar */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                <div className="flex items-center gap-2 text-emerald-700 mb-1">
                  <Wallet className="h-4 w-4" />
                  <span className="text-xs font-medium">Ocak Net</span>
                </div>
                <p className="text-xl font-bold text-emerald-900">
                  ₺{fmt(sonuc.aylar[0]?.net ?? 0)}
                </p>
              </div>
              <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
                <div className="flex items-center gap-2 text-blue-700 mb-1">
                  <TrendingDown className="h-4 w-4" />
                  <span className="text-xs font-medium">Yıllık Net</span>
                </div>
                <p className="text-xl font-bold text-blue-900">₺{fmt(sonuc.yillik.net)}</p>
              </div>
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4">
                <div className="flex items-center gap-2 text-rose-700 mb-1">
                  <ReceiptText className="h-4 w-4" />
                  <span className="text-xs font-medium">Yıllık Gelir Vergisi</span>
                </div>
                <p className="text-xl font-bold text-rose-900">₺{fmt(sonuc.yillik.gelirVergisi)}</p>
              </div>
              <div className="rounded-xl bg-violet-50 border border-violet-200 p-4">
                <div className="flex items-center gap-2 text-violet-700 mb-1">
                  <Percent className="h-4 w-4" />
                  <span className="text-xs font-medium">Efektif Vergi Oranı</span>
                </div>
                <p className="text-xl font-bold text-violet-900">
                  %{sonuc.yillik.efektifVergiOrani}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 col-span-2">
                <div className="flex items-center gap-2 text-amber-700 mb-1">
                  <Building2 className="h-4 w-4" />
                  <span className="text-xs font-medium">İşveren Aylık Maliyet</span>
                </div>
                <p className="text-xl font-bold text-amber-900">
                  ₺{fmt(sonuc.isveren.aylikMaliyet)}
                </p>
              </div>
            </div>

            {/* Grafik */}
            <Card className="bg-white shadow-lg border-0 rounded-2xl">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">
                  Aylık Net ve Kesintiler
                </h3>
                {brut > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <ComposedChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="ay" stroke="#64748b" fontSize={11} />
                      <YAxis
                        stroke="#64748b"
                        fontSize={11}
                        tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
                      />
                      <RTooltip
                        formatter={(v: number, name: string) => [`₺${fmt(v)}`, name]}
                        contentStyle={{
                          borderRadius: 12,
                          border: 'none',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="net" name="Net" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar
                        dataKey="kesinti"
                        name="Toplam Kesinti"
                        fill="#f43f5e"
                        fillOpacity={0.7}
                        radius={[4, 4, 0, 0]}
                      />
                      <Line
                        type="monotone"
                        dataKey="gelirVergisi"
                        name="Gelir Vergisi"
                        stroke="#6366f1"
                        strokeWidth={2}
                        dot={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-sm text-slate-400 py-12 text-center">
                    Net tutarı görmek için bir brüt maaş girin.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Aylık döküm tablosu */}
        {brut > 0 && (
          <Card className="bg-white shadow-lg border-0 rounded-2xl mt-6">
            <CardContent className="p-4 overflow-x-auto">
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Aylık Bordro Dökümü</h3>
              <table className="w-full text-sm min-w-[760px]">
                <thead>
                  <tr className="text-left text-xs text-slate-500 border-b border-slate-200">
                    <th className="py-2 pr-3 font-medium">Ay</th>
                    <th className="py-2 pr-3 font-medium">Matrah</th>
                    <th className="py-2 pr-3 font-medium">SGK</th>
                    <th className="py-2 pr-3 font-medium">İşsizlik</th>
                    <th className="py-2 pr-3 font-medium">Gelir Ver.</th>
                    <th className="py-2 pr-3 font-medium">Damga Ver.</th>
                    <th className="py-2 pr-3 font-medium">Dilim</th>
                    <th className="py-2 font-medium text-right">Net</th>
                  </tr>
                </thead>
                <tbody>
                  {sonuc.aylar.map((a) => (
                    <tr key={a.ay} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 pr-3 font-medium text-slate-700">
                        {AY_ADLARI[a.ay - 1]}
                      </td>
                      <td className="py-2 pr-3">{fmt(a.matrah)}</td>
                      <td className="py-2 pr-3 text-slate-500">{fmt(a.sgkIsci)}</td>
                      <td className="py-2 pr-3 text-slate-500">{fmt(a.issizlikIsci)}</td>
                      <td className="py-2 pr-3 text-rose-600">{fmt(a.gelirVergisi)}</td>
                      <td className="py-2 pr-3 text-slate-500">{fmt(a.damgaVergisi)}</td>
                      <td className="py-2 pr-3">
                        <Badge variant="secondary" className="bg-slate-100">
                          %{a.dilimOrani}
                        </Badge>
                      </td>
                      <td className="py-2 text-right font-semibold text-emerald-700">
                        {fmt(a.net)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {/* Vergi dilimleri referansı */}
        <Card className="bg-white shadow-lg border-0 rounded-2xl mt-6">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
              2026 Gelir Vergisi Dilimleri
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {GV_DILIMLERI_2026.map((d, i) => {
                const onceki = i > 0 ? GV_DILIMLERI_2026[i - 1] : undefined;
                const alt = onceki ? onceki.ustSinir : 0;
                return (
                  <div
                    key={d.ustSinir}
                    className="rounded-lg bg-slate-50 border border-slate-200 p-3"
                  >
                    <p className="text-lg font-bold text-blue-700">%{d.oran * 100}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {i === GV_DILIMLERI_2026.length - 1
                        ? `${fmt0(alt)} ₺ üzeri`
                        : `${fmt0(alt)} – ${fmt0(d.ustSinir)} ₺`}
                    </p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-slate-400 mt-6">
          Hesaplama 2026 parametreleriyle bilgilendirme amaçlıdır; resmi bordro ve yasal
          yükümlülükler için işvereniniz veya mali müşavirinize danışın.
        </p>
      </div>
    </div>
  );
}
