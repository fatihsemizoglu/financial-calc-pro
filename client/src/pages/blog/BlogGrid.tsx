import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Calendar, Clock, FileText, Search, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import type { BlogPostData } from '@/lib/api';

interface BlogGridProps {
  blogs: BlogPostData[] | undefined;
  isLoading: boolean;
  selectedCategory: string;
  categoriesList: {
    id: string;
    name: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
  }[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onCategoryChange: (category: string) => void;
}

export function BlogGrid({
  blogs,
  isLoading,
  selectedCategory,
  categoriesList,
  searchQuery,
  onSearchChange,
  onCategoryChange,
}: BlogGridProps) {
  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return '-';
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const filteredBlogs =
    blogs?.filter((blog) => {
      const tagsArray = Array.isArray(blog.tags) ? blog.tags : [];
      const matchesCategory =
        selectedCategory === 'all' ||
        blog.category === selectedCategory ||
        blog.categorySlug === selectedCategory ||
        tagsArray.some((tag) =>
          (tag as string).toLowerCase().includes(selectedCategory.toLowerCase()),
        );
      const matchesSearch =
        !searchQuery ||
        blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (blog.excerpt?.toLowerCase() || '').includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    }) || [];

  return (
    <div className="lg:col-span-2">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-r from-violet-500 to-purple-500 rounded-xl shadow-lg">
          <FileText className="h-5 w-5 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">
          {selectedCategory === 'all'
            ? 'Tüm Yazılar'
            : categoriesList.find((c) => c.id === selectedCategory)?.name + ' Yazıları'}
        </h2>
        <Badge variant="secondary" className="ml-auto">
          {filteredBlogs.length}
        </Badge>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-56 w-full" />
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : filteredBlogs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {filteredBlogs.map((blog, index) => (
              <motion.div
                key={blog.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link href={`/blog/${blog.slug}`}>
                  <Card className="group h-full overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white/90 backdrop-blur-xl relative">
                    {/* Image Container */}
                    <div className="relative aspect-[16/10] overflow-hidden">
                      {blog.featuredImage ? (
                        <img
                          src={blog.featuredImage}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${
                            categoriesList[index % categoriesList.length]?.color ||
                            'from-violet-500 to-purple-500'
                          } flex items-center justify-center`}
                        >
                          <FileText className="h-16 w-16 text-white/80" />
                        </div>
                      )}

                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300" />

                      {/* Category Badge */}
                      <div className="absolute top-4 left-4 flex gap-2">
                        <Badge className="bg-white/90 text-slate-900 text-xs font-medium shadow-lg backdrop-blur-sm">
                          {blog.category || 'Blog'}
                        </Badge>
                        {blog.badge === 'new' && (
                          <Badge className="bg-emerald-500 text-white text-xs font-medium shadow-lg">
                            ✨ Yeni
                          </Badge>
                        )}
                        {blog.badge === 'popular' && (
                          <Badge className="bg-orange-500 text-white text-xs font-medium shadow-lg">
                            🔥 Popüler
                          </Badge>
                        )}
                        {blog.badge === 'editor_pick' && (
                          <Badge className="bg-violet-500 text-white text-xs font-medium shadow-lg">
                            ⭐ Seçili
                          </Badge>
                        )}
                      </div>

                      {/* Reading Time */}
                      <div className="absolute top-4 right-4">
                        <div className="flex items-center gap-1 px-3 py-1.5 bg-white/90 rounded-full text-xs text-slate-600 shadow-lg backdrop-blur-sm">
                          <Clock className="h-3 w-3" />5 dk
                        </div>
                      </div>

                      {/* Title Overlay on Hover */}
                      <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">
                          {blog.title}
                        </h3>
                        <p className="text-sm text-slate-200 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                          {blog.excerpt}
                        </p>
                      </div>
                    </div>

                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg font-bold text-slate-900 line-clamp-2 group-hover:text-violet-600 transition-colors leading-tight no-underline">
                        {blog.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent>
                      <CardDescription className="text-slate-500 line-clamp-3 mb-4 text-sm leading-relaxed">
                        {blog.excerpt}
                      </CardDescription>

                      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <div className="flex items-center gap-1.5">
                            <User className="h-3 w-3" />
                            {blog.author}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3 w-3" />
                            {formatDate(blog.created_at)}
                          </div>
                        </div>

                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          whileHover={{ opacity: 1, x: 0 }}
                          className="flex items-center gap-1 text-violet-600 text-sm font-medium"
                        >
                          Oku
                          <ArrowRight className="h-4 w-4" />
                        </motion.div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <Card className="bg-white/80 backdrop-blur-xl">
          <CardContent className="py-16 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 mb-4"
            >
              <Search className="h-10 w-10 text-slate-400" />
            </motion.div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Yazı Bulunamadı</h3>
            <p className="text-slate-500">
              {searchQuery
                ? `"${searchQuery}" için sonuç bulunamadı`
                : 'Bu kategoride henüz yazı yok'}
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                onSearchChange('');
                onCategoryChange('all');
              }}
            >
              Tümünü Göster
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
