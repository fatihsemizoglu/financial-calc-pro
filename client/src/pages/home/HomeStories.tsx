import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { X, ChevronLeft, ChevronRight, ExternalLink, Pause, Play, Sparkles } from 'lucide-react';

interface Story {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  link?: string;
  storyType: 'custom' | 'featured-calculator';
  orderIndex: number;
  isActive: boolean;
}

const STORY_DURATION = 5000; // 5 seconds per story

export function HomeStories() {
  const [, setLocation] = useLocation();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const { data: stories } = useQuery<Story[]>({
    queryKey: ['/api/stories'],
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const activeStories = (stories || [])
    .filter((s) => s.isActive)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  // Don't render anything if no stories
  if (activeStories.length === 0) return null;

  return (
    <>
      <InstagramStoryTray stories={activeStories} onOpen={(i) => setOpenIndex(i)} />
      <AnimatePresence>
        {openIndex !== null && (
          <StoryViewer
            stories={activeStories}
            startIndex={openIndex}
            onClose={() => setOpenIndex(null)}
            onNavigate={(href) => {
              setOpenIndex(null);
              if (href.startsWith('/')) setLocation(href);
              else window.open(href, '_blank', 'noopener,noreferrer');
            }}
            isPaused={isPaused}
            setIsPaused={setIsPaused}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Instagram-style horizontal tray                                            */
/* -------------------------------------------------------------------------- */

function InstagramStoryTray({
  stories,
  onOpen,
}: {
  stories: Story[];
  onOpen: (index: number) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    return () => {
      el.removeEventListener('scroll', updateArrows);
      window.removeEventListener('resize', updateArrows);
    };
  }, [updateArrows, stories.length]);

  const scroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -200 : 200, behavior: 'smooth' });
  };

  return (
    <section className="border-b border-slate-200/60 dark:border-slate-800/60 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-10">
        <div className="relative py-4">
          {canLeft && (
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-white shadow-md border border-slate-200 hover:bg-slate-50 transition"
              aria-label="Sola kaydır"
            >
              <ChevronLeft className="h-4 w-4 text-slate-700" />
            </button>
          )}
          {canRight && (
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full bg-white shadow-md border border-slate-200 hover:bg-slate-50 transition"
              aria-label="Sağa kaydır"
            >
              <ChevronRight className="h-4 w-4 text-slate-700" />
            </button>
          )}

          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto scroll-smooth px-1 py-1"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {stories.map((story, i) => (
              <button
                key={story.id}
                onClick={() => onOpen(i)}
                className="flex flex-col items-center gap-1.5 flex-shrink-0 group"
                aria-label={`Hikaye: ${story.title}`}
              >
                <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-rose-500 via-pink-500 to-fuchsia-500 group-hover:scale-105 transition-transform">
                  <div className="p-[2px] rounded-full bg-white dark:bg-slate-900">
                    <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full overflow-hidden bg-slate-100">
                      <img
                        src={story.imageUrl}
                        alt={story.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-slate-700 dark:text-slate-200 max-w-[70px] truncate group-hover:text-rose-600 transition-colors">
                  {story.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Full-screen story viewer (Instagram-style)                                */
/* -------------------------------------------------------------------------- */

function StoryViewer({
  stories,
  startIndex,
  onClose,
  onNavigate,
  isPaused,
  setIsPaused,
}: {
  stories: Story[];
  startIndex: number;
  onClose: () => void;
  onNavigate: (href: string) => void;
  isPaused: boolean;
  setIsPaused: (v: boolean) => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const [progress, setProgress] = useState(0);
  const startTimeRef = useRef<number>(Date.now());
  const rafRef = useRef<number | null>(null);

  const story = stories[index];

  const goNext = useCallback(() => {
    if (index < stories.length - 1) {
      setIndex((i) => i + 1);
    } else {
      onClose();
    }
  }, [index, stories.length, onClose]);

  const goPrev = useCallback(() => {
    if (index > 0) setIndex((i) => i - 1);
  }, [index]);

  // Reset progress when story changes
  useEffect(() => {
    setProgress(0);
    startTimeRef.current = Date.now();
  }, [index]);

  // Auto-advance animation
  useEffect(() => {
    if (isPaused) return;
    const tick = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const p = Math.min(elapsed / STORY_DURATION, 1);
      setProgress(p);
      if (p >= 1) {
        goNext();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [index, isPaused, goNext]);

  // Keyboard controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev, onClose]);

  if (!story) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
      onClick={(e) => {
        // Background click closes
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Phone-sized container (mobile-first) but scales to fit screen */}
      <div className="relative w-full h-full sm:max-w-[420px] sm:max-h-[820px] sm:rounded-2xl overflow-hidden bg-slate-900 sm:my-4 sm:border sm:border-slate-800">
        {/* Background image */}
        <img
          src={story.imageUrl}
          alt={story.title}
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />

        {/* Bottom gradient for text readability */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

        {/* Progress bars */}
        <div className="absolute top-0 inset-x-0 z-20 p-2 flex gap-1">
          {stories.map((_, i) => {
            const fill =
              i < index ? 1 : i === index ? progress : 0;
            return (
              <div
                key={i}
                className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden"
              >
                <div
                  className="h-full bg-white transition-[width] duration-100"
                  style={{ width: `${fill * 100}%` }}
                />
              </div>
            );
          })}
        </div>

        {/* Tap zones: left third = prev, right two-thirds = next */}
        <button
          onClick={goPrev}
          disabled={index === 0}
          className="absolute left-0 top-12 bottom-24 w-1/3 z-10 disabled:opacity-0"
          aria-label="Önceki hikaye"
        />
        <button
          onClick={goNext}
          className="absolute right-0 top-12 bottom-24 w-2/3 z-10"
          aria-label="Sonraki hikaye"
        />

        {/* Top bar: user info + close + pause */}
        <div className="absolute top-0 inset-x-0 z-20 mt-4 px-3 flex items-center gap-2">
          <div className="h-8 w-8 rounded-full overflow-hidden border-2 border-white flex-shrink-0">
            <img
              src={story.imageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" />
              {story.title}
            </p>
            <p className="text-white/70 text-[11px]">
              {story.storyType === 'featured-calculator' ? 'Hesaplama' : 'Özel'}
            </p>
          </div>
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-1.5 rounded-full bg-black/30 hover:bg-black/50 text-white"
            aria-label={isPaused ? 'Devam ettir' : 'Duraklat'}
          >
            {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-black/30 hover:bg-black/50 text-white"
            aria-label="Kapat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Bottom content: title + description + link button */}
        <div className="absolute inset-x-0 bottom-0 z-20 p-4 pb-6">
          {story.description && (
            <p className="text-white/90 text-sm mb-3 line-clamp-3 drop-shadow">
              {story.description}
            </p>
          )}
          {story.link && (
            <button
              onClick={() => onNavigate(story.link!)}
              className="w-full py-2.5 px-4 rounded-full bg-white text-slate-900 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-slate-100 transition"
            >
              <ExternalLink className="h-4 w-4" />
              {story.storyType === 'featured-calculator' ? 'Hesaplamayı Aç' : 'Devamını Gör'}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
