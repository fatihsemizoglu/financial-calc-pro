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
  type LucideIcon,
} from 'lucide-react';
import { AdvancedSearch } from '@/components/Search';
import { HomeStories } from './HomeStories';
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
    color: 'text-violet-400/40',
    delay: 0.2,
    duration: 7,
  },
  {
    Icon: DollarSign,
    top: '22%',
    right: '14%',
    size: 'h-9 w-9',
    color: 'text-fuchsia-400/35',
    delay: 0.8,
    duration: 8,
  },
  {
    Icon: TrendingUp,
    top: '55%',
    left: '7%',
    size: 'h-8 w-8',
    color: 'text-indigo-400/35',
    delay: 1.4,
    duration: 6.5,
  },
  {
    Icon: PieChart,
    top: '62%',
    right: '9%',
    size: 'h-7 w-7',
    color: 'text-violet-400/35',
    delay: 0.5,
    duration: 7.5,
  },
  {
    Icon: BarChart3,
    top: '35%',
    left: '85%',
    size: 'h-6 w-6',
    color: 'text-fuchsia-400/30',
    delay: 1.1,
    duration: 6,
  },
  {
    Icon: Wallet,
    top: '70%',
    left: '22%',
    size: 'h-7 w-7',
    color: 'text-indigo-400/30',
    delay: 1.7,
    duration: 7.2,
  },
  {
    Icon: Sparkles,
    top: '12%',
    left: '70%',
    size: 'h-6 w-6',
    color: 'text-violet-400/40',
    delay: 2.0,
    duration: 6.8,
  },
  {
    Icon: Coins,
    top: '48%',
    right: '25%',
    size: 'h-6 w-6',
    color: 'text-fuchsia-400/30',
    delay: 0.3,
    duration: 7.8,
  },
  {
    Icon: Receipt,
    top: '78%',
    right: '22%',
    size: 'h-6 w-6',
    color: 'text-indigo-400/30',
    delay: 1.3,
    duration: 6.3,
  },
];

