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
    <section className="relative min-h-[calc(100vh-5rem)] flex">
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

      {/* Decorative blurred blobs */}
      <div className="absolute inset-0 z-[2] overflow-hidden pointer-events-none">
        <div
          aria-hidden
          className="absolute -top-20 -left-12 h-44 w-44 rounded-full bg-amber-400/20 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-20 -right-12 h-44 w-44 rounded-full bg-teal-400/25 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute top-1/3 right-1/4 w-[300px] h-[300px] rounded-full bg-purple-300/20 blur-3xl"
        />
      </div>

      {/* Floating decorative icons */}
      <div className="absolute inset-0 z-[3] overflow-hidden pointer-events-none">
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

      <div className="relative z-[4] container mx-auto px-4 sm:px-6 lg:px-10 w-full flex flex-col items-center">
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
          {/* Slogan — FDM-style heavy heading with gradient accent */}
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-black tracking-[-0.03em] text-white max-w-2xl mb-5 leading-[1.1]">
            Türkiye'nin{' '}
            <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
              en kapsamlı
            </span>{' '}
            finansal hesaplama platformu
          </h1>

          {/* Search with multi-layer glow */}
          <div className="w-full max-w-3xl relative">
            <div className="absolute -inset-6 -z-10 bg-gradient-to-r from-sky-500/20 via-indigo-500/20 to-sky-500/20 rounded-[2rem] blur-2xl animate-pulse-glow" />
            <div className="absolute -inset-2 -z-10 bg-gradient-to-r from-sky-400/15 via-indigo-400/15 to-sky-400/15 rounded-3xl blur-xl" />
            <AdvancedSearch
              placeholder="Hangi hesaplamayı yapmak istersiniz?"
              showVoiceSearch={true}
              hidePopularCalculations
            />
          </div>

          {/* 3 popular calculation cards — glass-morphism on dark */}
          {popularCalcs.length > 0 && (
            <div className="w-full max-w-3xl mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {popularCalcs.map((calc) => (
                <Link
                  key={calc.id}
                  href={`/hesaplama/${calc.slug}`}
                  className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-sky-400/30 hover:shadow-lg transition-all text-left"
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
              <div className="w-full max-w-3xl flex items-center gap-3 mt-5">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                <span className="text-xs font-medium text-slate-400 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                  Hızlı Erişim
                </span>
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
              </div>
            </>
          )}

          {/* Quick access cards - Row 1 */}
          <div className="w-full max-w-3xl mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            <Link
              href="/mali-parametreler"
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-amber-400/30 hover:shadow-lg transition-all text-left"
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
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-orange-400/30 hover:shadow-lg transition-all text-left"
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
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-cyan-400/30 hover:shadow-lg transition-all text-left"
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
          <div className="w-full max-w-3xl mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            <Link
              href="/yif-endeks"
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-violet-400/30 hover:shadow-lg transition-all text-left"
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
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-emerald-400/30 hover:shadow-lg transition-all text-left"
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
              href="/resmi-gazete"
              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/10 hover:border-slate-300/40 hover:shadow-lg transition-all text-left"
            >
              <div className="flex-shrink-0 p-2 rounded-lg bg-slate-500/15 text-slate-300 group-hover:bg-slate-500/25 group-hover:scale-110 transition-all">
                <Receipt className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-white group-hover:text-slate-200 truncate transition-colors">
                  Resmi Gazete
                </p>
                <p className="text-xs text-slate-400 truncate">Günlük kararlar</p>
              </div>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
