import { BookOpen } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface CalculationResult {
  [key: string]: number | string;
}

interface CalcDetailJournalProps {
  results: CalculationResult | null;
}

export function CalcDetailJournal({ results }: CalcDetailJournalProps) {
  const formatNumber = (value: number | string | undefined): string => {
    if (!value) return '-';
    return Number(value).toLocaleString('tr-TR', {
      minimumFractionDigits: 2,
    });
  };

  return (
    <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          Yevmiye Maddesi
        </CardTitle>
        <CardDescription>Muhasebe kaydı</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="text-left p-3 font-semibold text-slate-700">Hesap Kodu</th>
                <th className="text-left p-3 font-semibold text-slate-700">Hesap Adı</th>
                <th className="text-right p-3 font-semibold text-slate-700">Borç</th>
                <th className="text-right p-3 font-semibold text-slate-700">Alacak</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="p-3 font-medium text-slate-900">191</td>
                <td className="p-3 text-slate-600">İndirilecek KDV</td>
                <td className="p-3 text-right font-medium text-green-600">
                  {formatNumber(results?.kdv)}
                </td>
                <td className="p-3 text-right text-slate-400">-</td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="p-3 font-medium text-slate-900">320</td>
                <td className="p-3 text-slate-600">Satıcılar</td>
                <td className="p-3 text-right text-slate-400">-</td>
                <td className="p-3 text-right font-medium text-green-600">
                  {formatNumber(results?.toplam)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
