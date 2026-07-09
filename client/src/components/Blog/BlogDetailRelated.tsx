import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { ArrowRight, BookOpen, Calendar, Clock, FileText, Sparkles } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LazyImage } from '@/components/LazyImage';
import type { BlogPost } from '@shared/schema';

interface BlogDetailRelatedProps {
  blog: BlogPost;
  relatedBlogs?: BlogPost[];
  calculateReadingTime: (content: string | undefined) => number;
}

export function BlogDetailRelated({
  blog: _blog,
  relatedBlogs,
  calculateReadingTime,
}: BlogDetailRelatedProps) {
  if (!relatedBlogs || relatedBlogs.length === 0) return null;

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return null;
    const dateObj = date instanceof Date ? date : new Date(date);

    if (Number.isNaN(dateObj.getTime())) return null;

    return dateObj.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="relative overflow-hidden border-0 bg-white/90 shadow-xl backdrop-blur-xl">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_left,rgba(124,58,237,0.10),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(6,182,212,0.10),transparent_30%)]" />
        <div className="relative h-2 bg-gradient-to-r from-violet-500 via-purple-500 to-cyan-500" />

        <CardHeader className="relative pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 p-2.5 shadow-lg shadow-violet-500/20">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
                  İlgili Yazılar
                  <Sparkles className="h-4 w-4 text-violet-500" />
                </CardTitle>
                <CardDescription className="mt-1">
                  Bu yazıyla benzer konuları anlatan seçilmiş rehberler
                </CardDescription>
              </div>
            </div>

            <span className="inline-flex w-fit items-center rounded-full border border-violet-100 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
              {relatedBlogs.length} öneri
            </span>
          </div>
        </CardHeader>

        <CardContent className="relative p-4 pt-0 sm:p-6 sm:pt-0">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {relatedBlogs.map((relatedBlog, index) => {
              const readingTime = calculateReadingTime(relatedBlog.content);
              const formattedDate = formatDate(relatedBlog.createdAt);

              return (
                <Link key={relatedBlog.id} href={`/blog/${relatedBlog.slug}`}>
                  <motion.article
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    className="group h-full cursor-pointer overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-500/10"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                      {relatedBlog.featuredImage ? (
                        <LazyImage
                          src={relatedBlog.featuredImage}
                          alt={relatedBlog.title}
                          aspectRatio={undefined}
                          className="absolute inset-0 [&_img]:transition-transform [&_img]:duration-700 [&_img]:group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-500 via-purple-500 to-cyan-500">
                          <FileText className="h-12 w-12 text-white/45" />
                       </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-slate-950/5 to-transparent opacity-70 transition-opacity group-hover:opacity-50" />

                      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                        <span className="inline-flex items-center rounded-full border border-white/30 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm backdrop-blur-sm">
                          {relatedBlog.category || 'Blog'}
                        </span>
                      </div>

                      <div className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm backdrop-blur-sm">
                        #{index + 1}
                      </div>
                    </div>

                    <div className="flex flex-col p-4">
                      <div className="mb-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                        {formattedDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {formattedDate}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {readingTime} dk okuma
                        </span>
                      </div>

                      <h4 className="mb-2 line-clamp-2 text-[15px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-violet-700">
                        {relatedBlog.title}
                      </h4>

                      {relatedBlog.excerpt && (
                        <p className="mb-4 line-clamp-2 text-[13px] leading-relaxed text-slate-500">
                          {relatedBlog.excerpt}
                        </p>
                      )}

                      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="text-xs font-medium text-slate-400">Önerilen içerik</span>
                        <span className="flex items-center gap-1 text-xs font-semibold text-violet-600 transition-transform group-hover:translate-x-0.5">
                          Oku
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </motion.article>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
