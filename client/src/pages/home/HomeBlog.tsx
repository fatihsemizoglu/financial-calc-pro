import { useState, useRef } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  BookOpen,
  ArrowRight,
  CalculatorIcon,
  PercentCircle,
  Wallet2,
  PiggyBankIcon,
  TrendingUpIcon,
  LandmarkIcon,
  Hash,
  Coins,
} from 'lucide-react';
import type { BlogPostData } from '@/lib/api';

interface HomeBlogProps {
  blogPosts?: BlogPostData[];
}

// 3D Card Effect
function Card3D({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rotateXValue = ((e.clientY - centerY) / (rect.height / 2)) * -10;
    const rotateYValue = ((e.clientX - centerX) / (rect.width / 2)) * 10;
    setRotateX(rotateXValue);
    setRotateY(rotateYValue);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transformStyle: 'preserve-3d',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Glowing Border Effect
function GlowingBorder({
  children,
  className = '',
  color = 'blue',
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
}) {
  const [isHovered, setIsHovered] = useState(false);

  const colorMap: Record<string, string> = {
    blue: 'from-blue-500 via-cyan-500 to-blue-500',
    purple: 'from-purple-500 via-pink-500 to-purple-500',
    emerald: 'from-emerald-500 via-teal-500 to-emerald-500',
    orange: 'from-orange-500 via-amber-500 to-orange-500',
    violet: 'from-violet-500 via-indigo-500 to-violet-500',
  };

  return (
    <div
      className={`relative group ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated border */}
      <motion.div
        animate={{
          backgroundPosition: isHovered ? ['0% 50%', '100% 50%', '0% 50%'] : '0% 50%',
        }}
        transition={{
          duration: 3,
          repeat: isHovered ? Infinity : 0,
          ease: 'linear',
        }}
        className={`absolute -inset-[2px] rounded-3xl bg-gradient-to-r ${colorMap[color] || colorMap.blue} opacity-0 group-hover:opacity-100 blur-sm transition-opacity duration-500`}
        style={{ backgroundSize: '200% 200%' }}
      />
      {children}
    </div>
  );
}

export function HomeBlog({ blogPosts }: HomeBlogProps) {
  const [blogSlide, setBlogSlide] = useState(0);
  const blogItemsPerSlide = 3;
  const totalBlogSlides = Math.ceil((blogPosts?.length || 0) / blogItemsPerSlide);

  const nextBlogSlide = () => {
    setBlogSlide((prev) => (prev + 1) % totalBlogSlides);
  };

  const prevBlogSlide = () => {
    setBlogSlide((prev) => (prev - 1 + totalBlogSlides) % totalBlogSlides);
  };

  const currentBlogPosts =
    blogPosts?.slice(blogSlide * blogItemsPerSlide, (blogSlide + 1) * blogItemsPerSlide) || [];

  if (!blogPosts || blogPosts.length === 0) {
    return null;
  }

  return (
    <section className="relative py-20 bg-gradient-to-b from-white via-slate-50/50 to-white overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 180, 270, 360],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute top-1/4 right-1/4 w-[500px] h-[500px] border border-violet-200/20 rounded-full"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            rotate: [360, 270, 180, 90, 0],
          }}
          transition={{
            duration: 40,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute bottom-1/4 left-1/4 w-[600px] h-[600px] border border-purple-200/20 rounded-full"
        />
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute top-1/3 right-1/3 w-72 h-72 bg-gradient-to-br from-violet-200/40 to-purple-200/40 rounded-full blur-3xl"
        />

        {/* Floating Calculator Icons */}
        {[
          { Icon: CalculatorIcon, delay: 0 },
          { Icon: PercentCircle, delay: 0.8 },
          { Icon: Wallet2, delay: 1.6 },
          { Icon: PiggyBankIcon, delay: 2.4 },
          { Icon: TrendingUpIcon, delay: 3.2 },
          { Icon: LandmarkIcon, delay: 4 },
          { Icon: Hash, delay: 4.8 },
          { Icon: Coins, delay: 5.6 },
        ].map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{
              opacity: [0.08, 0.2, 0.08],
              y: [0, -25, 0],
              rotate: [0, 10, -10, 0],
            }}
            transition={{
              duration: 7 + Math.random() * 3,
              repeat: Infinity,
              delay: item.delay,
              ease: 'easeInOut',
            }}
            className="absolute text-violet-300/40"
            style={{
              left: `${8 + i * 12}%`,
              top: `${15 + (i % 4) * 20}%`,
            }}
          >
            <item.Icon className="w-11 h-11" />
          </motion.div>
        ))}
      </div>

      <div className="relative container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {/* Animated Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="inline-block mb-6"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 rounded-2xl blur-lg opacity-50 animate-pulse" />
                <div className="relative flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 rounded-2xl shadow-lg">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                  >
                    <FileText className="h-5 w-5 text-white" />
                  </motion.div>
                  <span className="text-white font-bold text-lg">Finansal Rehberler</span>
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-3 h-3 bg-white rounded-full"
                  />
                </div>
              </div>
            </motion.div>

            {/* Title */}
            <motion.h2
              className="text-4xl md:text-5xl lg:text-6xl font-black mb-6"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Blog
              </span>
              <br />
              <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 bg-clip-text text-transparent">
                Yazıları
              </span>
            </motion.h2>

            <motion.p
              className="text-lg md:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              viewport={{ once: true }}
            >
              Finansal dünyadan güncel haberler ve rehberler ile bilgileniniz.
            </motion.p>
          </motion.div>

          {/* Blog Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentBlogPosts.map((post, index) => {
              const cardColors = [
                { border: 'from-violet-500 via-purple-500 to-indigo-500', glow: 'purple' },
                { border: 'from-blue-500 via-cyan-500 to-teal-500', glow: 'blue' },
                { border: 'from-emerald-500 via-teal-500 to-cyan-500', glow: 'emerald' },
              ];
              const cardColor = cardColors[index % cardColors.length]!;

              // Gösterilecek tarih: önce güncelleme, yoksa eklenme tarihi
              const displayDateRaw =
                post.updatedAt ?? post.updated_at ?? post.createdAt ?? post.created_at;
              const createdRaw = post.createdAt ?? post.created_at;
              const displayDate = displayDateRaw ? new Date(displayDateRaw) : null;
              const isUpdated =
                !!displayDateRaw && !!createdRaw && displayDateRaw !== createdRaw;
              const monthLabel = displayDate
                ? displayDate.toLocaleDateString('tr-TR', { month: 'short' })
                : 'Oca';
              const dayLabel = displayDate ? displayDate.getDate() : '1';

              return (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 50, rotateX: -15 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Link href={`/blog/${post.slug}`}>
                    <Card3D>
                      <GlowingBorder color={cardColor.glow}>
                        <motion.div
                          whileHover={{ y: -10 }}
                          className="group relative h-full min-h-[420px] bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden flex flex-col"
                          style={{ transformStyle: 'preserve-3d' }}
                        >
                          {/* Top Gradient Bar */}
                          <div className={`h-2 bg-gradient-to-r ${cardColor.border}`} />

                          {/* Date Badge - Calendar Style */}
                          <div className="absolute top-4 right-4 z-10">
                            <motion.div
                              initial={{ scale: 0 }}
                              whileInView={{ scale: 1 }}
                              transition={{ delay: index * 0.1 + 0.3, type: 'spring' }}
                              className="flex flex-col items-center bg-white rounded-xl shadow-lg overflow-hidden"
                              title={
                                isUpdated
                                  ? 'Güncelleme tarihi'
                                  : 'Eklenme tarihi'
                              }
                            >
                              {/* Month */}
                              <div className="px-3 py-1 bg-gradient-to-r from-violet-500 to-purple-500 text-white text-xs font-bold uppercase">
                                {monthLabel}
                              </div>
                              {/* Day */}
                              <div className="px-3 py-1 text-gray-900 text-lg font-bold">
                                {dayLabel}
                              </div>
                              {isUpdated && (
                                <div className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[9px] font-bold uppercase tracking-wide w-full text-center">
                                  Güncellendi
                                </div>
                              )}
                            </motion.div>
                          </div>

                          {/* Featured Image */}
                          <div className="relative h-48 overflow-hidden">
                            {post.featuredImage ? (
                              <img
                                src={post.featuredImage}
                                alt={post.title}
                                width={400}
                                height={192}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                            ) : (
                              <div
                                className={`w-full h-full bg-gradient-to-br ${cardColor.border} flex items-center justify-center`}
                              >
                                <FileText className="h-12 w-12 text-white/80" />
                              </div>
                            )}
                            {/* Gradient Overlay */}
                            <div
                              className={`absolute inset-0 bg-gradient-to-t ${cardColor.border} opacity-30 group-hover:opacity-50 transition-opacity duration-300`}
                            />
                          </div>

                          <div className="p-6 flex-1 flex flex-col">
                            {/* Category Badge */}
                            <div className="flex items-center gap-2 mb-3">
                              <span
                                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${cardColor.border} text-white shadow-md`}
                              >
                                {post.category || 'Genel'}
                              </span>
                              {post.badge === 'new' && (
                                <span className="inline-flex items-center px-2 py-0.5 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full text-xs font-bold text-white">
                                  Yeni
                                </span>
                              )}
                              {post.badge === 'popular' && (
                                <span className="inline-flex items-center px-2 py-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full text-xs font-bold text-white">
                                  Popüler
                                </span>
                              )}
                            </div>

                            {/* Title */}
                            <h3
                              className="text-lg font-bold text-slate-800 mb-2 group-hover:text-violet-600 transition-colors leading-snug line-clamp-2"
                              style={{ transform: 'translateZ(20px)' }}
                            >
                              {post.title}
                            </h3>

                            {/* Excerpt */}
                            <p className="text-slate-500 text-sm leading-relaxed mb-4 line-clamp-2">
                              {post.excerpt}
                            </p>

                            {/* Action Button */}
                            <div className="flex items-center justify-end pt-4 border-t border-slate-100 mt-auto">
                              <motion.div
                                whileHover={{ x: 5 }}
                                className="flex items-center gap-2 text-violet-600 font-bold"
                              >
                                <span className="text-sm">Devamını Oku</span>
                                <div
                                  className={`w-8 h-8 rounded-full bg-gradient-to-r ${cardColor.border} flex items-center justify-center shadow-md`}
                                >
                                  <ArrowRight className="h-4 w-4 text-white" />
                                </div>
                              </motion.div>
                            </div>
                          </div>

                          {/* Hover Overlay Gradient */}
                          <div
                            className={`absolute inset-0 bg-gradient-to-br ${cardColor.border} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500 pointer-events-none`}
                          />
                        </motion.div>
                      </GlowingBorder>
                    </Card3D>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Navigation Arrows */}
          {totalBlogSlides > 1 && (
            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={prevBlogSlide}
                className="p-3 rounded-full bg-white shadow-lg border border-violet-200 text-violet-600 hover:bg-violet-50 hover:scale-110 active:scale-95 transition-all"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={nextBlogSlide}
                className="p-3 rounded-full bg-white shadow-lg border border-violet-200 text-violet-600 hover:bg-violet-50 hover:scale-110 active:scale-95 transition-all"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>
          )}

          {/* CTA Button */}
          <div className="text-center mt-12">
            <Link href="/blog">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-violet-500/30 hover:shadow-xl hover:shadow-violet-500/40 transition-all duration-300 overflow-hidden"
              >
                {/* Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

                {/* Icon */}
                <div className="relative flex items-center justify-center w-10 h-10 bg-white/20 rounded-xl backdrop-blur-sm">
                  <BookOpen className="h-5 w-5" />
                </div>

                {/* Text */}
                <span className="relative text-lg">Tüm Yazıları Görüntüle</span>

                {/* Arrow */}
                <div className="relative flex items-center justify-center w-10 h-10 bg-white/20 rounded-xl backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
