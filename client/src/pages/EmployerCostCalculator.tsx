import { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Calculator, Info, TrendingUp, Users, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const SGK_RATES_2024 = {
  employer_sgk: 20.75, // %
  employer_unemployment: 2, // %
  employee_sgk: 14, // %
  employee_unemployment: 1, // %
  stamp_tax: 0.759, // %
  minimum_wage: 20002.5, // 2024 brüt asgari ücret
  maximum_wage: 150018.75, // 2024 SGK tavanı
};

function formatTRY(value: number): string {
  return value.toLocaleString('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  });
}

function calculateEmployerCost(grossSalary: number) {
  const cappedWage = Math.min(grossSalary, SGK_RATES_2024.maximum_wage);
  const employerSGK = cappedWage * (SGK_RATES_2024.employer_sgk / 100);
  const employerUnemployment = cappedWage * (SGK_RATES_2024.employer_unemployment / 100);
  const employeeSGK = cappedWage * (SGK_RATES_2024.employee_sgk / 100);
  const employeeUnemployment = cappedWage * (SGK_RATES_2024.employee_unemployment / 100);
  const grossTaxBase = grossSalary - employeeSGK - employeeUnemployment;
  const stampTax = grossSalary * (SGK_RATES_2024.stamp_tax / 100);
  const totalEmployerCost = grossSalary + employerSGK + employerUnemployment;
  const netSalary = grossTaxBase - stampTax;

  return {
    grossSalary,
    employerSGK,
    employerUnemployment,
    employeeSGK,
    employeeUnemployment,
    stampTax,
    totalEmployerCost,
    netSalary,
    yearlyEmployerCost: totalEmployerCost * 12,
    yearlyNetSalary: netSalary * 12,
    employerBurdenRate: ((totalEmployerCost - grossSalary) / grossSalary) * 100,
  };
}

export default function EmployerCostCalculator() {
  const [grossSalary, setGrossSalary] = useState(SGK_RATES_2024.minimum_wage.toString());
  const [calculatorMode, setCalculatorMode] = useState<'net-to-gross' | 'gross-to-cost'>(
    'gross-to-cost',
  );

  const gross = Number.parseFloat(grossSalary) || 0;
  const result = calculateEmployerCost(gross);

  const isMinimumWage = gross <= SGK_RATES_2024.minimum_wage;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/20 rounded-xl">
              <Briefcase className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">İşveren Maliyet Hesaplama</h1>
              <p className="text-white/80 mt-1">
                Brüt maaş üzerinden işverene toplam maliyeti hesaplayın
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-sm text-white/70">
            <span className="bg-white/10 rounded-lg px-3 py-1">
              Asgari Ücret: {formatTRY(SGK_RATES_2024.minimum_wage)}
            </span>
            <span className="bg-white/10 rounded-lg px-3 py-1">
              SGK Tavanı: {formatTRY(SGK_RATES_2024.maximum_wage)}
            </span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calculator className="h-5 w-5 text-emerald-500" />
                  Hesaplama Parametreleri
                </CardTitle>
                <CardDescription>SGK ve vergi oranlarını girerek hesaplama yapın</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="grossSalary">Aylık Brüt Maaş (TL)</Label>
                  <Input
                    id="grossSalary"
                    type="number"
                    value={grossSalary}
                    onChange={(e) => setGrossSalary(e.target.value)}
                    min={SGK_RATES_2024.minimum_wage}
                    placeholder={SGK_RATES_2024.minimum_wage.toString()}
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={
                      grossSalary === SGK_RATES_2024.minimum_wage.toString() ? 'default' : 'outline'
                    }
                    size="sm"
                    onClick={() => setGrossSalary(SGK_RATES_2024.minimum_wage.toString())}
                    className={
                      grossSalary === SGK_RATES_2024.minimum_wage.toString() ? 'bg-emerald-600' : ''
                    }
                  >
                    Asgari Ücret
                  </Button>
                  <Button
                    variant={grossSalary === '50000' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setGrossSalary('50000')}
                    className={grossSalary === '50000' ? 'bg-emerald-600' : ''}
                  >
                    50.000 TL
                  </Button>
                  <Button
                    variant={grossSalary === '100000' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setGrossSalary('100000')}
                    className={grossSalary === '100000' ? 'bg-emerald-600' : ''}
                  >
                    100.000 TL
                  </Button>
                  <Button
                    variant={
                      grossSalary === SGK_RATES_2024.maximum_wage.toString() ? 'default' : 'outline'
                    }
                    size="sm"
                    onClick={() => setGrossSalary(SGK_RATES_2024.maximum_wage.toString())}
                    className={
                      grossSalary === SGK_RATES_2024.maximum_wage.toString() ? 'bg-emerald-600' : ''
                    }
                  >
                    SGK Tavanı
                  </Button>
                </div>

                <div className="bg-slate-50 rounded-lg p-3 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>SGK İşveren Payı</span>
                    <span className="font-medium text-slate-900">
                      %{SGK_RATES_2024.employer_sgk}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>İşsizlik Sigortası (İşveren)</span>
                    <span className="font-medium text-slate-900">
                      %{SGK_RATES_2024.employer_unemployment}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Damga Vergisi</span>
                    <span className="font-medium text-slate-900">
                      %{SGK_RATES_2024.stamp_tax.toFixed(3)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 text-xs text-slate-400">
                    2024 yılı oranları kullanılmaktadır.
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                  Hesaplama Sonuçları
                </CardTitle>
              </CardHeader>
              <CardContent>
                {gross > 0 ? (
                  <div className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-200">
                        <p className="text-sm text-emerald-600 font-medium">Aylık Net Maaş</p>
                        <p className="text-2xl font-bold text-emerald-900 mt-1">
                          {formatTRY(result.netSalary)}
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                        <p className="text-sm text-blue-600 font-medium">
                          İşverene Aylık Toplam Maliyet
                        </p>
                        <p className="text-2xl font-bold text-blue-900 mt-1">
                          {formatTRY(result.totalEmployerCost)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-700 mb-3">
                        Maliyet Dağılımı
                      </h3>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                          <span className="text-sm text-slate-600">Brüt Maaş</span>
                          <span className="text-sm font-semibold text-slate-900">
                            {formatTRY(result.grossSalary)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                          <span className="text-sm text-slate-600">
                            SGK İşveren Payı (%{SGK_RATES_2024.employer_sgk})
                          </span>
                          <span className="text-sm font-semibold text-orange-600">
                            +{formatTRY(result.employerSGK)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                          <span className="text-sm text-slate-600">
                            İşsizlik Sigortası İşveren (%{SGK_RATES_2024.employer_unemployment})
                          </span>
                          <span className="text-sm font-semibold text-orange-600">
                            +{formatTRY(result.employerUnemployment)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                          <span className="text-sm font-semibold text-emerald-700">
                            Toplam İşveren Maliyeti
                          </span>
                          <span className="text-sm font-bold text-emerald-800">
                            {formatTRY(result.totalEmployerCost)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-700 mb-3">
                        Çalışandan Kesintiler
                      </h3>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                          <span className="text-sm text-slate-600">
                            SGK Çalışan Payı (%{SGK_RATES_2024.employee_sgk})
                          </span>
                          <span className="text-sm font-semibold text-red-500">
                            -{formatTRY(result.employeeSGK)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                          <span className="text-sm text-slate-600">
                            İşsizlik Sigortası Çalışan (%{SGK_RATES_2024.employee_unemployment})
                          </span>
                          <span className="text-sm font-semibold text-red-500">
                            -{formatTRY(result.employeeUnemployment)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                          <span className="text-sm text-slate-600">
                            Damga Vergisi (%{SGK_RATES_2024.stamp_tax.toFixed(3)})
                          </span>
                          <span className="text-sm font-semibold text-red-500">
                            -{formatTRY(result.stampTax)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl p-4 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-white/80">Yıllık İşveren Maliyeti</p>
                          <p className="text-xl font-bold">
                            {formatTRY(result.yearlyEmployerCost)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-white/80">İşveren Yükü Oranı</p>
                          <p className="text-xl font-bold">
                            %{result.employerBurdenRate.toFixed(1)}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-white/60 mt-2">
                        Brüt maaşın üzerine ek %{result.employerBurdenRate.toFixed(1)} oranında
                        işveren maliyeti eklenmektedir.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400">
                    <Calculator className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Lütfen brüt maaş girin</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Info className="h-4 w-4 text-slate-400" />
                  Hesaplama Hakkında
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 space-y-2">
                <p>
                  Bu hesaplama, 2024 yılı için geçerli SGK ve vergi oranlarını kullanmaktadır.
                  Hesaplama sonuçları bilgilendirme amaçlıdır, resmi muhasebe kayıtlarında
                  kullanılmamalıdır.
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    SGK İşveren Payı: %{SGK_RATES_2024.employer_sgk} (Tavan:{' '}
                    {formatTRY(SGK_RATES_2024.maximum_wage)})
                  </li>
                  <li>İşsizlik Sigortası İşveren: %{SGK_RATES_2024.employer_unemployment}</li>
                  <li>Damga Vergisi: binde {SGK_RATES_2024.stamp_tax.toFixed(3)}</li>
                  <li>SGK Tavanı aşıldığında tavan üzerinden hesaplanır</li>
                </ul>
              </CardContent>
            </Card>

            {isMinimumWage && gross > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <Info className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-amber-800 text-sm">Asgari Ücret Desteği</p>
                  <p className="text-sm text-amber-700 mt-1">
                    2024 yılında asgari ücretli çalışanlar için işverene SGK primi desteği
                    sağlanmaktadır. Bu hesaplamada destek tutarları dahil edilmemiştir. Kesin
                    maliyet için muhasebecinize danışın.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
