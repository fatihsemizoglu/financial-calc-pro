import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'wouter';

interface Story {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  link?: string;
  storyType: 'custom' | 'featured-calculator';
  calculatorId?: string;
  orderIndex: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export function HomeStories() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [, setLocation] = useLocation();

  // Fetch stories from API
  const {
    data: stories,
    isLoading,
    error,
  } = useQuery<Story[]>({
    queryKey: ['/api/stories'],
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    if (scrollContainerRef.current) {
      const { scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollRight(scrollWidth > clientWidth + 10);
    }
  }, [stories]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 320; // story card width + gap
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  // If no stories or response is not an array, don't render
  if (!Array.isArray(stories) || stories.length === 0) {
    return null;
  }

  return (
    <section className="relative py-16 bg-gradient-to-b from-slate-900 to-slate-950">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true, margin: '-100px' }}
          className="mb-10"
        >
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2">
            Öne Çıkan Hikayeleri Keşfet
          </h2>
          <p className="text-slate-400">En popüler hesaplama araçları ve finansal rehberler</p>
        </motion.div>

        {/* Stories Container */}
        <div className="relative">
          {/* Left Scroll Button */}
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: canScrollLeft ? 1 : 0.3 }}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-blue-600/80 hover:bg-blue-600 text-white transition-all disabled:cursor-not-allowed"
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            aria-label="Sola kaydır"
          >
            <ChevronLeft className="h-6 w-6" />
          </motion.button>

          {/* Right Scroll Button */}
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: canScrollRight ? 1 : 0.3 }}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-blue-600/80 hover:bg-blue-600 text-white transition-all disabled:cursor-not-allowed"
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            aria-label="Sağa kaydır"
          >
            <ChevronRight className="h-6 w-6" />
          </motion.button>

          {/* Stories Scroll Container */}
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex gap-4 overflow-x-auto scroll-smooth pb-4 px-12"
            style={{
              scrollBehavior: 'smooth',
              scrollbarWidth: 'thin',
              scrollbarColor: '#4f46e5 #1e293b',
            }}
          >
            {stories.map((story, index) => (
              <motion.div
                key={story.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                viewport={{ once: true }}
                className="flex-shrink-0 w-72"
              >
                <Link href={story.link || '#'}>
                  <motion.div
                    whileHover={{ scale: 1.05, y: -8 }}
                    className="group relative h-96 rounded-2xl overflow-hidden shadow-xl shadow-blue-500/10 cursor-pointer"
                  >
                    {/* Background Image with Overlay */}
                    <div className="absolute inset-0">
                      <img
                        src={story.imageUrl}
                        alt={story.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {/* Dark overlay gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                    </div>

                    {/* Content */}
                    <div className="absolute inset-0 flex flex-col justify-end p-5">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="space-y-3"
                      >
                        {/* Story Type Badge */}
                        <div className="flex items-center gap-2">
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-500/80 text-white backdrop-blur-sm">
                            {story.storyType === 'featured-calculator'
                              ? '📊 Hesaplama'
                              : '⭐ Öne Çıkanlar'}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="text-white font-bold text-lg leading-snug line-clamp-2">
                          {story.title}
                        </h3>

                        {/* Description */}
                        {story.description && (
                          <p className="text-slate-200 text-sm line-clamp-2">{story.description}</p>
                        )}

                        {/* CTA Button */}
                        <motion.div whileHover={{ scale: 1.05 }} className="pt-2">
                          <button
                            className="w-full py-2 px-4 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold text-sm hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                            onClick={(e) => {
                              e.preventDefault();
                              if (story.link) {
                                if (story.link.startsWith('/')) {
                                  setLocation(story.link);
                                } else {
                                  window.open(story.link, '_blank', 'noopener,noreferrer');
                                }
                              }
                            }}
                          >
                            Keşfet
                          </button>
                        </motion.div>
                      </motion.div>
                    </div>

                    {/* Hover border effect */}
                    <motion.div className="absolute inset-0 rounded-2xl border-2 border-blue-400/0 group-hover:border-blue-400/50 transition-all duration-300 pointer-events-none" />
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
