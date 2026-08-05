import { motion, useReducedMotion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import {
  Calculator,
  DollarSign,
  PieChart,
  BarChart3,
  Wallet,
  Sparkles,
  Coins,
  Receipt,
  CalendarDays,
  FileText,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { AdvancedSearch } from '@/components/Search';
import { HomeStories } from './HomeStories';
import { ConstellationCanvas } from '@/components/ConstellationCanvas';
import type { Calculation } from '@shared/schema';

interface FloatingIcon {
  Icon: LucideIcon;
  top: string;
  left?: string;
  right?: string;
  size: string;
  color: string;
  delay: number;
  duration: number;
}

const floatingIcons: FloatingIcon[] = [
  {
    Icon: Calculator,
    top: '18%',
    left: '10%',
    size: 'h-7 w-7',
    color: 'text-sky-400/30',
    delay: 0.2,
    duration: 7,
  },
  {
    Icon: DollarSign,
    top: '22%',
    right: '14%',
    size: 'h-9 w-9',
    color: 'text-indigo-400/25',
    delay: 0.8,
    duration: 8,
  },
  {
    Icon: TrendingUp,
    top: '55%',
    left: '7%',
    size: 'h-8 w-8',
    color: 'text-sky-400/25',
    delay: 1.4,
    duration: 6.5,
  },
  {
    Icon: PieChart,
    top: '62%',
    right: '9%',
    size: 'h-7 w-7',
    color: 'text-indigo-400/25',
    delay: 0.5,
    duration: 7.5,
  },
  {
    Icon: BarChart3,
    top: '35%',
    left: '85%',
    size: 'h-6 w-6',
    color: 'text-sky-400/20',
    delay: 1.1,
    duration: 6,
  },
  {
    Icon: Wallet,
    top: '70%',
    left: '22%',
    size: 'h-7 w-7',
    color: 'text-indigo-400/20',
    delay: 1.7,
    duration: 7.2,
  },
  {
    Icon: Sparkles,
    top: '12%',
    left: '70%',
    size: 'h-6 w-6',
    color: 'text-sky-400/30',
    delay: 2.0,
    duration: 6.8,
  },
  {
    Icon: Coins,
    top: '48%',
    right: '25%',
    size: 'h-6 w-6',
    color: 'text-indigo-400/20',
    delay: 0.3,
    duration: 7.8,
  },
  {
    Icon: Receipt,
    top: '78%',
    right: '22%',
    size: 'h-6 w-6',
    color: 'text-sky-400/20',
    delay: 1.3,
    duration: 6.3,
  },
];

const layerCards = [
  {
    label: 'Kredi',
    value: '₺',
    transform: 'rotateY(-26deg) rotateX(58deg) rotateZ(-18deg)',
    offset: '-translate-y-[3.6rem]',
    glow: 'from-sky-300/70 via-cyan-300/20 to-transparent',
    border: 'border-sky-300/35',
  },
  {
    label: 'Vergi',
    value: '%',
    transform: 'rotateY(-26deg) rotateX(58deg) rotateZ(-18deg)',
    offset: '-translate-y-[1.8rem]',
    glow: 'from-indigo-300/70 via-violet-300/20 to-transparent',
    border: 'border-indigo-300/35',
  },
  {
    label: 'Endeks',
    value: '∑',
    transform: 'rotateY(-26deg) rotateX(58deg) rotateZ(-18deg)',
    offset: 'translate-y-0',
    glow: 'from-emerald-300/70 via-teal-300/20 to-transparent',
    border: 'border-emerald-300/35',
  },
];

function LayeredFinanceEngine() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="relative mb-4 h-[156px] w-full max-w-[300px] sm:mb-5 sm:h-[190px] sm:max-w-[390px]"
      style={{ perspective: '1100px' }}
      aria-hidden
    >
      <div className="absolute inset-x-10 bottom-2 h-8 rounded-full bg-sky-950/70 blur-2xl" />
      <motion.div
        className="absolute inset-0"
        style={{ transformStyle: 'preserve-3d' }}
        animate={
          reduceMotion
            ? undefined
            : {
                rotateZ: [-0.7, 0.7, -0.7],
                y: [0, -6, 0],
              }
        }
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {layerCards.map((layer, index) => (
          <motion.div
            key={layer.label}
            className={`absolute left-1/2 top-1/2 h-24 w-44 -translate-x-1/2 -translate-y-1/2 sm:h-28 sm:w-56 ${layer.offset}`}
            style={{ transformStyle: 'preserve-3d' }}
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.12 + index * 0.12, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className={`relative h-full w-full rounded-[1.55rem] border ${layer.border} bg-white/[0.075] shadow-[0_22px_70px_rgba(2,132,199,0.28)] backdrop-blur-xl`}
              style={{ transform: layer.transform, transformStyle: 'preserve-3d' }}
            >
              <div
                className={`absolute inset-0 rounded-[1.55rem] bg-gradient-to-br ${layer.glow}`}
              />
              <div className="absolute inset-[1px] rounded-[1.48rem] bg-gradient-to-br from-white/[0.18] via-slate-950/20 to-slate-950/55" />
              <div className="absolute inset-x-5 top-4 flex items-center justify-between text-left">
                <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/75">
                  {layer.label}
                </span>
                <span className="text-2xl font-black text-white/85 drop-shadow-sm sm:text-3xl">
                  {layer.value}
                </span>
              </div>
              <div className="absolute bottom-4 left-5 right-5 space-y-2">
                <div className="h-1.5 rounded-full bg-white/12">
                  <motion.div
                    className="h-full rounded-full bg-white/65"
                    initial={{ width: '38%' }}
                    animate={reduceMotion ? undefined : { width: ['38%', '78%', '52%', '38%'] }}
                    transition={{
                      delay: index * 0.35,
                      duration: 5.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {Array.from({ length: 5 }).map((_, barIndex) => (
                    <motion.span
                      key={barIndex}
                      className="h-5 rounded-md bg-white/10"
                      animate={
                        reduceMotion
                          ? undefined
                          : { opacity: [0.32, 0.82, 0.42], scaleY: [0.72, 1, 0.82] }
                      }
                      transition={{
                        delay: index * 0.2 + barIndex * 0.12,
                        duration: 3.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        <motion.div
          className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-200/30 bg-cyan-300/10 shadow-[0_0_70px_rgba(34,211,238,0.55)] backdrop-blur-md sm:h-24 sm:w-24"
          animate={reduceMotion ? undefined : { scale: [1, 1.08, 1], opacity: [0.74, 1, 0.74] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="absolute inset-3 rounded-full bg-gradient-to-br from-cyan-200/65 via-sky-400/25 to-indigo-500/20 blur-sm" />
          <Calculator className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-white sm:h-9 sm:w-9" />
        </motion.div>
      </motion.div>
    </div>
  );
}

export function HomeHero() {
  const { data: calculations } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations?summary=true&limit=20'],
    staleTime: 5 * 60 * 1000,
  });

  const popularCalcs = (calculations ?? [])
    .slice()
    .sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0))
    .slice(0, 3);

  return (
    <section className="relative flex min-h-[auto] overflow-hidden bg-gradient-to-b from-[#0d2236] via-[#132a3e] to-[#1a3d5c] pb-8 sm:min-h-[calc(100vh-5rem)] sm:pb-10">
      {/* 3D constellation canvas - desktop/tablet only to keep mobile first paint fast */}
      <ConstellationCanvas className="absolute inset-0 z-0 hidden opacity-70 sm:block" />

      {/* Radial blue glow overlay */}
      <div
        aria-hidden
        className="absolute inset-0 z-[2] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(22,164,250,0.22) 0%, transparent 70%)',
        }}
      />

      {/* Floating decorative icons */}
      <div className="absolute inset-0 z-[3] hidden overflow-hidden pointer-events-none sm:block">
        {floatingIcons.map(({ Icon, top, left, right, size, color, delay, duration }, i) => (
          <motion.div
            key={i}
            className={`absolute ${size} ${color}`}
            style={{ top, left, right }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: [0, -14, 0],
              rotate: [0, 3, -3, 0],
            }}
            transition={{
              opacity: { delay: delay * 0.15, duration: 0.6 },
              scale: { delay: delay * 0.15, duration: 0.6 },
              y: { delay: delay * 0.15 + 0.6, duration, repeat: Infinity, ease: 'easeInOut' },
              rotate: {
                delay: delay * 0.15 + 0.6,
                duration: duration * 1.2,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }}
          >
            <Icon className="w-full h-full drop-shadow-sm" strokeWidth={1.5} />
          </motion.div>
        ))}
      </div>

      <div className="relative z-[4] container mx-auto flex w-full flex-col items-center px-3 sm:px-6 lg:px-10">
        {/* Instagram-style stories tray at the very top */}
        <div className="w-full pt-2 pb-1 sm:pt-3 sm:pb-2">
          <HomeStories />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 + 14 }}
          animate={{ opacity: 1, y: 14 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="flex w-full flex-col items-center text-center"
        >
          <LayeredFinanceEngine />

          {/* Slogan — FDM-style heavy heading with gradient accent */}
          <h1 className="font-display mb-4 max-w-[20rem] text-[1.9rem] font-black leading-[1.05] tracking-[-0.04em] text-white sm:mb-5 sm:max-w-2xl sm:text-3xl lg:text-4xl">
            Türkiye'nin{' '}
            <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
              en kapsamlı
            </span>{' '}
            finansal hesaplama platformu
          </h1>

          {/* Search with multi-layer glow */}
          <div className="relative w-full max-w-3xl">
            <div className="absolute -inset-3 -z-10 rounded-[1.5rem] bg-gradient-to-r from-sky-500/20 via-indigo-500/20 to-sky-500/20 blur-xl sm:-inset-6 sm:rounded-[2rem] sm:blur-2xl sm:animate-pulse-glow" />
            <div className="absolute -inset-1 -z-10 rounded-2xl bg-gradient-to-r from-sky-400/15 via-indigo-400/15 to-sky-400/15 blur-lg sm:-inset-2 sm:rounded-3xl sm:blur-xl" />
            <AdvancedSearch
              placeholder="Hangi hesaplamayı yapmak istersiniz?"
              showVoiceSearch={true}
              hidePopularCalculations
            />
          </div>

          {/* 3 popular calculation cards — glass-morphism on dark */}
          {popularCalcs.length > 0 && (
            <div className="mt-3 grid w-full max-w-3xl grid-cols-1 gap-2 sm:grid-cols-3">
              {popularCalcs.map((calc) => (
                <Link
                  key={calc.id}
                  href={`/hesaplama/${calc.slug}`}
                  className="group flex min-h-[58px] items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left backdrop-blur-md transition-all hover:border-sky-400/30 hover:bg-white/10 hover:shadow-lg"
                >
                  <div className="flex-shrink-0 p-2 rounded-lg bg-sky-500/15 text-sky-300 group-hover:bg-sky-500/25 group-hover:scale-110 transition-all">
                    <Calculator className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-white group-hover:text-sky-200 truncate transition-colors">
                      {calc.title}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {calc.category ?? 'Hesaplama'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Section divider */}
          {popularCalcs.length > 0 && (
            <>
              <div className="mt-4 flex w-full max-w-3xl items-center gap-3 sm:mt-5">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                <span className="text-xs font-medium text-slate-400 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                  Hızlı Erişim
                </span>
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
              </div>
            </>
          )}

          {/* Quick access cards - Row 1 */}
          <div className="mt-3 grid w-full max-w-3xl grid-cols-1 gap-2 sm:grid-cols-3">
            <Link
              href="/mali-parametreler"
              className="group flex min-h-[62px] items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left backdrop-blur-md transition-all hover:border-amber-400/30 hover:bg-white/10 hover:shadow-lg"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-amber-500/15 text-amber-300 group-hover:bg-amber-500/25 group-hover:scale-110 transition-all">
                <FileText className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-white group-hover:text-amber-200 truncate transition-colors">
                  Mali Parametreler
                </p>
                <p className="text-xs text-slate-400 truncate">
                  2026 asgari ücret, vergi dilimleri
                </p>
              </div>
            </Link>

            <Link
              href="/vergi-takvimi"
              className="group flex min-h-[62px] items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left backdrop-blur-md transition-all hover:border-orange-400/30 hover:bg-white/10 hover:shadow-lg"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-orange-500/15 text-orange-300 group-hover:bg-orange-500/25 group-hover:scale-110 transition-all">
                <CalendarDays className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-white group-hover:text-orange-200 truncate transition-colors">
                  Vergi Takvimi
                </p>
                <p className="text-xs text-slate-400 truncate">Önemli vergi tarihleri</p>
              </div>
            </Link>

            <Link
              href="/tcmb-kurlar"
              className="group flex min-h-[62px] items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left backdrop-blur-md transition-all hover:border-cyan-400/30 hover:bg-white/10 hover:shadow-lg"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-cyan-500/15 text-cyan-300 group-hover:bg-cyan-500/25 group-hover:scale-110 transition-all">
                <DollarSign className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-white group-hover:text-cyan-200 truncate transition-colors">
                  TCMB Kurlar
                </p>
                <p className="text-xs text-slate-400 truncate">Döviz kurları</p>
              </div>
            </Link>
          </div>

          {/* Quick access cards - Row 2 */}
          <div className="mt-2 grid w-full max-w-3xl grid-cols-1 gap-2 sm:mt-3 sm:grid-cols-3">
            <Link
              href="/yif-endeks"
              className="group flex min-h-[62px] items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left backdrop-blur-md transition-all hover:border-violet-400/30 hover:bg-white/10 hover:shadow-lg"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-violet-500/15 text-violet-300 group-hover:bg-violet-500/25 group-hover:scale-110 transition-all">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-white group-hover:text-violet-200 truncate transition-colors">
                  YİF Endeks
                </p>
                <p className="text-xs text-slate-400 truncate">Yurt içi fiyat endeksleri</p>
              </div>
            </Link>

            <Link
              href="/tufe-endeks"
              className="group flex min-h-[62px] items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left backdrop-blur-md transition-all hover:border-emerald-400/30 hover:bg-white/10 hover:shadow-lg"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-emerald-500/15 text-emerald-300 group-hover:bg-emerald-500/25 group-hover:scale-110 transition-all">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-white group-hover:text-emerald-200 truncate transition-colors">
                  TÜFE Endeks
                </p>
                <p className="text-xs text-slate-400 truncate">Tüketici fiyat endeksi</p>
              </div>
            </Link>

            <Link
              href="/kategori/sgk"
              className="group flex min-h-[62px] items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left backdrop-blur-md transition-all hover:border-rose-400/30 hover:bg-white/10 hover:shadow-lg"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-rose-500/15 text-rose-300 group-hover:bg-rose-500/25 group-hover:scale-110 transition-all">
                <Users className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-white group-hover:text-rose-200 truncate transition-colors">
                  İşçi & İşveren Rehberi
                </p>
                <p className="text-xs text-slate-400 truncate">
                  SGK, ücret ve maliyet hesaplamaları
                </p>
              </div>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
