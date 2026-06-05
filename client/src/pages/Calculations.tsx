import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Calculator,
  Lightbulb,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
  Search,
  Grid3X3,
  LayoutList,
  ArrowRight,
  Clock,
  Wallet,
  Percent,
  Shield,
  Building2,
  Landmark,
} from 'lucide-react';
import { SEO, Breadcrumb } from '@/components/EnhancedSEO';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Link } from 'wouter';
import { useCalculationsPaginated, useCategories, useRecentCalculations } from '@/lib/apiQueries';
import type { CalculationData } from '@/lib/api';

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  kredi: Target,
  yatirim: TrendingUp,
  yatırım: TrendingUp,
  vergi: Lightbulb,
  muhasebe: BookOpen,
  genel: Zap,
  finans: Landmark,
  matematik: Calculator,
  sigorta: Shield,
  emeklilik: Building2,
};

const categoryColors: Record<string, string> = {
  kredi: 'from-blue-500 to-cyan-500',
  yatirim: 'from-green-500 to-emerald-500',
  yatırım: 'from-green-500 to-emerald-500',
  vergi: 'from-amber-500 to-orange-500',
  muhasebe: 'from-rose-500 to-pink-500',
  genel: 'from-indigo-500 to-blue-500',
  finans: 'from-purple-500 to-violet-500',
  matematik: 'from-cyan-500 to-teal-500',
  sigorta: 'from-red-500 to-rose-500',
  emeklilik: 'from-yellow-500 to-amber-500',
};

const getCalcIcon = (calc: CalculationData) => {
  const title = (calc.title || '').toLowerCase();
  const category = (calc.category || '').toLowerCase();
  const text = title + category;

  if (text.includes('faiz')) return Percent;
  if (text.includes('kredi')) return Target;
  if (text.includes('yatırım') || text.includes('yatirim')) return TrendingUp;
  if (text.includes('tasarruf')) return Wallet;
  if (text.includes('borsa')) return TrendingUp;
  if (text.includes('sigorta')) return Shield;
  if (text.includes('emeklilik')) return Building2;
  return Calculator;
};

const ITEMS_PER_PAGE = 12;

const getPageNumbers = (currentPage: number, totalPages: number): number[] => {
  const pages: number[] = [];
  const half = Math.floor(5 / 2);
  let start = Math.max(1, currentPage - half);
  const end = Math.min(totalPages, start + 4);
  start = Math.max(1, end - 4);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  return pages;
};

