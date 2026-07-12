import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calculator, Search, Grid3X3, LayoutList, ArrowRight, Sparkles, Clock } from 'lucide-react';
import { SEO, Breadcrumb } from '@/components/EnhancedSEO';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Link } from 'wouter';
import { useCalculations, useCategories, useRecentCalculations } from '@/lib/apiQueries';
import { QuickAccessCalculatorCard } from '@/components/calculator/QuickAccessCalculatorCard';
import type { CalculationData } from '@/lib/api';

const ITEMS_PER_PAGE = 12;

export default function Calculations() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: allCalculations, isLoading } = useCalculations();
  const { data: categories } = useCategories();
  const { data: recentCalculations } = useRecentCalculations(5);

  const filteredCalculations = useMemo(() => {
    let result = allCalculations || [];

    if (selectedCategory !== 'all') {
      result = result.filter(
        (calc) =>
          calc.category === selectedCategory || (calc as any).categorySlug === selectedCategory,
      );
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (calc) =>
          calc.title.toLowerCase().includes(query) ||
          (calc.description || '').toLowerCase().includes(query) ||
          (calc.category || '').toLowerCase().includes(query),
      );
    }

    return result;
  }, [allCalculations, selectedCategory, searchQuery]);

  const totalPages = Math.ceil(filteredCalculations.length / ITEMS_PER_PAGE);
  const paginatedCalculations = filteredCalculations.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const categoriesList = useMemo(
    () => [
      { id: 'all', name: 'Tümü', color: 'from-violet-500 to-purple-500' },
      ...(categories || []).map((cat) => ({
        id: cat.name,
        name: cat.name,
        color: 'from-slate-500 to-slate-600',
      })),
    ],
    [categories],
  );

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const getPageNumbers = (current: number, total: number): number[] => {
    const pages: number[] = [];
    const half = Math.floor(5 / 2);
    let start = Math.max(1, current - half);
    const end = Math.min(total, start + 4);
    start = Math.max(1, end - 4);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <SEO
        title="Finansal Hesaplama Araçları | FinancialCalcPro"
        description="Kredi, yatırım, vergi, muhasebe ve daha fazlası için profesyonel hesaplama araçları."
        keywords={['hesaplama araçları', 'kredi hesaplama', 'yatırım hesaplama', 'vergi hesaplama']}
        type="website"
        url={`${window.location.origin}/hesaplamalar`}
      />

      {/* Hero Section */}
      <section className="relative py-12 lg:py-16 overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-3xl" />
        </div>

        <div className="relative container mx-auto px-4">
          <Breadcrumb
            items={[
              { name: 'Anasayfa', url: '/' },
              { name: 'Hesaplamalar', url: '/hesaplamalar' },
            ]}
            className="mb-6"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <Badge className="px-4 py-1.5 bg-blue-500/20 border border-blue-400/30 text-blue-300 text-sm font-medium rounded-full mb-4">
              <Calculator className="h-4 w-4 mr-2 inline" />
              {filteredCalculations.length} Hesaplama Aracı
            </Badge>

            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent">
                Finansal Hesaplamalar
              </span>
            </h1>

            <p className="text-blue-200/80 text-lg mb-6">Tüm hesaplama araçlarınızı keşfedin</p>

            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Hesaplama ara..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-12 pr-4 py-3.5 text-base bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl text-white placeholder:text-slate-400 focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Filter */}
      <section className="py-4 -mt-6 relative z-10">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-wrap justify-center gap-2 p-2 bg-white/80 backdrop-blur-xl rounded-2xl border border-slate-200 shadow-lg">
              {categoriesList.map((category) => {
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    onClick={() => handleCategoryChange(category.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? `bg-gradient-to-r ${category.color} text-white shadow-lg`
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {/* Calculations Grid */}
            <div className="lg:col-span-3">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-slate-900">
                    {selectedCategory === 'all' ? 'Tüm Hesaplamalar' : selectedCategory}
                  </h2>
                  <Badge className="bg-blue-100 text-blue-700">{filteredCalculations.length}</Badge>
                </div>
              </div>

              {/* Loading State */}
              {isLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-20 bg-slate-200 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : paginatedCalculations.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {paginatedCalculations.map((calc, index) => (
                      <QuickAccessCalculatorCard key={calc.id} calc={calc} index={index} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <nav className="flex items-center justify-center gap-2 mt-8">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="border-slate-300"
                      >
                        <ArrowRight className="h-4 w-4 rotate-180 mr-1" />
                        Önceki
                      </Button>

                      <div className="flex items-center gap-1">
                        {getPageNumbers(currentPage, totalPages).map((page) => (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`w-10 h-10 rounded-xl font-semibold text-sm transition-all ${
                              page === currentPage
                                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                                : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-300'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="border-slate-300"
                      >
                        Sonraki
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    </nav>
                  )}
                </>
              ) : (
                <Card className="bg-white/80 backdrop-blur-xl border-slate-200">
                  <CardContent className="py-16 text-center">
                    <div className="w-20 h-20 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                      <Search className="h-10 w-10 text-slate-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">
                      Hesaplama Bulunamadı
                    </h3>
                    <p className="text-slate-500">
                      {searchQuery
                        ? `"${searchQuery}" için sonuç bulunamadı`
                        : 'Bu kategoride henüz hesaplama yok'}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Recent Calculations */}
              <Card className="bg-white/90 backdrop-blur-xl border-slate-200 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-4">
                  <h3 className="text-white font-bold flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Son Eklenenler
                  </h3>
                </div>
                <CardContent className="p-4 space-y-2">
                  {(recentCalculations || []).length > 0 ? (
                    (recentCalculations || []).map((calc: CalculationData) => (
                      <Link key={calc.id} href={`/hesaplama/${calc.slug}`}>
                        <motion.div
                          whileHover={{ x: 4 }}
                          className="group flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow">
                            <Calculator className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-slate-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
                              {calc.title}
                            </h4>
                            <p className="text-xs text-slate-500">
                              {calc.createdAt
                                ? new Date(calc.createdAt).toLocaleDateString('tr-TR', {
                                    day: 'numeric',
                                    month: 'short',
                                  })
                                : '-'}
                            </p>
                          </div>
                        </motion.div>
                      </Link>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 text-center py-4">Henüz hesaplama yok</p>
                  )}
                </CardContent>
              </Card>

              {/* Quick Access */}
              <Card className="bg-gradient-to-br from-blue-600 to-cyan-600 border-0 shadow-xl text-white overflow-hidden">
                <CardContent className="p-5 relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="relative">
                    <h3 className="font-bold text-lg mb-2">Hızlı Erişim</h3>
                    <p className="text-sm text-white/80 mb-4">
                      Tüm finansal hesaplamalarınızı tek yerden yapın.
                    </p>
                    <Link href="/mali-parametreler">
                      <span className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-white text-blue-600 rounded-xl font-medium text-sm hover:bg-blue-50 transition-colors cursor-pointer shadow-lg">
                        Mali Parametreler
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </span>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Categories Quick Links */}
              <Card className="bg-white/90 backdrop-blur-xl border-slate-200 shadow-lg">
                <CardContent className="p-4">
                  <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-amber-500" />
                    Kategoriler
                  </h3>
                  <div className="space-y-1">
                    {categoriesList.slice(1, 7).map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => handleCategoryChange(cat.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                          selectedCategory === cat.id
                            ? 'bg-blue-50 text-blue-700 font-medium'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
