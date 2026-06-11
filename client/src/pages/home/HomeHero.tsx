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
      {/* Faint grain texture */}
      <div
        className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Editorial rule lines */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/2 w-px h-full bg-gradient-to-b from-transparent via-amber-100/10 to-transparent" />
        <div className="absolute top-1/3 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-100/8 to-transparent" />
        <div className="absolute top-2/3 left-0 w-full h-px bg-gradient-to-r from-transparent via-amber-100/8 to-transparent" />
      </div>

      {/* Single ambient orb (less is more) */}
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
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* LEFT: Editorial column with oversized type */}
            <div className="lg:col-span-8">
              {/* Issue label - editorial detail */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="flex items-center gap-4 mb-8"
              >
                <div className="h-px w-12 bg-amber-400/60" />
                <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-amber-200/80">
                  Cilt 01 · Sayı 2026 · Finans
                </span>
              </motion.div>

              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="mb-10"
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

              {/* Display headline - asymmetric, oversized serif */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.3 }}
                className="mb-10"
              >
                <h1
                  className="font-display text-[clamp(3rem,9vw,8.5rem)] leading-[0.92] tracking-[-0.04em] text-amber-50"
                  style={{
                    fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 380",
                  }}
                >
                  <span className="block">
                    {title1}
                    <span className="italic font-light text-amber-200/90">.</span>
                  </span>
                  <span
                    className="block pl-[0.18em] text-amber-100/95"
                    style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 80, 'wght' 460" }}
                  >
                    {title2}
                  </span>
                </h1>
              </motion.div>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="font-display text-xl lg:text-2xl text-amber-100/70 max-w-2xl leading-relaxed mb-10"
                style={{ fontVariationSettings: "'opsz' 36, 'SOFT' 60" }}
              >
                {description}
              </motion.p>

              {/* Search */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="max-w-2xl mb-12"
              >
                <AdvancedSearch
                  placeholder="Hangi hesaplamayı yapmak istersiniz?"
                  showVoiceSearch={true}
                />
              </motion.div>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1 }}
                className="flex flex-wrap items-center gap-4"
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
            </div>

            {/* RIGHT: Editorial sidebar with stats and decorative numeral */}
            <motion.aside
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="lg:col-span-4 lg:pt-24"
            >
              <div className="border-t border-amber-200/15 pt-8">
                <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-amber-200/50 mb-6">
                  Rakamlarla
                </div>

                {/* Oversized decorative number */}
                <div
                  className="font-display text-[10rem] lg:text-[12rem] leading-none text-amber-50/95 mb-2"
                  style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'wght' 300" }}
                >
                  52<span className="text-amber-400">.</span>
                </div>
                <div className="font-display text-lg text-amber-100/80 mb-10 -mt-4 italic">
                  profesyonel hesaplama aracı
                </div>

                {/* Stats grid */}
                <div className="space-y-6">
                  {STATS.slice(1).map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.9 + i * 0.15 }}
                      className="flex items-baseline gap-5 pb-6 border-b border-amber-200/10 last:border-0"
                    >
                      <div
                        className="font-display text-5xl text-amber-50 tabular-nums"
                        style={{ fontVariationSettings: "'opsz' 72, 'wght' 400" }}
                      >
                        {stat.value}
                      </div>
                      <div className="flex-1">
                        <div className="font-mono text-[10px] tracking-wider uppercase text-amber-200/60 mb-1">
                          0{i + 2}
                        </div>
                        <div className="text-amber-100/80">{stat.label}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Calculator accent icon */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 1.4 }}
                  className="mt-10 pt-8 border-t border-amber-200/15 flex items-center gap-3 text-amber-200/50"
                >
                  <Calculator className="h-4 w-4" />
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase">
                    2026 sürümü · sürekli güncellenen araçlar
                  </span>
                </motion.div>
              </div>
            </motion.aside>
          </div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 right-8 lg:right-12"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="flex flex-col items-center gap-2 text-amber-200/50"
        >
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase rotate-90 origin-center mb-8">
            Aşağı
          </span>
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </motion.div>
    </section>
  );
}
