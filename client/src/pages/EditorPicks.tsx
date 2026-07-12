import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calculator,
  Sparkles,
  Target,
  TrendingUp,
  Search,
  Grid3X3,
  LayoutList,
  ArrowRight,
  Star,
  Wallet,
  Percent,
  Shield,
  Building2,
} from 'lucide-react';
import { SEO, Breadcrumb } from '@/components/EnhancedSEO';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Link } from 'wouter';
import type { Calculation } from '@shared/schema';

// Icon mapping for categories
void ({} as Record<string, React.ComponentType<{ className?: string }>>);

// Color mapping for categories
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

// Get icon for calculation
const getCalcIcon = (calc: Calculation) => {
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

export default function EditorPicks() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data: calculations, isLoading } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations?editor_picks=true'],
  });

  // Filter calculations by search
  const filteredCalculations = calculations || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <SEO
        title="Editörün Seçtikleri"
        description="Uzman ekibimizin özenle seçtiği en faydalı finansal hesaplama araçları. Kredi, yatırım, vergi ve muhasebe hesaplamaları için profesyonel araçlar."
        keywords={[
          'editörün seçtikleri',
          'önerilen hesaplamalar',
          'en iyi hesaplama araçları',
          'kredi hesaplama',
          'yatırım hesaplama',
        ]}
        type="website"
        url={`${window.location.origin}/editor-picks`}
      />

      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2 }}
            className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-gradient-to-br from-amber-400/30 via-orange-400/20 to-transparent rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.3 }}
            className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-gradient-to-tl from-purple-400/20 via-violet-400/15 to-transparent rounded-full blur-3xl"
          />

          {/* Floating Stars */}
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0.5, 1, 0.5],
                y: [0, -20, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 5,
              }}
              className="absolute w-1 h-1 bg-amber-400 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
            />
          ))}
        </div>

        <div className="relative container mx-auto px-4">
          <Breadcrumb
            items={[
              { name: 'Anasayfa', url: '/' },
              { name: 'Editörün Seçtikleri', url: '/editor-picks' },
            ]}
            className="mb-8"
          />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            {/* Badge */}
            <motion.div whileHover={{ scale: 1.05 }} className="inline-block mb-6">
              <Badge className="px-5 py-2 bg-gradient-to-r from-amber-100 to-orange-100 border-2 border-amber-300 text-amber-900 text-sm font-semibold rounded-full shadow-lg">
                <Sparkles className="h-4 w-4 mr-2" />
                Editörün Seçtikleri
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-4xl md:text-6xl lg:text-7xl font-black mb-6 leading-tight"
            >
              <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 bg-clip-text text-transparent">
                Editörün
              </span>
              <br />
              <span className="bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 bg-clip-text text-transparent">
                Seçtikleri
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto mb-8"
            >
              Uzman ekibimizin özenle seçtiği en faydalı hesaplama araçları.
              <span className="font-semibold text-amber-600"> Detaylı analizler</span> ve
              <span className="font-semibold text-orange-600"> profesyonel çözümler</span> için
              hemen tıklayın.
            </motion.p>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="max-w-xl mx-auto"
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Hesaplama ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 text-lg bg-white/80 backdrop-blur-xl border-2 border-slate-200 rounded-2xl shadow-lg focus:border-amber-400 focus:ring-4 focus:ring-amber-100 transition-all"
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
              <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                <Star className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{filteredCalculations.length}</p>
                <p className="text-sm text-slate-500">Seçim</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 pb-20">
        <div className="container mx-auto px-4">
          {/* Results Header */}
          <div className="flex items-center justify-between mb-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-slate-900">Editörün Seçtiği Hesaplamalar</h2>
              <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                {filteredCalculations.length} hesaplama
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
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-stretch max-w-5xl mx-auto">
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
          ) : filteredCalculations.length > 0 ? (
            <>
              {/* Grid View */}
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-stretch max-w-5xl mx-auto'
                    : 'space-y-3 max-w-5xl mx-auto'
                }
              >
                {filteredCalculations.map((calc, index) => {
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
                          <Card className="overflow-hidden border border-slate-200 hover:shadow-lg hover:border-amber-200 transition-all duration-300 bg-white group cursor-pointer">
                            <CardContent className="p-4 flex items-center gap-4">
                              <div
                                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${categoryColor} flex items-center justify-center flex-shrink-0 shadow-lg`}
                              >
                                <IconComponent className="w-6 h-6 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-slate-900 group-hover:text-amber-600 transition-colors">
                                  {calc.title}
                                </h3>
                                <p className="text-sm text-slate-500 truncate">
                                  {calc.description || 'Hesaplama aracı'}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] px-2">
                                  ⭐ SEÇİM
                                </Badge>
                                <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" />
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
                        <Card className="h-full min-h-[180px] overflow-hidden border border-slate-200 hover:shadow-xl hover:border-amber-300 transition-all duration-300 bg-white group cursor-pointer">
                          <CardContent className="p-5 flex flex-col h-full">
                            {/* Header with icon and badge */}
                            <div className="flex items-start justify-between mb-3">
                              <div
                                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${categoryColor} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}
                              >
                                <IconComponent className="w-6 h-6 text-white" />
                              </div>
                              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow">
                                ⭐ SEÇİM
                              </Badge>
                            </div>

                            {/* Title */}
                            <h3 className="text-sm font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-amber-600 transition-colors min-h-[2.5rem]">
                              {calc.title}
                            </h3>

                            {/* Description */}
                            <p className="text-xs text-slate-500 line-clamp-2 mb-3 flex-grow min-h-[2rem]">
                              {calc.description || 'Finansal hesaplama aracı'}
                            </p>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-2 mt-auto border-t border-slate-100">
                              <span className="text-[10px] text-slate-400 uppercase tracking-wide">
                                {calc.category || 'Genel'}
                              </span>
                              <div className="flex items-center gap-1.5 text-amber-600 text-xs font-semibold group-hover:gap-2.5 transition-all">
                                <span>Hesapla</span>
                                <ArrowRight className="h-3 w-3" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </>
          ) : (
            /* Empty State */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md mx-auto text-center py-20"
            >
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center">
                <Star className="h-12 w-12 text-amber-500" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Hesaplama Bulunamadı</h3>
              <p className="text-slate-500 mb-6">
                Aradığınız kriterlere uygun hesaplama bulunmuyor.
              </p>
              <Button
                onClick={() => setSearchQuery('')}
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
              >
                Aramayı Temizle
              </Button>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
