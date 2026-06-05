import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, FileText, Lightbulb, Sparkles, Target, TrendingUp, Zap } from 'lucide-react';
import { SEO, Breadcrumb } from '@/components/EnhancedSEO';
import { BlogHero, BlogFeatured, BlogGrid, BlogSidebar } from './blog/index';
import { useBlogPosts, useCategories } from '@/lib/apiQueries';
import type { BlogPostData } from '@/lib/api';

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  kredi: Target,
  yatirim: TrendingUp,
  vergi: Lightbulb,
  muhasebe: BookOpen,
  genel: Zap,
};

const categoryColors: Record<string, string> = {
  kredi: 'from-blue-500 to-cyan-500',
  yatirim: 'from-green-500 to-emerald-500',
  vergi: 'from-amber-500 to-orange-500',
  muhasebe: 'from-rose-500 to-pink-500',
  genel: 'from-indigo-500 to-blue-500',
};

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: blogs, isLoading } = useBlogPosts();
  const { data: categories } = useCategories();

  const featuredBlog = blogs?.find((blog) => blog.featured && blog.published);

  const categoriesList = useMemo(
    () => [
      { id: 'all', name: 'Tümü', icon: Sparkles, color: 'from-violet-500 to-purple-500' },
      ...(categories || []).map((cat) => ({
        id: cat.slug || cat.id,
        name: cat.name,
        icon: categoryIcons[cat.slug || ''] || Zap,
        color: categoryColors[cat.slug || ''] || 'from-indigo-500 to-blue-500',
      })),
    ],
    [categories],
  );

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

  const handleCategoryChange = useCallback((cat: string) => setSelectedCategory(cat), []);
  const handleSearchChange = useCallback((query: string) => setSearchQuery(query), []);
  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('all');
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <SEO
        title="Finansal Rehber Blog"
        description="Muhasebe, finans, kredi hesaplama ve yatırım konularında uzman görüşleri, güncel haberler ve pratik ipuçları. Türkiye'nin en kapsamlı finansal blog platformu."
        keywords={[
          'finansal blog',
          'muhasebe rehberi',
          'kredi hesaplama',
          'yatırım tavsiyeleri',
          'vergi hesaplama',
          'finans haberleri',
          'ekonomi yazıları',
          'muhasebe ipuçları',
        ]}
        type="website"
        image="/blog-og-image.png"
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
            logo: {
              '@type': 'ImageObject',
              url: `${window.location.origin}/logo.png`,
            },
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${window.location.origin}/blog`,
          },
        }}
      />

      <Breadcrumb
        items={[
          { name: 'Anasayfa', url: '/' },
          { name: 'Blog', url: '/blog' },
        ]}
        className="container mx-auto px-4 pt-6"
      />

      <BlogHero
        categoriesList={categoriesList}
        selectedCategory={selectedCategory}
        onCategorySelect={handleCategoryChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />

      {featuredBlog && selectedCategory === 'all' && !searchQuery && (
        <BlogFeatured featuredBlog={featuredBlog} />
      )}

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            <BlogGrid
              blogs={blogs}
              isLoading={isLoading}
              selectedCategory={selectedCategory}
              categoriesList={categoriesList}
              searchQuery={searchQuery}
              onSearchChange={handleSearchChange}
              onCategoryChange={handleCategoryChange}
            />

            <BlogSidebar popularBlogs={popularBlogs} latestBlogs={latestBlogs} />
          </div>
        </div>
      </section>

      {/* Empty State */}
      {!isLoading &&
        (blogs?.length === 0 ||
          (blogs &&
            blogs.length > 0 &&
            blogs.filter((blog) => {
              const tagsArray = Array.isArray(blog.tags) ? blog.tags : [];
              const matchesCategory =
                selectedCategory === 'all' ||
                (blog.category || '').toLowerCase().includes(selectedCategory.toLowerCase()) ||
                (blog.categorySlug || '').toLowerCase().includes(selectedCategory.toLowerCase()) ||
                tagsArray.some((tag) =>
                  (tag as string).toLowerCase().includes(selectedCategory.toLowerCase()),
                );
              const matchesSearch =
                !searchQuery ||
                blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (blog.excerpt?.toLowerCase() || '').includes(searchQuery.toLowerCase());
              return matchesCategory && matchesSearch;
            }).length === 0)) && (
          <section className="py-20">
            <div className="container mx-auto px-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md mx-auto text-center"
              >
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-violet-100 to-purple-100 rounded-full flex items-center justify-center">
                  <BookOpen className="h-12 w-12 text-violet-500" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Blog Yazısı Bulunamadı</h3>
                <p className="text-slate-500 mb-6">
                  Aradığınız kriterlere uygun blog yazısı bulunmuyor.
                </p>
                <button
                  onClick={handleResetFilters}
                  aria-label="Tüm filtreleri temizle ve tüm yazıları göster"
                  className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-violet-600 hover:bg-violet-700"
                >
                  Tüm Yazıları Göster
                </button>
              </motion.div>
            </div>
          </section>
        )}
    </div>
  );
}
