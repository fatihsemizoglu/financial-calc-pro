import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { Clock, FileText, BookOpen, Tag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { BlogPost } from '@shared/schema';

interface BlogDetailRelatedProps {
  blog: BlogPost;
  relatedBlogs?: BlogPost[];
  calculateReadingTime: (content: string | undefined) => number;
}

const categoryColors: Record<string, string> = {
  finans: 'from-emerald-500 to-teal-500',
  yatirim: 'from-blue-500 to-cyan-500',
  kredi: 'from-violet-500 to-purple-500',
  vergi: 'from-amber-500 to-orange-500',
  muhasebe: 'from-rose-500 to-pink-500',
  genel: 'from-indigo-500 to-blue-500',
  default: 'from-violet-500 to-purple-500',
};

export function BlogDetailRelated({
  blog,
  relatedBlogs,
  calculateReadingTime,
}: BlogDetailRelatedProps) {
  const categorySlug = (blog.category?.toLowerCase() || 'genel') as keyof typeof categoryColors;
  const categoryColor = categoryColors[categorySlug] || categoryColors.default;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {relatedBlogs && relatedBlogs.length > 0 && (
        <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
          <div className={`h-2 bg-gradient-to-r ${categoryColor}`} />
          <CardHeader className="text-center items-center">
            <CardTitle className="flex items-center justify-center gap-3 text-lg">
              <div className={`p-2 bg-gradient-to-br ${categoryColor} rounded-xl`}>
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              İlgili Yazılar
            </CardTitle>
            <CardDescription>Benzer konularda diğer blog yazıları</CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {relatedBlogs.map((relatedBlog) => (
                <Link key={relatedBlog.id} href={`/blog/${relatedBlog.slug}`}>
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="group cursor-pointer h-full"
                  >
                    <div className="flex items-center gap-4 p-3 rounded-xl border border-slate-100 hover:border-violet-200 hover:bg-violet-50/50 transition-all duration-300 h-full">
                      <div className="relative flex-shrink-0 w-20 h-16 sm:w-24 sm:h-18 rounded-lg overflow-hidden shadow-md">
                        {relatedBlog.featuredImage ? (
                          <img
                            src={relatedBlog.featuredImage}
                            alt={relatedBlog.title}
                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center">
                            <FileText className="h-6 w-6 text-white/80" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm sm:text-base text-slate-900 line-clamp-2 group-hover:text-violet-600 transition-colors leading-snug">
                          {relatedBlog.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-1 text-slate-500">
                          <Clock className="h-3 w-3" />
                          <span className="text-xs">
                            {calculateReadingTime(relatedBlog.content)} dk okuma
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}

interface BlogTagsProps {
  tags: string | string[] | null | undefined;
}

export function BlogTags({ tags }: BlogTagsProps) {
  const tagsArray = Array.isArray(tags)
    ? tags
    : typeof tags === 'string' && tags
      ? tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

  if (tagsArray.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-violet-500 to-purple-500" />
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-lg">
            <div className="p-2 bg-gradient-to-r from-violet-500 to-purple-500 rounded-xl">
              <Tag className="h-5 w-5 text-white" />
            </div>
            Etiketler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {tagsArray.map((tag, index) => (
              <motion.div
                key={tag}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 + index * 0.05 }}
              >
                <Badge
                  variant="secondary"
                  className="cursor-pointer hover:bg-violet-100 transition-colors px-3 py-1"
                >
                  {tag}
                </Badge>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
