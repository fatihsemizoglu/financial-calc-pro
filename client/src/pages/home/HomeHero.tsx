import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import {
  TrendingUp,
  Calculator,
  DollarSign,
  PieChart,
  BarChart3,
  Wallet,
  Sparkles,
  Coins,
  Receipt,
  type LucideIcon,
} from 'lucide-react';
import { AdvancedSearch } from '@/components/Search';
import { ScannerTrio } from '@/components/Scanner/ScannerTrio';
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

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-10 w-full grid grid-rows-[1fr_auto_1fr] items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 + 14 }}
          animate={{ opacity: 1, y: 14 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="row-start-2 flex flex-col items-center text-center w-full"
        >
          {/* Slogan */}
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-slate-800 dark:text-slate-100 max-w-2xl mb-5 leading-tight">
            Türkiye'nin{' '}
            <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-indigo-500 bg-clip-text text-transparent">
              en kapsamlı
            </span>{' '}
            finansal hesaplama platformu
          </h1>

          {/* Elegant pill label with pulsing dot */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 rounded-full bg-white/70 backdrop-blur-md border border-violet-200/60 shadow-sm hover:shadow-md hover:border-violet-300/80 transition-all dark:bg-slate-800/70 dark:border-violet-800/50 dark:hover:border-violet-700/80">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500" />
            </span>
            <TrendingUp className="h-3.5 w-3.5 text-violet-500" />
            <span className="text-xs sm:text-sm font-semibold text-violet-700 tracking-wide uppercase">
              Popüler Aramalar
            </span>
          </div>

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

          {/* OCR Scanner trio — Bordro / Fatura / Banka Ekstresi */}
          <div className="w-full max-w-3xl mt-4">
            <ScannerTrio />
          </div>

          {/* 3 popular calculation cards */}
          {popularCalcs.length > 0 && (
            <div className="w-full max-w-3xl mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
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
        </motion.div>
      </div>
    </section>
  );
}