export default function Calculations() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Server-side pagination with category and search filters
  const { data: paginatedData, isLoading } = useCalculationsPaginated(
    currentPage,
    ITEMS_PER_PAGE,
    {
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      search: searchQuery || undefined,
    },
  );
  const { data: categories, isLoading: isCategoriesLoading } = useCategories();
  const { data: recentCalculations } = useRecentCalculations(5);

  const paginatedCalculations = paginatedData?.data || [];
  const totalCalculationsServer = paginatedData?.total || 0;
  const totalPages = Math.ceil(totalCalculationsServer / ITEMS_PER_PAGE);

  const categoriesList = useMemo(
    () => [
      { id: 'all', name: 'Tümü', icon: Sparkles, color: 'from-violet-500 to-purple-500' },
      ...(categories || []).map((cat) => ({
        id: cat.slug || cat.id,
        name: cat.name,
        icon: categoryIcons[cat.slug || ''] || Calculator,
        color: categoryColors[cat.slug || ''] || 'from-indigo-500 to-blue-500',
      })),
    ],
    [categories],
  );

  const handleCategoryChange = useCallback((categoryId: string) => {
    setSelectedCategory(categoryId);
    setCurrentPage(1);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('all');
    setCurrentPage(1);
  }, []);

  const handlePrevPage = useCallback(() => {
    setCurrentPage((p) => Math.max(1, p - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setCurrentPage((p) => Math.min(totalPages, p + 1));
  }, [totalPages]);

  const handlePageClick = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <SEO
        title="Finansal Hesaplama Araçları"
        description="Kredi hesaplama, yatırım getirisi, vergi hesaplama ve muhasebe araçları. Türkiye'nin en kapsamlı finansal hesaplama platformu."
        keywords={[
          'hesaplama araçları',
          'kredi hesaplama',
          'yatırım hesaplama',
          'vergi hesaplama',
          'muhtasar hesaplama',
          'finansal hesaplamalar',
          'kar zarar hesaplama',
        ]}
        type="website"
        image="/calculations-og-image.png"
        url={`${window.location.origin}/hesaplamalar`}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'FinancialCalcPro Hesaplamalar',
          description: 'Finansal hesaplama araçları',
          url: `${window.location.origin}/hesaplamalar`,
          publisher: {
            '@type': 'Organization',
            name: 'FinancialCalcPro',
            logo: {
              '@type': 'ImageObject',
              url: `${window.location.origin}/logo.png`,
            },
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${window.location.origin}/hesaplamalar`,
          },
        }}
      />

      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2 }}
            className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-gradient-to-br from-blue-400/30 via-cyan-400/20 to-transparent rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.3 }}
            className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-gradient-to-tl from-purple-400/20 via-violet-400/15 to-transparent rounded-full blur-3xl"
          />

          {/* Floating Elements */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="absolute top-20 right-[15%] w-16 h-16 bg-white/80 backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-xl border border-white/50"
          >
            <Calculator className="h-8 w-8 text-blue-500" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="absolute top-40 left-[10%] w-14 h-14 bg-white/80 backdrop-blur-xl rounded-xl flex items-center justify-center shadow-xl border border-white/50"
          >
            <TrendingUp className="h-7 w-7 text-emerald-500" />
          </motion.div>
        </div>

        <div className="relative container mx-auto px-4">
          <Breadcrumb
            items={[
              { name: 'Anasayfa', url: '/' },
              { name: 'Hesaplamalar', url: '/hesaplamalar' },
            ]}
            className="mb-8"
          />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div whileHover={{ scale: 1.05 }} className="inline-block mb-6">
              <Badge className="px-5 py-2 bg-gradient-to-r from-blue-100 to-cyan-100 border-2 border-blue-300 text-blue-900 text-sm font-semibold rounded-full shadow-lg">
                <Sparkles className="h-4 w-4 mr-2" />
                Profesyonel Hesaplama Araçları
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-4xl md:text-6xl lg:text-7xl font-black mb-6 leading-tight"
            >
              <span className="bg-gradient-to-r from-slate-900 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                Finansal
              </span>
              <br />
              <span className="bg-gradient-to-r from-cyan-600 via-blue-600 to-slate-900 bg-clip-text text-transparent">
                Hesaplamalar
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto mb-8"
            >
              Kredi, yatırım, vergi ve muhasebe hesaplamaları için
              <span className="font-semibold text-blue-600"> profesyonel araçlar</span> ve
              <span className="font-semibold text-cyan-600"> detaylı analizler</span>
            </motion.p>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="max-w-xl mx-auto"
            >
              <div className="relative">
                <label htmlFor="calc-search" className="sr-only">
                  Hesaplama ara
                </label>
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400"
                  aria-hidden="true"
                />
                <Input
                  id="calc-search"
                  type="text"
                  placeholder="Hesaplama ara..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 text-lg bg-white/80 backdrop-blur-xl border-2 border-slate-200 rounded-2xl shadow-lg focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all"
                />
              </div>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap justify-center gap-6 mt-12"
          >
            <div className="flex items-center gap-3 px-6 py-3 bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-slate-100">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Calculator className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{totalCalculationsServer}</p>
                <p className="text-sm text-slate-500">Hesaplama</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-6 py-3 bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-slate-100">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-500 rounded-xl flex items-center justify-center">
                <Grid3X3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{categories?.length || 0}</p>
                <p className="text-sm text-slate-500">Kategori</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="relative py-6 -mt-4">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-5xl mx-auto"
          >
            <div
              className="flex flex-wrap justify-center gap-2"
              role="group"
              aria-label="Kategori filtreleri"
            >
              {categoriesList.map((category, index) => {
                const Icon = category.icon;
                const isActive = selectedCategory === category.id;
                return (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.03 }}
                  >
                    <button
                      onClick={() => handleCategoryChange(category.id)}
                      role="tab"
                      aria-selected={isActive}
                      aria-pressed={isActive}
                      className={`group flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all duration-300 ${
                        isActive
                          ? `bg-gradient-to-r ${category.color} text-white border-transparent shadow-lg scale-105`
                          : 'bg-white/80 backdrop-blur-xl border-slate-200 hover:border-blue-300 hover:shadow-md'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span className="font-medium text-sm">{category.name}</span>
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {/* Calculations Grid */}
            <div className="lg:col-span-3">
              {/* Results Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-slate-900">
                    {selectedCategory === 'all'
                      ? 'Tüm Hesaplamalar'
                      : categoriesList.find((c) => c.id === selectedCategory)?.name +
                        ' Hesaplamaları'}
                  </h2>
                  <Badge variant="secondary" className="bg-slate-100">
                    {totalCalculationsServer} hesaplama
                  </Badge>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="p-2"
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="p-2"
                  >
                    <LayoutList className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Loading State */}
              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-stretch">
                  {[...Array(8)].map((_, i) => (
                    <Card key={i} className="min-h-[180px] animate-pulse">
                      <CardContent className="p-5 flex flex-col h-full">
                        <div className="flex items-start justify-between mb-3">
                          <div className="h-12 w-12 bg-slate-200 rounded-xl" />
                          <div className="h-5 w-12 bg-slate-200 rounded-full" />
                        </div>
                        <div className="h-4 bg-slate-200 w-full mb-2 rounded" />
                        <div className="h-4 bg-slate-200 w-2/3 mb-3 rounded" />
                        <div className="h-3 bg-slate-200 w-full mb-1 rounded mt-auto" />
                        <div className="h-3 bg-slate-200 w-1/2 rounded" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : paginatedCalculations.length > 0 ? (
                <>
                  {/* Grid View */}
                  <div
                    className={
                      viewMode === 'grid'
                        ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-stretch'
                        : 'space-y-3'
                    }
                  >
                    {paginatedCalculations.map((calc, index) => {
                      const categoryColor =
                        categoryColors[calc.category?.toLowerCase() || ''] ||
                        'from-indigo-500 to-blue-500';
                      const IconComponent = getCalcIcon(calc);

                      if (viewMode === 'list') {
                        return (
                          <motion.div
                            key={calc.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.02 }}
                          >
                            <Link href={`/hesaplama/${calc.slug}`}>
                              <Card className="overflow-hidden border border-slate-200 hover:shadow-lg hover:border-blue-200 transition-all duration-300 bg-white group cursor-pointer">
                                <CardContent className="p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
                                  <div
                                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${categoryColor} flex items-center justify-center flex-shrink-0 shadow-lg`}
                                  >
                                    <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">
                                      {calc.title}
                                    </h3>
                                    <p className="text-xs text-slate-500 truncate">
                                      {calc.description || 'Hesaplama aracı'}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {calc.badge === 'new' && (
                                      <Badge className="bg-emerald-500 text-white text-[10px] px-2 hidden sm:inline-block">
                                        Yeni
                                      </Badge>
                                    )}
                                    {calc.badge === 'popular' && (
                                      <Badge className="bg-amber-500 text-white text-[10px] px-2 hidden sm:inline-block">
                                        Popüler
                                      </Badge>
                                    )}
                                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                  </div>
                                </CardContent>
                              </Card>
                            </Link>
                          </motion.div>
                        );
                      }

                      return (
                        <motion.div
                          key={calc.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.02 }}
                          whileHover={{ y: -4 }}
                          className="h-full"
                        >
                          <Link href={`/hesaplama/${calc.slug}`} className="block h-full">
                            <Card className="h-full min-h-[160px] sm:min-h-[180px] overflow-hidden border border-slate-200 hover:shadow-xl hover:border-blue-300 transition-all duration-300 bg-white group cursor-pointer">
                              <CardContent className="p-3 sm:p-5 flex flex-col h-full">
                                {/* Header with icon and badge */}
                                <div className="flex items-start justify-between mb-2 sm:mb-3">
                                  <div
                                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${categoryColor} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}
                                  >
                                    <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                                  </div>
                                  <div className="flex gap-1">
                                    {calc.badge === 'new' && (
                                      <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full shadow">
                                        Yeni
                                      </Badge>
                                    )}
                                    {calc.badge === 'popular' && (
                                      <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full shadow">
                                        🔥
                                      </Badge>
                                    )}
                                  </div>
                                </div>

                                {/* Title */}
                                <h3 className="text-xs sm:text-sm font-bold text-slate-900 mb-1.5 sm:mb-2 line-clamp-3 sm:line-clamp-2 group-hover:text-blue-600 transition-colors min-h-[2rem] sm:min-h-[2.5rem] leading-snug">
                                  {calc.title}
                                </h3>

                                {/* Description */}
                                <p className="text-[10px] sm:text-xs text-slate-500 line-clamp-2 mb-2 sm:mb-3 flex-grow min-h-[1.5rem] sm:min-h-[2rem]">
                                  {calc.description || 'Finansal hesaplama aracı'}
                                </p>

                                {/* Footer */}
                                <div className="flex items-center justify-between pt-1.5 sm:pt-2 mt-auto border-t border-slate-100">
                                  <span className="text-[9px] sm:text-[10px] text-slate-400 uppercase tracking-wide">
                                    {calc.category || 'Genel'}
                                  </span>
                                  <div className="flex items-center gap-1 sm:gap-1.5 text-blue-600 text-[10px] sm:text-xs font-semibold group-hover:gap-2.5 transition-all">
                                    <span>Hesapla</span>
                                    <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <nav
                      className="flex items-center justify-center gap-3 mt-10"
                      aria-label="Sayfalama navigasyonu"
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePrevPage}
                        disabled={currentPage === 1}
                        aria-label="Önceki sayfa"
                        className="gap-1 px-4 py-2 border-slate-300 hover:border-blue-400 hover:text-blue-600 disabled:opacity-50"
                      >
                        <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />
                        Önceki
                      </Button>

                      <div
                        className="flex items-center gap-2"
                        role="group"
                        aria-label="Sayfa numaraları"
                      >
                        {getPageNumbers(currentPage, totalPages).map((page) => (
                          <button
                            key={page}
                            onClick={() => handlePageClick(page)}
                            aria-label={`Sayfa ${page}`}
                            aria-current={page === currentPage ? 'page' : undefined}
                            className={`w-10 h-10 rounded-xl font-semibold text-sm transition-all duration-200 ${
                              page === currentPage
                                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30'
                                : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                        {totalPages > 5 &&
                          !getPageNumbers(currentPage, totalPages).includes(totalPages) && (
                            <>
                              <span className="px-2 text-slate-400 font-medium" aria-hidden="true">
                                ...
                              </span>
                              <button
                                onClick={() => handlePageClick(totalPages)}
                                aria-label={`Son sayfa ${totalPages}`}
                                aria-current={currentPage === totalPages ? 'page' : undefined}
                                className={`w-10 h-10 rounded-xl font-semibold text-sm transition-all duration-200 ${
                                  currentPage === totalPages
                                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30'
                                    : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600'
                                }`}
                              >
                                {totalPages}
                              </button>
                            </>
                          )}
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                        aria-label="Sonraki sayfa"
                        className="gap-1 px-4 py-2 border-slate-300 hover:border-blue-400 hover:text-blue-600 disabled:opacity-50"
                      >
                        Sonraki
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </nav>
                  )}
                </>
              ) : (
                <Card className="bg-white/80 backdrop-blur-xl border-slate-200">
                  <CardContent className="py-16 text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 mb-4"
                    >
                      <Search className="h-10 w-10 text-slate-400" />
                    </motion.div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">
                      Hesaplama Bulunamadı
                    </h3>
                    <p className="text-slate-500 mb-4">
                      {searchQuery
                        ? `"${searchQuery}" için sonuç bulunamadı`
                        : 'Bu kategoride henüz hesaplama yok'}
                    </p>
                    <Button
                      onClick={handleResetFilters}
                      aria-label="Tüm filtreleri temizle ve tüm hesaplamaları göster"
                    >
                      Tümünü Göster
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Latest Calculations */}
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
                            <h4 className="text-xs sm:text-sm font-medium text-slate-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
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

              {/* Quick Info Card */}
              <Card className="bg-gradient-to-br from-blue-600 to-cyan-600 border-0 shadow-xl text-white overflow-hidden">
                <CardContent className="p-5 relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="relative">
                    <h3 className="font-bold text-lg mb-2">Hızlı Erişim</h3>
                    <p className="text-sm text-white/80 mb-4">
                      Tüm finansal hesaplamalarınızı tek yerden yapın.
                    </p>
                    <Link href="/kategori/kredi">
                      <span className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-white text-blue-600 rounded-xl font-medium text-sm hover:bg-blue-50 transition-colors cursor-pointer shadow-lg">
                        Kredi Hesaplamaları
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
  );
}
