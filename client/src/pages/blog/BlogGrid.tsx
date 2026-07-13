import { Link } from 'wouter';
import { motion } from 'framer-motion';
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

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-r from-violet-500 to-purple-500 rounded-xl shadow-lg">
          <FileText className="h-5 w-5 text-white" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          {selectedCategory === 'all'
            ? 'Tüm Yazılar'
            : categoriesList.find((c) => c.id === selectedCategory)?.name + ' Yazıları'}
        </h2>
        <Badge className="ml-auto bg-violet-100 text-violet-700">{blogs?.length || 0}</Badge>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : blogs && blogs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog, index) => (
            <Link key={blog.id} href={`/blog/${blog.slug}`}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group cursor-pointer h-full"
              >
                <Card className="h-full overflow-hidden border border-slate-200 hover:border-violet-300 hover:shadow-lg transition-all duration-300 bg-white/90 backdrop-blur-xl">
                  {/* Image Container */}
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {blog.featuredImage ? (
                      <img
                        src={blog.featuredImage}
                        alt={blog.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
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

                    {/* Category Badge */}
                    <div className="absolute top-3 left-3 flex gap-2">
                      <Badge className="bg-white/90 text-slate-900 text-xs font-medium shadow-lg backdrop-blur-sm">
                        {blog.category || 'Blog'}
                      </Badge>
                    </div>

                    {/* Reading Time */}
                    <div className="absolute top-3 right-3">
                      <div className="flex items-center gap-1 px-2.5 py-1 bg-white/90 rounded-full text-xs text-slate-600 shadow-lg backdrop-blur-sm">
                        <Clock className="h-3 w-3" />5 dk
                      </div>
                    </div>
                  </div>

                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-bold text-slate-900 line-clamp-2 group-hover:text-violet-600 transition-colors leading-tight">
                      {blog.title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent>
                    <CardDescription className="text-slate-500 line-clamp-2 mb-3 text-sm leading-relaxed">
                      {blog.excerpt}
                    </CardDescription>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {blog.author}
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(blog.created_at)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-violet-600 text-sm font-medium">
                        Oku
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="bg-white/80 backdrop-blur-xl border-slate-200">
          <CardContent className="py-16 text-center">
            <div className="w-20 h-20 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
              <Search className="h-10 w-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Yazı Bulunamadı</h3>
            <p className="text-slate-500 mb-4">
              {searchQuery
                ? `"${searchQuery}" için sonuç bulunamadı`
                : 'Bu kategoride henüz yazı yok'}
            </p>
            <Button
              variant="outline"
              className="mt-2"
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