export function HomeHero() {
  const { data: calculations } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations'],
    staleTime: 5 * 60 * 1000,
  });

  const popularCalcs = (calculations ?? [])
    .slice()
    .sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0))
    .slice(0, 3);

  return (
    <section className="relative min-h-[calc(100vh-5rem)] flex overflow-hidden bg-gradient-to-b from-slate-50 via-white to-violet-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-20 w-[600px] h-[600px] rounded-full bg-violet-300/30 blur-3xl animate-float-3d-slow" />
        <div
          className="absolute -top-20 -right-32 w-[500px] h-[500px] rounded-full bg-fuchsia-300/25 blur-3xl animate-float-3d"
          style={{ animationDelay: '2s' }}
        />
        <div
          className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full bg-indigo-300/25 blur-3xl animate-float-3d-slow"
          style={{ animationDelay: '4s' }}
        />
        <div
          className="absolute top-1/3 right-1/4 w-[300px] h-[300px] rounded-full bg-purple-300/20 blur-3xl animate-float-3d-fast"
          style={{ animationDelay: '1s' }}
        />
      </div>

      {/* Dot grid pattern with radial mask */}
      <div
        className="absolute inset-0 -z-10 opacity-50"
        style={{
          backgroundImage: 'radial-gradient(circle, #a78bfa 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse 70% 55% at 50% 50%, black 25%, transparent 75%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 70% 55% at 50% 50%, black 25%, transparent 75%)',
        }}
      />

      {/* Floating decorative icons */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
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

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-10 w-full flex flex-col items-center">
        {/* Instagram-style stories tray at the very top */}
        <div className="w-full pt-3 pb-2">
          <HomeStories />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 + 14 }}
          animate={{ opacity: 1, y: 14 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center w-full"
        >
          {/* Slogan */}
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-slate-800 dark:text-slate-100 max-w-2xl mb-5 leading-tight">
            Türkiye'nin{' '}
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-indigo-500 bg-clip-text text-transparent">
              en kapsamlı
            </span>{' '}
            finansal hesaplama platformu
          </h1>

          {/* Search with multi-layer glow */}
          <div className="w-full max-w-3xl relative">
            <div className="absolute -inset-6 -z-10 bg-gradient-to-r from-violet-500/25 via-fuchsia-500/25 to-indigo-500/25 rounded-[2rem] blur-2xl animate-pulse-glow" />
            <div className="absolute -inset-2 -z-10 bg-gradient-to-r from-violet-400/20 via-fuchsia-400/20 to-indigo-400/20 rounded-3xl blur-xl" />
            <AdvancedSearch
              placeholder="Hangi hesaplamayı yapmak istersiniz?"
              showVoiceSearch={true}
              hidePopularCalculations
            />
          </div>

          {/* 3 popular calculation cards - directly under search */}
          {popularCalcs.length > 0 && (
            <div className="w-full max-w-3xl mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {popularCalcs.map((calc) => (
                <Link
                  key={calc.id}
                  href={`/hesaplama/${calc.slug}`}
                  className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-white/70 backdrop-blur-sm hover:bg-violet-50 hover:border-violet-200 hover:shadow-md transition-all text-left dark:border-slate-700 dark:bg-slate-800/70 dark:hover:bg-violet-950/30 dark:hover:border-violet-800"
                >
                  <div className="flex-shrink-0 p-2 rounded-lg bg-violet-100 text-violet-600 group-hover:bg-violet-200 group-hover:scale-110 transition-all dark:bg-violet-900/40 dark:text-violet-300 dark:group-hover:bg-violet-900/60">
                    <Calculator className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-slate-700 group-hover:text-violet-700 truncate transition-colors dark:text-slate-200 dark:group-hover:text-violet-300">
                      {calc.title}
                    </p>
                    <p className="text-xs text-slate-400 truncate dark:text-slate-500">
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
              <div className="w-full max-w-3xl flex items-center gap-3 mt-5">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent dark:via-slate-600" />
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700">
                  Hızlı Erişim
                </span>
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent dark:via-slate-600" />
              </div>
            </>
          )}

          {/* Quick access cards - Row 1 */}
          <div className="w-full max-w-3xl mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            <Link
              href="/mali-parametreler"
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-amber-200 bg-amber-50/70 backdrop-blur-sm hover:bg-amber-100 hover:border-amber-300 hover:shadow-md transition-all text-left dark:border-amber-900/50 dark:bg-amber-950/30 dark:hover:bg-amber-900/40"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-amber-100 text-amber-600 group-hover:bg-amber-200 group-hover:scale-110 transition-all dark:bg-amber-900/40 dark:text-amber-300 dark:group-hover:bg-amber-900/60">
                <FileText className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-700 group-hover:text-amber-700 truncate transition-colors dark:text-slate-200 dark:group-hover:text-amber-300">
                  Mali Parametreler
                </p>
                <p className="text-xs text-slate-400 truncate dark:text-slate-500">
                  2026 asgari ücret, vergi dilimleri
                </p>
              </div>
            </Link>

            <Link
              href="/vergi-takvimi"
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-orange-200 bg-orange-50/70 backdrop-blur-sm hover:bg-orange-100 hover:border-orange-300 hover:shadow-md transition-all text-left dark:border-orange-900/50 dark:bg-orange-950/30 dark:hover:bg-orange-900/40"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-orange-100 text-orange-600 group-hover:bg-orange-200 group-hover:scale-110 transition-all dark:bg-orange-900/40 dark:text-orange-300 dark:group-hover:bg-orange-900/60">
                <CalendarDays className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-700 group-hover:text-orange-700 truncate transition-colors dark:text-slate-200 dark:group-hover:text-orange-300">
                  Vergi Takvimi
                </p>
                <p className="text-xs text-slate-400 truncate dark:text-slate-500">
                  Önemli vergi tarihleri
                </p>
              </div>
            </Link>

            <Link
              href="/tcmb-kurlar"
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-cyan-200 bg-cyan-50/70 backdrop-blur-sm hover:bg-cyan-100 hover:border-cyan-300 hover:shadow-md transition-all text-left dark:border-cyan-900/50 dark:bg-cyan-950/30 dark:hover:bg-cyan-900/40"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-cyan-100 text-cyan-600 group-hover:bg-cyan-200 group-hover:scale-110 transition-all dark:bg-cyan-900/40 dark:text-cyan-300 dark:group-hover:bg-cyan-900/60">
                <DollarSign className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-700 group-hover:text-cyan-700 truncate transition-colors dark:text-slate-200 dark:group-hover:text-cyan-300">
                  TCMB Kurlar
                </p>
                <p className="text-xs text-slate-400 truncate dark:text-slate-500">Döviz kurları</p>
              </div>
            </Link>
          </div>

          {/* Quick access cards - Row 2 */}
          <div className="w-full max-w-3xl mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            <Link
              href="/yif-endeks"
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-violet-200 bg-violet-50/70 backdrop-blur-sm hover:bg-violet-100 hover:border-violet-300 hover:shadow-md transition-all text-left dark:border-violet-900/50 dark:bg-violet-950/30 dark:hover:bg-violet-900/40"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-violet-100 text-violet-600 group-hover:bg-violet-200 group-hover:scale-110 transition-all dark:bg-violet-900/40 dark:text-violet-300 dark:group-hover:bg-violet-900/60">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-700 group-hover:text-violet-700 truncate transition-colors dark:text-slate-200 dark:group-hover:text-violet-300">
                  YİF Endeks
                </p>
                <p className="text-xs text-slate-400 truncate dark:text-slate-500">
                  Yurt içi fiyat endeksleri
                </p>
              </div>
            </Link>

            <Link
              href="/tufe-endeks"
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 backdrop-blur-sm hover:bg-emerald-100 hover:border-emerald-300 hover:shadow-md transition-all text-left dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-emerald-100 text-emerald-600 group-hover:bg-emerald-200 group-hover:scale-110 transition-all dark:bg-emerald-900/40 dark:text-emerald-300 dark:group-hover:bg-emerald-900/60">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-700 group-hover:text-emerald-700 truncate transition-colors dark:text-slate-200 dark:group-hover:text-emerald-300">
                  TÜFE Endeks
                </p>
                <p className="text-xs text-slate-400 truncate dark:text-slate-500">
                  Tüketici fiyat endeksi
                </p>
              </div>
            </Link>

            <Link
              href="/resmi-gazete"
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 backdrop-blur-sm hover:bg-slate-100 hover:border-slate-300 hover:shadow-md transition-all text-left dark:border-slate-700 dark:bg-slate-800/70 dark:hover:bg-slate-700"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-slate-200 text-slate-600 group-hover:bg-slate-300 group-hover:scale-110 transition-all dark:bg-slate-700 dark:text-slate-300 dark:group-hover:bg-slate-600">
                <Receipt className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-700 group-hover:text-slate-900 truncate transition-colors dark:text-slate-200 dark:group-hover:text-slate-100">
                  Resmi Gazete
                </p>
                <p className="text-xs text-slate-400 truncate dark:text-slate-500">
                  Günlük kararlar
                </p>
              </div>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
