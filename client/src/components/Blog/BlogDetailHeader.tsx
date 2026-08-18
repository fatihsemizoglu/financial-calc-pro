import { motion } from 'framer-motion';
import { Sparkles, Calendar, Clock, Eye, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Breadcrumb } from '@/components/EnhancedSEO';
import { Link } from 'wouter';
import type { BlogPost } from '@shared/schema';

interface BlogDetailHeaderProps {
  blog: BlogPost;
  calculateReadingTime?: (content: string | undefined) => number;
  formatDate?: (date: Date | string | null | undefined) => string;
}

const categoryColors: Record<string, string> = {
  finans: 'from-emerald-500 to-teal-500',
  yatirim: 'from-blue-500 to-cyan-500',
  kredi: 'from-violet-500 to-purple-500',
  vergi: 'from-amber-500 to-orange-500',
  muhasebe: 'from-rose-500 to-pink-500',
  genel: 'from-indigo-500 to-blue-500',
  default: 'from-green-500 to-emerald-500',
};

export function BlogDetailHeader({
  blog,
  calculateReadingTime,
  formatDate,
}: BlogDetailHeaderProps) {
  const categorySlug = (blog.category?.toLowerCase() || 'genel') as keyof typeof categoryColors;
  const categoryColor = categoryColors[categorySlug] || categoryColors.default;

  const getReadingTime = () => {
    if (calculateReadingTime) return calculateReadingTime(blog.content);
    if (!blog.content) return 1;
    const text = blog.content.replace(/<[^>]*>/g, '');
    const words = text.trim().split(/\s+/).length;
    return Math.ceil(words / 200) || 1;
  };

  const getFormattedDate = () => {
    if (formatDate) return formatDate(blog.createdAt);
    if (!blog.createdAt) return '-';
    const dateObj = blog.createdAt instanceof Date ? blog.createdAt : new Date(blog.createdAt);
    return dateObj.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getFormattedUpdatedDate = () => {
    if (formatDate) return formatDate(blog.updatedAt);
    if (!blog.updatedAt) return null;
    const dateObj = blog.updatedAt instanceof Date ? blog.updatedAt : new Date(blog.updatedAt);
    return dateObj.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const updatedDate = getFormattedUpdatedDate();
  const isUpdatedDifferent = updatedDate && getFormattedDate() !== updatedDate ? updatedDate : null;

  const views = blog.viewCount || 0;
  const tagsArray: string[] = Array.isArray(blog.tags)
    ? blog.tags
    : typeof blog.tags === 'string' && blog.tags
      ? blog.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

  return (
    <>
      <Breadcrumb
        items={[
          { name: 'Ana Sayfa', url: '/' },
          { name: 'Blog', url: '/blog' },
          { name: blog.title, url: `/blog/${blog.slug}` },
        ]}
        className="container mx-auto px-4 pt-6 relative z-10"
      />

      <section className="relative py-10 lg:py-16 overflow-hidden">
        {blog.featuredImage && (
          <div className="absolute inset-0">
            <img
              src={blog.featuredImage}
              alt={blog.title}
              width={1920}
              height={600}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              onError={(e) => {
                (e.target as HTMLImageElement).parentElement?.remove();
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/60 to-white/90" />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
              className={`absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-to-br ${categoryColor}/40 rounded-full blur-3xl`}
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className={`absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-gradient-to-tl ${categoryColor}/30 rounded-full blur-3xl`}
            />
          </div>
        )}

        {!blog.featuredImage && (
          <div className="absolute inset-0">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
              className={`absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-gradient-to-br ${categoryColor}/15 rounded-full blur-3xl`}
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className={`absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-gradient-to-tl ${categoryColor}/10 rounded-full blur-3xl`}
            />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
          </div>
        )}

        <div className="relative container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            <Link href="/blog">
              <motion.button
                whileHover={{ x: -4 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Blog'a Dön
              </motion.button>
            </Link>

            <motion.div whileHover={{ scale: 1.05 }} className="inline-block mb-4">
              <Badge
                className={`px-4 py-1.5 bg-gradient-to-r ${categoryColor} text-white text-sm font-semibold rounded-full shadow-lg`}
              >
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                {blog.category || 'Blog'}
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-3xl sm:text-4xl md:text-5xl font-black mb-6 leading-tight"
            >
              <span className="bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent">
                {blog.title}
              </span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-wrap items-center gap-4 mb-6"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-10 h-10 bg-gradient-to-br ${categoryColor} rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-lg`}
                >
                  {blog.author?.charAt(0) || 'A'}
                </div>
                <div>
                  <p className="font-semibold text-sm text-slate-900">
                    {blog.author || 'FinancialCalcPro'}
                  </p>
                  <p className="text-xs text-slate-500">Yazar</p>
                </div>
              </div>
              <div className="hidden sm:block w-px h-8 bg-slate-200" />
              <div className="flex items-center gap-1.5 text-slate-600">
                <Calendar className="h-4 w-4" />
                <span className="text-sm">
                  <span className="font-medium text-slate-700">Eklenme Tarihi:</span>{' '}
                  {getFormattedDate()}
                </span>
              </div>
              {isUpdatedDifferent && (
                <>
                  <div className="hidden sm:block w-px h-8 bg-slate-200" />
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">
                      <span className="font-medium text-slate-700">Güncellenme Tarihi:</span>{' '}
                      {isUpdatedDifferent}
                    </span>
                  </div>
                </>
              )}
              <div className="hidden sm:block w-px h-8 bg-slate-200" />
              <div className="flex items-center gap-1.5 text-slate-600">
                <Clock className="h-4 w-4" />
                <span className="text-sm">{getReadingTime()} dk okuma</span>
              </div>
              <div className="hidden sm:block w-px h-8 bg-slate-200" />
              <div className="flex items-center gap-1.5 text-slate-600">
                <Eye className="h-4 w-4" />
                <span className="text-sm">{views} görüntülenme</span>
              </div>
            </motion.div>

            {tagsArray.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-wrap items-center gap-2"
              >
                {tagsArray.slice(0, 6).map((tag, idx) => (
                  <Badge
                    key={idx}
                    variant="secondary"
                    className="px-3 py-1 text-xs rounded-full shadow-sm transition-all hover:shadow-md hover:scale-105 bg-slate-100 text-slate-700 hover:bg-slate-200"
                  >
                    #{tag}
                  </Badge>
                ))}
              </motion.div>
            )}

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className={`w-24 h-1 bg-gradient-to-r ${categoryColor} mt-6 rounded-full`}
            />
          </motion.div>
        </div>
      </section>
    </>
  );
}
