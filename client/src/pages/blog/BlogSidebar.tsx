import { Link } from 'wouter';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  FileText,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { BlogPostData } from '@/lib/api';

interface BlogSidebarProps {
  popularBlogs: BlogPostData[];
  latestBlogs: BlogPostData[];
}

export function BlogSidebar({ popularBlogs, latestBlogs }: BlogSidebarProps) {
  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return '-';
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getGradient = (index: number) => {
    const gradients = [
      'from-amber-400 to-orange-500',
      'from-slate-400 to-slate-600',
      'from-amber-600 to-amber-800',
      'from-violet-400 to-indigo-500',
      'from-emerald-400 to-teal-500',
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="space-y-8">
      {/* Popular Posts */}
      <Card className="bg-white/90 backdrop-blur-xl border-0 shadow-lg overflow-hidden">
        <CardHeader className="pb-4 bg-gradient-to-r from-amber-50 to-orange-50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl shadow-lg">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <CardTitle className="text-lg flex items-center gap-2">
              Popüler Yazılar
              <Badge className="bg-orange-100 text-orange-700 text-xs">{popularBlogs.length}</Badge>
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 p-5">
          {popularBlogs.slice(0, 5).map((blog, index) => (
            <Link key={blog.id} href={`/blog/${blog.slug}`}>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ x: 5 }}
                className="flex items-start gap-4 p-3 rounded-xl hover:bg-slate-50 transition-all cursor-pointer group"
              >
                {/* Numbered Badge */}
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br ${getGradient(index)} flex items-center justify-center text-white text-sm font-bold shadow-md`}
                >
                  {index + 1}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-slate-900 text-sm line-clamp-2 group-hover:text-violet-600 transition-colors leading-tight">
                    {blog.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-500">
                    <Calendar className="h-3 w-3" />
                    {formatDate(blog.created_at)}
                  </div>
                </div>

                <ChevronRight className="h-4 w-4 text-slate-400 flex-shrink-0 mt-1 group-hover:text-violet-600 transition-colors" />
              </motion.div>
            </Link>
          ))}

          {popularBlogs.length === 0 && (
            <div className="text-center py-6 text-slate-500">
              <Sparkles className="h-8 w-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm">Henüz popüler yazı yok</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Posts */}
      <Card className="bg-white/90 backdrop-blur-xl border-0 shadow-lg overflow-hidden">
        <CardHeader className="pb-4 bg-gradient-to-r from-green-50 to-emerald-50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl shadow-lg">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <CardTitle className="text-lg flex items-center gap-2">
              Son Yazılar
              <Badge className="bg-green-100 text-green-700 text-xs">{latestBlogs.length}</Badge>
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 p-5">
          {latestBlogs.slice(0, 5).map((blog, index) => (
            <Link key={blog.id} href={`/blog/${blog.slug}`}>
              <motion.div
                whileHover={{ x: 5 }}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-all cursor-pointer group"
              >
                {/* Thumbnail */}
                <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100">
                  {blog.featuredImage ? (
                    <img
                      src={blog.featuredImage}
                      alt={blog.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${getGradient(index)}`}
                    >
                      <FileText className="h-6 w-6 text-white/80" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-slate-900 text-sm line-clamp-2 group-hover:text-violet-600 transition-colors leading-tight">
                    {blog.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">{formatDate(blog.created_at)}</p>
                </div>

                <ChevronRight className="h-4 w-4 text-slate-400 flex-shrink-0 group-hover:text-violet-600 transition-colors" />
              </motion.div>
            </Link>
          ))}

          {latestBlogs.length === 0 && (
            <div className="text-center py-6 text-slate-500">
              <Clock className="h-8 w-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm">Henüz yazı yok</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* CTA Card */}
      <Link href="/blog">
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="mt-6">
          <Button className="w-full bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-semibold py-6 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 text-base">
            <FileText className="h-5 w-5 mr-2" />
            Tüm Yazıları Görüntüle
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
        </motion.div>
      </Link>
    </div>
  );
}
