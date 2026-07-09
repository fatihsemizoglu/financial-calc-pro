import { useRoute, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CalculatorSEO, Breadcrumb } from '@/components/EnhancedSEO';
import { CategoryHero, CategoryCalculatorList } from '@/components/Category';
import type { Category, Calculation } from '@shared/schema';

// Icon mapping for categories
const categoryIcons: Record<string, any> = {
  kredi: Calculator,
  yatirim: Calculator,
  vergi: Calculator,
  muhasebe: Calculator,
  genel: Calculator,
};

// Color mapping for categories
const categoryColors: Record<string, string> = {
  kredi: 'from-blue-500 to-cyan-500',
  yatirim: 'from-green-500 to-emerald-500',
  vergi: 'from-amber-500 to-orange-500',
  muhasebe: 'from-rose-500 to-pink-500',
  genel: 'from-indigo-500 to-blue-500',
};

export default function CategoryPage() {
  const [, routeParams] = useRoute('/kategori/:slug');
  const params = routeParams as { slug: string } | null;
  const slug = params?.slug;

  const { data: category, isLoading: categoryLoading } = useQuery<Category>({
    queryKey: slug ? [`/api/categories/${slug}`] : [],
    enabled: !!slug,
  });

  const { data: calculations, isLoading: calculationsLoading } = useQuery<Calculation[]>({
    queryKey: slug ? [`/api/calculations/category/${slug}`] : [],
    enabled: !!slug,
  });

  // Get category icon and color
  const categoryIcon = categoryIcons[slug || ''] || Calculator;
  const categoryColor = categoryColors[slug || ''] || 'from-indigo-500 to-blue-500';

  if (categoryLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="h-8 w-64 mb-4 bg-slate-200 rounded animate-pulse" />
          <div className="h-6 w-96 mb-8 bg-slate-200 rounded animate-pulse" />
          <CategoryCalculatorList isLoading={true} categoryName="" color="" icon={Calculator} />
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
            <Calculator className="h-12 w-12 text-slate-300" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Kategori Bulunamadı</h1>
          <p className="text-slate-500 mb-8">
            Aradığınız kategori mevcut değil veya kaldırılmış olabilir.
          </p>
          <Link href="/">
            <Button size="lg" className="bg-gradient-to-r from-violet-500 to-purple-600 text-white">
              Ana Sayfaya Dön
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <CalculatorSEO
        title={category.metaTitle || `${category.name} | Finansal Hesaplamalar`}
        description={
          category.metaDescription ||
          category.description ||
          `${category.name} kategorisindeki finansal hesaplama araçları. Profesyonel hesaplamalar için güvenilir çözümler.`
        }
        keywords={
          category.keywords
            ? category.keywords
                .split(',')
                .map((k) => k.trim())
                .filter(Boolean)
            : [
                category.name.toLowerCase(),
                'finansal hesaplama',
                'hesaplama araçları',
                'matematiksel formüller',
              ]
        }
        category={category.name}
      />

      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <Breadcrumb
          items={[
            { name: 'Ana Sayfa', url: '/' },
            { name: category.name, url: `/kategori/${slug}` },
          ]}
          className="container mx-auto px-4 pt-6"
        />

        {/* Hero Section */}
        <CategoryHero
          name={category.name}
          description={category.description}
          color={categoryColor}
          slug={slug || ''}
        />

        {/* Calculations Grid */}
        <section className="py-12 pb-24">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-3 mb-8">
              <div className={`p-3 bg-gradient-to-r ${categoryColor} rounded-xl shadow-lg`}>
                <Calculator className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {category.name} Hesaplama Araçları
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  İhtiyacınıza uygun hesaplama aracını seçerek hemen başlayın
                </p>
              </div>
              <Badge
                className={`ml-auto bg-gradient-to-r ${categoryColor} text-white border-0 shadow-sm`}
              >
                {calculations?.length || 0} Araç
              </Badge>
            </div>

            <CategoryCalculatorList
              calculations={calculations}
              isLoading={calculationsLoading}
              categoryName={category.name}
              color={categoryColor}
              icon={categoryIcon}
            />
          </div>
        </section>
      </div>
    </>
  );
}
