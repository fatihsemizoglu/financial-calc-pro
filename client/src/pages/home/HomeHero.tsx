import { motion, useScroll, useTransform } from 'framer-motion';
import { HeroBackground } from '@/components/Hero/HeroBackground';
import { AdvancedSearch } from '@/components/Search';
import {
  ArrowUpRight,
  Calculator,
  TrendingUp,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { Link } from 'wouter';
import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';

const MARQUEE_ITEMS = [
  'Kredi Hesaplama',
  'KDV Tevkifat',
  'Maaş Bordrosu',
  'Tazminat',
  'Kar/Zarar',
  'Enflasyon',
  'Döviz',
  'Konut Kredisi',
  'Tapu Harcı',
  'Vade Farkı',
  'Asgari Ödeme',
  'Refinansman',
];

const STATS = [
  { value: '52+', label: 'Hesaplama Aracı' },
  { value: '10K', label: 'Günlük Hesaplama' },
  { value: '6', label: 'Kategori' },
];

function EditorialBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: 'var(--gradient-hero)' }}>
      <div
        className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/2 w-px h-full bg-gradient-to-b from-transparent via-amber-100/10 to-transparent" />
        <div className="absolute top-1/3 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-100/8 to-transparent" />
        <div className="absolute top-2/3 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-100/8 to-transparent" />
      </div>

      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.25, 0.4, 0.25],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-32 -right-32 w-[700px] h-[700px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, hsla(38, 80%, 52%, 0.18) 0%, transparent 65%)',
        }}
      />
      <motion.div
        animate={{
          scale: [1.1, 1, 1.1],
          opacity: [0.2, 0.35, 0.2],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -bottom-40 -left-40 w-[800px] h-[800px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, hsla(355, 65%, 32%, 0.22) 0%, transparent 60%)',
        }}
      />
    </div>
  );
}

function Marquee() {
  return (
    <div className="relative w-full overflow-hidden border-y border-amber-100/10 bg-black/20 backdrop-blur-sm py-3">
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        className="flex gap-12 whitespace-nowrap"
      >
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
          <span
            key={i}
            className="font-display text-sm tracking-wider text-amber-100/60 uppercase"
            style={{ fontVariationSettings: "'opsz' 36, 'SOFT' 0" }}
          >
            {item}
            <span className="mx-6 text-amber-400/40">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function HomeHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0.4]);

  const { data: settings } = useQuery<any>({
    queryKey: ['/api/settings'],
    staleTime: 5 * 60 * 1000,
  });

  const badgeText = settings?.heroBadgeText || "Türkiye'nin Finansal Hesaplama Platformu";
  const title1 = settings?.heroTitle1 || 'Finansal';
  const title2 = settings?.heroTitle2 || 'Hesaplamalar';
  const description =
    settings?.heroDescription ||
    'Profesyonel finansal hesaplama araçları ile doğru ve hızlı sonuçlar alın. Krediden KDV\'ye, maaştan tazminata — her şey tek bir yerde.';

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex flex-col justify-center overflow-hidden text-amber-50"
    >
      <EditorialBackground />

      <HeroBackground />

      <Marquee />

      <motion.div
        style={{ y, opacity }}
        className="relative container mx-auto px-6 lg:px-10 py-20 lg:py-28"
      >
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="flex items-center justify-center gap-4 mb-10"
          >
            <div className="h-px w-12 bg-amber-400/60" />
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-amber-200/80">
              Cilt 01 · Sayı 2026 · Finans
            </span>
            <div className="h-px w-12 bg-amber-400/60" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mb-12"
          >
            <div className="inline-flex items-center gap-2.5 px-4 py-2 border border-amber-200/20 rounded-full bg-amber-50/[0.03] backdrop-blur-sm">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              </motion.div>
              <span className="font-mono text-[11px] tracking-wider uppercase text-amber-100/90">
                {badgeText}
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="mb-10"
          >
            <h1
              className="font-display text-amber-50"
              style={{
                fontSize: 'clamp(3rem, 9vw, 8.5rem)',
                lineHeight: 0.92,
                letterSpacing: '-0.04em',
                fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 380",
              }}
            >
              <span className="block">
                {title1}
                <span className="italic font-light text-amber-200/90">.</span>
              </span>
              <span
                className="block text-amber-100/95"
                style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 80, 'wght' 460" }}
              >
                {title2}
              </span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="font-display text-lg lg:text-xl text-amber-100/70 max-w-2xl mx-auto leading-relaxed mb-12"
            style={{ fontVariationSettings: "'opsz' 36, 'SOFT' 60" }}
          >
            {description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="max-w-2xl mx-auto mb-10"
          >
            <AdvancedSearch
              placeholder="Hangi hesaplamayı yapmak istersiniz?"
              showVoiceSearch={true}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link href="/hesaplamalar">
              <motion.button
                whileHover={{ y: -3 }}
                whileTap={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className="group relative inline-flex items-center gap-3 pl-7 pr-3 py-3 bg-amber-50 text-slate-950 rounded-full font-semibold text-base hover:bg-amber-100 transition-colors"
              >
                <span>Hesaplamalara Başla</span>
                <span className="flex items-center justify-center w-9 h-9 rounded-full bg-slate-950 text-amber-50 group-hover:rotate-45 transition-transform duration-500">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </motion.button>
            </Link>

            <Link href="/blog">
              <motion.button
                whileHover={{ y: -3 }}
                whileTap={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                className="group inline-flex items-center gap-3 px-7 py-3 border border-amber-200/30 text-amber-50 rounded-full font-medium text-base hover:border-amber-200/60 hover:bg-amber-50/[0.04] transition-all"
              >
                <TrendingUp className="h-4 w-4" />
                <span>Finansal Rehberler</span>
              </motion.button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.1 }}
            className="mt-20 pt-8 border-t border-amber-200/15"
          >
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-amber-200/50 mb-6">
              Rakamlarla
            </div>
            <div className="grid grid-cols-3 gap-6 sm:gap-12">
              {STATS.map((stat, i) => (
                <div key={stat.label} className="text-center">
                  <div
                    className="font-display text-4xl sm:text-5xl lg:text-6xl text-amber-50 tabular-nums"
                    style={{ fontVariationSettings: "'opsz' 96, 'wght' 400" }}
                  >
                    {stat.value}
                  </div>
                  <div className="font-mono text-[10px] tracking-wider uppercase text-amber-200/60 mt-2">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="flex flex-col items-center gap-2 text-amber-200/50"
        >
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase">
            Aşağı
          </span>
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </motion.div>
    </section>
  );
}
