import { motion } from 'framer-motion';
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
import { SplineScene } from '@/components/ui/spline';
import { Spotlight } from '@/components/ui/spotlight';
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

export function HomeHero() {
  const { data: calcResponse } = useQuery<Calculation[] | { data: Calculation[] }>({
    queryKey: ['/api/calculations?summary=true&limit=20'],
    staleTime: 5 * 60 * 1000,
  });

  // Express returns a paginated { data: [...] } envelope while the Vercel
  // serverless returns a plain array — normalize so array consumers work on
  // both backends (see also db.calculations.getAll).
  const calculations = Array.isArray(calcResponse) ? calcResponse : calcResponse?.data;

  const popularCalcs = (calculations ?? [])
    .slice()
    .sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0))
    .slice(0, 3);

  return (
    <section className="relative flex min-h-[auto] overflow-hidden bg-black/[0.96] pb-8 sm:min-h-[calc(100vh-5rem)] sm:pb-10">
      {/* 3D Spline scene background - desktop/tablet only to keep mobile first paint fast */}
      <SplineScene
        scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
        className="absolute inset-0 z-0 hidden opacity-80 sm:block [&>canvas]:!w-full [&>canvas]:!h-full"
      />

      <Spotlight className="-top-40 left-0 text-sky-300 md:left-60 md:-top-20" fill="white" />

      {/* Soft dark overlay to keep content readable over the 3D scene */}
      <div
        aria-hidden
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.55) 45%, rgba(3,7,18,0.9) 100%)',
        }}
      />

      {/* Radial blue glow overlay */}
      <div
        aria-hidden
        className="absolute inset-0 z-[2] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(22,164,250,0.18) 0%, transparent 70%)',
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
