import { AboutUsHero, AboutUsContent } from '@/components/AboutUs';
import { useSEO } from '@/hooks/useSEO';

export default function AboutUs() {
  useSEO({
    title: 'Hakkımızda - FinancialCalcPro',
    description:
      "FinancialCalcPro, 2026 mevzuatına tam uyumlu Türkiye'nin en kapsamlı finansal hesaplama platformudur. Kredi, maaş, KDV, SGK, vergi ve tazminat hesaplamaları tek adreste.",
    keywords: [
      'hakkımızda',
      'financialcalcpro',
      'finansal hesaplama',
      'kredi hesaplama',
      'vergi hesaplama',
    ],
    canonical: 'https://financialcalcpro.com/hakkimizda',
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <AboutUsHero />
      <AboutUsContent />
    </div>
  );
}
