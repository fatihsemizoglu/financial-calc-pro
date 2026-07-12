import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Clock, Star, User, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { BlogPostData } from '@/lib/api';

interface BlogFeaturedProps {
  featuredBlog: BlogPostData | null | undefined;
}

export function BlogFeatured({ featuredBlog }: BlogFeaturedProps) {
  if (!featuredBlog) return null;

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
    <section className="py-12">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-6xl mx-auto"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl shadow-lg">
              <Star className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Öne Çıkan Yazı</h2>
          </div>

          <Link href={`/blog/${featuredBlog.slug}`}>
            <motion.div
              whileHover={{ scale: 1.01 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 shadow-2xl cursor-pointer"
            >
              {/* Background Image */}
              {featuredBlog.featuredImage ? (
                <img
                  src={featuredBlog.featuredImage}
                  alt={featuredBlog.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-violet-700 via-purple-700 to-indigo-800" />
              )}

              {/* Animated Gradient Orbs */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.5, 0.3],
                  }}
                  transition={{ duration: 8, repeat: Infinity }}
                  className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl"
                />
                <motion.div
                  animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.2, 0.4, 0.2],
                  }}
                  transition={{ duration: 10, repeat: Infinity }}
                  className="absolute -bottom-20 -left-20 w-[300px] h-[300px] bg-violet-400/20 rounded-full blur-3xl"
                />
              </div>

              {/* Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/50 to-transparent" />

              {/* Content */}
              <div className="relative p-8 md:p-12 flex flex-col md:flex-row items-start gap-8">
                <div className="flex-1">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="flex items-center gap-3 mb-4"
                  >
                    <Badge className="bg-amber-500 text-white border-0 px-3 py-1">
                      <Sparkles className="h-3 w-3 mr-1 fill-current" />
                      Öne Çıkan
                    </Badge>
                    {featuredBlog.category && (
                      <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                        {featuredBlog.category}
                      </Badge>
                    )}
                  </motion.div>

                  <motion.h3
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-3xl md:text-4xl font-bold text-white mb-4 group-hover:text-violet-200 transition-colors leading-tight"
                  >
                    {featuredBlog.title}
                  </motion.h3>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-lg text-slate-200 mb-6 line-clamp-2"
                  >
                    {featuredBlog.excerpt}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-center gap-6 text-sm text-slate-300"
                  >
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {featuredBlog.author}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {formatDate(featuredBlog.created_at)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />5 dk okuma
                    </div>
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 }}
                  className="hidden md:flex items-center"
                >
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ArrowRight className="h-8 w-8 text-white" />
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
