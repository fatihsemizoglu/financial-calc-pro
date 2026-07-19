import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, TrendingUp, ArrowRight, Clock } from 'lucide-react';
import { SEO, Breadcrumb } from '@/components/EnhancedSEO';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'wouter';
import { useBlogPosts, useCategories } from '@/lib/apiQueries';
import { BlogGrid } from './blog/index';
import { AdvancedSearch } from '@/components/Search';
import { NewsletterDialog } from '@/components/NewsletterDialog';

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newsletterOpen, setNewsletterOpen] = useState(false);

  const { data: blogs, isLoading } = useBlogPosts();
  const { data: categories } = useCategories();

  const categoriesList = useMemo(
    () => [
      { id: 'all', name: 'Tümü', color: 'from-violet-500 to-purple-500' },
      ...(categories || []).map((cat) => ({
        id: cat.slug || cat.id,
        name: cat.name,
        color: 'from-slate-500 to-slate-600',
      })),
    ],
    [categories],
  );

  const filteredBlogs = useMemo(() => {
    let result = blogs || [];

    if (selectedCategory !== 'all') {
      result = result.filter(
        (blog) =>
          blog.category === selectedCategory ||
          blog.categorySlug === selectedCategory ||
          (Array.isArray(blog.tags) &&
            blog.tags.some((tag) =>
              (tag as string).toLowerCase().includes(selectedCategory.toLowerCase()),
            )),
      );
    }

    if (searchQuery) {
      result = result.filter(
        (blog) =>
          blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (blog.excerpt?.toLowerCase() || '').includes(searchQuery.toLowerCase()),
      );
    }

    return result;
  }, [blogs, selectedCategory, searchQuery]);

  const popularBlogs = useMemo(
    () =>
      [...(blogs || [])]
        .sort((a, b) => {
          const viewsA = (a as any).viewCount || 0;
          const viewsB = (b as any).viewCount || 0;
          return viewsB - viewsA;
        })
        .slice(0, 5),
    [blogs],
  );

  const latestBlogs = useMemo(
    () =>
      [...(blogs || [])]
        .sort(
          (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime(),
        )
        .slice(0, 5),
    [blogs],
  );

  const handleCategoryChange = useCallback((cat: string) => {
    setSelectedCategory(cat);
    setSearchQuery('');
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <SEO
        title="Finansal Rehber Blog | FinancialCalcPro"
        description="Muhasebe, finans, kredi hesaplama ve yatırım konularında uzman görüşleri, güncel haberler ve pratik ipuçları."
        keywords={[
          'finansal blog',
          'muhasebe rehberi',
          'kredi hesaplama',
          'yatırım tavsiyeleri',
          'vergi hesaplama',
          'finans haberleri',
        ]}
        type="website"
        url={`${window.location.origin}/blog`}
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'FinancialCalcPro Blog',
          description: 'Finansal hesaplama, muhasebe ve yatırım konularında güncel bilgiler',
          url: `${window.location.origin}/blog`,
          publisher: {
            '@type': 'Organization',
            name: 'FinancialCalcPro',
          },
        }}
      />

      {/* Hero Section - Same style as Calculations */}
      <section className="relative py-12 lg:py-16 overflow-hidden bg-gradient-to-br from-slate-900 via-violet-900 to-slate-900 text-white">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-violet-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-3xl" />
        </div>

        <div className="relative container mx-auto px-4">
          <Breadcrumb
            items={[
              { name: 'Anasayfa', url: '/' },
              { name: 'Blog', url: '/blog' },
            ]}
            className="mb-6"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <Badge className="px-4 py-1.5 bg-violet-500/20 border border-violet-400/30 text-violet-300 text-sm font-medium rounded-full mb-4">
              <BookOpen className="h-4 w-4 mr-2 inline" />
              {filteredBlogs.length} Blog Yazısı
            </Badge>

            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-white via-violet-100 to-white bg-clip-text text-transparent">
                Finansal Rehber Blog
              </span>
            </h1>

            <p className="text-violet-200/80 text-lg mb-6">
              Muhasebe, finans, kredi ve yatırım konularında uzman görüşleri
            </p>

            {/* Search */}
            <div className="w-full max-w-3xl relative mx-auto">
              <div className="absolute -inset-6 -z-10 bg-gradient-to-r from-violet-500/25 via-fuchsia-500/25 to-indigo-500/25 rounded-[2rem] blur-2xl animate-pulse-glow" />
              <div className="absolute -inset-2 -z-10 bg-gradient-to-r from-violet-400/20 via-fuchsia-400/20 to-indigo-400/20 rounded-3xl blur-xl" />
              <AdvancedSearch
                placeholder="Blog yazısı ara..."
                showVoiceSearch={false}
                hidePopularCalculations
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Filter - Same style as Calculations */}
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
            {/* Blog Grid */}
            <div className="lg:col-span-3">
              <BlogGrid
                blogs={filteredBlogs}
                isLoading={isLoading}
                selectedCategory={selectedCategory}
                categoriesList={categoriesList}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onCategoryChange={handleCategoryChange}
              />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Popular Posts */}
              <Card className="bg-white/90 backdrop-blur-xl border-slate-200 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-4">
                  <h3 className="text-white font-bold flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Popüler Yazılar
                  </h3>
                </div>
                <CardContent className="p-4 space-y-2">
                  {popularBlogs.slice(0, 5).map((blog, index) => (
                    <Link key={blog.id} href={`/blog/${blog.slug}`}>
                      <motion.div
                        whileHover={{ x: 4 }}
                        className="group flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow text-white font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-slate-900 line-clamp-2 leading-snug group-hover:text-violet-600 transition-colors">
                            {blog.title}
                          </h4>
                        </div>
                      </motion.div>
                    </Link>
                  ))}
                  {popularBlogs.length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-4">Henüz yazı yok</p>
                  )}
                </CardContent>
              </Card>

              {/* Recent Posts */}
              <Card className="bg-white/90 backdrop-blur-xl border-slate-200 shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-4">
                  <h3 className="text-white font-bold flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Son Yazılar
                  </h3>
                </div>
                <CardContent className="p-4 space-y-2">
                  {latestBlogs.slice(0, 5).map((blog) => (
                    <Link key={blog.id} href={`/blog/${blog.slug}`}>
                      <motion.div
                        whileHover={{ x: 4 }}
                        className="group flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow">
                          <BookOpen className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-slate-900 line-clamp-2 leading-snug group-hover:text-violet-600 transition-colors">
                            {blog.title}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {blog.created_at
                              ? new Date(blog.created_at).toLocaleDateString('tr-TR', {
                                  day: 'numeric',
                                  month: 'short',
                                })
                              : '-'}
                          </p>
                        </div>
                      </motion.div>
                    </Link>
                  ))}
                  {latestBlogs.length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-4">Henüz yazı yok</p>
                  )}
                </CardContent>
              </Card>

              {/* CTA */}
              <Card className="bg-gradient-to-br from-violet-600 to-purple-600 border-0 shadow-xl text-white overflow-hidden">
                <CardContent className="p-5 relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="relative">
                    <h3 className="font-bold text-lg mb-2">Blog'a Abone Ol</h3>
                    <p className="text-sm text-white/80 mb-4">
                      Yeni yazılardan anında haberdar ol.
                    </p>
                    <button
                      onClick={() => setNewsletterOpen(true)}
                      className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-white text-violet-600 rounded-xl font-medium text-sm hover:bg-violet-50 transition-colors cursor-pointer shadow-lg"
                    >
                      Abone Ol
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>
              <NewsletterDialog
                open={newsletterOpen}
                onOpenChange={setNewsletterOpen}
                source="blog"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
