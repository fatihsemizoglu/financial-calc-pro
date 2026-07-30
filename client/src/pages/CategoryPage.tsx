import { useRoute, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Calculator, TrendingUp, ArrowRight, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CalculatorSEO, Breadcrumb } from '@/components/EnhancedSEO';
import { CategoryHero, CategoryCalculatorList } from '@/components/Category';
import { useCategories } from '@/lib/apiQueries';
import type { Category, Calculation } from '@shared/schema';

const categoryIcons: Record<string, any> = {
  kredi: Calculator,
  yatirim: Calculator,
  vergi: Calculator,
  muhasebe: Calculator,
  genel: Calculator,
};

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

  const { data: allCategories } = useCategories();

  const categoryIcon = categoryIcons[slug || ''] || Calculator;
  const categoryColor = categoryColors[slug || ''] || 'from-indigo-500 to-blue-500';

  const popularCalcs = useMemo(() => {
    if (!calculations) return [];
    return [...calculations].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0)).slice(0, 5);
  }, [calculations]);

  const otherCategories = useMemo(() => {
    if (!allCategories) return [];
    return allCategories.filter((c) => c.slug !== slug).slice(0, 5);
  }, [allCategories, slug]);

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
        title={`${category.name} | Finansal Hesaplamalar`}
        description={
          category.description ||
          `${category.name} kategorisindeki finansal hesaplama araçları. Profesyonel hesaplamalar için güvenilir çözümler.`
        }
        keywords={[
          category.name.toLowerCase(),
          'finansal hesaplama',
          'hesaplama araçları',
          'matematiksel formüller',
        ]}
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

        <CategoryHero
          name={category.name}
          description={category.description}
          color={categoryColor}
          slug={slug || ''}
          calculationCount={calculations?.length || 0}
        />

        <section className="pt-6 pb-24 sm:pt-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
              {/* Main Content */}
              <div className="lg:col-span-3">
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

              {/* Sidebar */}
              <div className="lg:col-span-1 space-y-6">
                {/* Popular Calculations */}
                <Card className="bg-white/90 backdrop-blur-xl border-slate-200 shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-4">
                    <h3 className="text-white font-bold flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Popüler Hesaplamalar
                    </h3>
                  </div>
                  <CardContent className="p-4 space-y-2">
                    {popularCalcs.length > 0 ? (
                      popularCalcs.map((calc, index) => (
                        <Link
                          key={calc.id}
                          href={`/hesaplama/${calc.slug}`}
                          className="no-underline"
                        >
                          <div className="group flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow text-white font-bold">
                              {index + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium text-slate-900 line-clamp-2 leading-snug group-hover:text-violet-600 transition-colors no-underline">
                                {calc.title}
                              </h4>
                            </div>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500 text-center py-4">Henüz hesaplama yok</p>
                    )}
                  </CardContent>
                </Card>

                {/* Other Categories */}
                <Card className="bg-white/90 backdrop-blur-xl border-slate-200 shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-4">
                    <h3 className="text-white font-bold flex items-center gap-2">
                      <LayoutGrid className="h-5 w-5" />
                      Kategoriler
                    </h3>
                  </div>
                  <CardContent className="p-4 space-y-2">
                    {otherCategories.length > 0 ? (
                      otherCategories.map((cat) => {
                        const catColor = categoryColors[cat.slug] || 'from-indigo-500 to-blue-500';
                        return (
                          <Link
                            key={cat.id}
                            href={`/kategori/${cat.slug}`}
                            className="no-underline"
                          >
                            <div className="group flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                              <div
                                className={`flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br ${catColor} flex items-center justify-center shadow`}
                              >
                                <Calculator className="h-5 w-5 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-medium text-slate-900 leading-snug group-hover:text-violet-600 transition-colors no-underline">
                                  {cat.name}
                                </h4>
                              </div>
                            </div>
                          </Link>
                        );
                      })
                    ) : (
                      <p className="text-sm text-slate-500 text-center py-4">Kategori bulunamadı</p>
                    )}
                  </CardContent>
                </Card>

                {/* CTA */}
                <Card className="bg-gradient-to-br from-violet-600 to-purple-600 border-0 shadow-xl text-white overflow-hidden">
                  <CardContent className="p-5 relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="relative">
                      <h3 className="font-bold text-lg mb-2">Tüm Hesaplamalar</h3>
                      <p className="text-sm text-white/80 mb-4">
                        Diğer kategorilerdeki hesaplama araçlarını keşfedin.
                      </p>
                      <Link href="/hesaplamalar" className="no-underline">
                        <span className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-white text-violet-600 rounded-xl font-medium text-sm hover:bg-violet-50 transition-colors cursor-pointer shadow-lg">
                          Tümünü Gör
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </span>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
