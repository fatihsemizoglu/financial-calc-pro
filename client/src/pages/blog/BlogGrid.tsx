import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Calendar, Clock, FileText, Search, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { LazyImage } from '@/components/LazyImage';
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
                <Card className="group h-full overflow-hidden border border-slate-100 bg-white shadow-sm hover:shadow-lg transition-all duration-300">
                    {/* Image Container */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-50">
                      {blog.featuredImage ? (
                        <LazyImage
                          src={blog.featuredImage}
                          alt={blog.title}
                          aspectRatio={undefined}
                          className="absolute inset-0 [&_img]:group-hover:scale-105 [&_img]:transition-transform [&_img]:duration-700"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${
                            categoriesList[index % categoriesList.length]?.color ||
                            'from-violet-500 to-purple-500'
                          } flex items-center justify-center`}
                        >
                          <FileText className="h-16 w-16 text-white/40" />
                       </div>
                      )}

                      {/* Category Badge */}
                      <div className="absolute top-3 left-3">
                        <span className="inline-flex items-center px-2.5 py-1 text-[11px] font-semibold text-slate-600 bg-white/90 backdrop-blur-sm rounded-md border border-slate-200/50 shadow-sm">
                          {blog.category || 'Blog'}
                       </span>
                     </div>

                      {/* Badge */}
                      <div className="absolute top-3 right-3 flex gap-1.5">
                        {blog.badge === 'new' && (
                          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md">
                            Yeni
                         </span>
                        )}
                        {blog.badge === 'popular' && (
                          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-md">
                            Popüler
                         </span>
                        )}
                        {blog.badge === 'editor_pick' && (
                          <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold text-violet-700 bg-violet-50 border border-violet-200 rounded-md">
                            Seçili
                         </span>
                        )}
                     </div>
                   </div>

                    <CardContent className="p-5">
                      {/* Meta */}
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 mb-2.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(blog.created_at)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />5 dk
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-[15px] font-semibold text-slate-900 leading-snug mb-2 line-clamp-2 group-hover:text-violet-700 transition-colors">
                        {blog.title}
                      </h3>

                      {/* Excerpt */}
                      <p className="text-[13px] text-slate-500 leading-relaxed line-clamp-2 mb-4">
                        {blog.excerpt}
                      </p>

                      {/* Author & CTA */}
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <span className="flex items-center gap-1.5 text-[12px] text-slate-400">
                          <User className="w-3 h-3" />
                          {blog.author}
                        </span>
                        <span className="flex items-center gap-1 text-[12px] font-medium text-violet-600 opacity-0 group-hover:opacity-100 transition-opacity">
                          Devamını Oku
                          <ArrowRight className="w-3 h-3" />
                        </span>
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
