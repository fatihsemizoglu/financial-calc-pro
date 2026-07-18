import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  Home,
  Bitcoin,
  GraduationCap,
  PiggyBank,
  Receipt,
  Briefcase,
  Coins,
} from 'lucide-react';
import { EASE } from '../lib/motion';

const showcase = [
  {
    id: 'roi',
    icon: TrendingUp,
    label: 'Investment ROI',
    title: 'Project your returns with surgical precision.',
    body: 'Stack any combination of lump-sum, DCA, dividend reinvestment, and inflation-adjusted modeling in one canvas.',
    color: 'from-aurora-500 to-aurora-700',
    metric: '11.2x',
    metricLabel: '10-year return on $25k @ 8.5%',
  },
  {
    id: 'mortgage',
    icon: Home,
    label: 'Mortgage',
    title: 'Know your true monthly cost before you sign.',
    body: 'Property tax, PMI, HOA, insurance, and amortization schedules — all visualized, all exportable.',
    color: 'from-mint-500 to-aurora-500',
    metric: '$2,148',
    metricLabel: 'Avg monthly principal + interest',
  },
  {
    id: 'crypto',
    icon: Bitcoin,
    label: 'Crypto DCA',
    title: 'Time the volatility. Stack the sats.',
    body: 'Build a recurring buy strategy across BTC, ETH, and altcoins. Stress-test against historical drawdowns.',
    color: 'from-amber-glow to-aurora-500',
    metric: '$84,200',
    metricLabel: 'Projected after 5 years of DCA',
  },
  {
    id: 'retirement',
    icon: PiggyBank,
    label: 'Retirement',
    title: 'Design the retirement you actually want.',
    body: 'Withdrawal strategies, RMDs, Roth conversions, longevity modeling — built for FIRE and traditional paths.',
    color: 'from-aurora-400 to-mint-400',
    metric: '$2.4M',
    metricLabel: 'Median projected nest egg',
  },
  {
    id: 'education',
    icon: GraduationCap,
    label: 'Education',
    title: '529 plans that actually pay off.',
    body: 'Model in-state vs out-of-state, financial aid impact, and tax-advantaged contribution strategies.',
    color: 'from-mint-500 to-emerald-400',
    metric: '$184k',
    metricLabel: 'Projected 18-year college fund',
  },
  {
    id: 'tax',
    icon: Receipt,
    label: 'Tax Planning',
    title: 'See your actual take-home — not just your salary.',
    body: 'Federal, state, FICA, capital gains, and deductions. Updated for 2026 brackets.',
    color: 'from-aurora-500 to-mint-500',
    metric: '$11,480',
    metricLabel: 'Annual tax savings, optimized',
  },
  {
    id: 'business',
    icon: Briefcase,
    label: 'Business',
    title: 'Runway, burn, and break-even — in real time.',
    body: 'SaaS metrics, cap tables, hiring plans. Built for founders who hate surprises.',
    color: 'from-aurora-700 to-aurora-400',
    metric: '18mo',
    metricLabel: 'Median runway post-raise',
  },
  {
    id: 'inflation',
    icon: Coins,
    label: 'Inflation',
    title: 'The hidden tax, finally made visible.',
    body: 'Real return calculations, purchasing power projections, and historical inflation overlays.',
    color: 'from-amber-glow to-mint-500',
    metric: '−38%',
    metricLabel: 'Avg purchasing power lost / 20yrs',
  },
];

export default function Showcase() {
  const [active, setActive] = useState(0);
  const current = showcase[active];
  const Icon = current.icon;

  return (
    <section id="showcase" className="relative overflow-hidden py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-ink-200 backdrop-blur-md">
            <TrendingUp className="h-3 w-3 text-mint-400" />
            40+ calculators
          </span>
          <h2 className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            A complete{' '}
            <span className="font-serif italic text-gradient-cool">financial toolkit</span>.
          </h2>
          <p className="mt-5 text-pretty text-lg text-ink-300">
            From your first paycheck to your last will — every formula, every scenario, in one
            beautifully designed workspace.
          </p>
        </motion.div>

        {/* Interactive showcase */}
        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {showcase.map((s, i) => {
              const TabIcon = s.icon;
              const isActive = active === i;
              return (
                <button
                  key={s.id}
                  onClick={() => setActive(i)}
                  className={`group relative flex items-center gap-3 overflow-hidden rounded-xl border px-3.5 py-3 text-left transition-all ${
                    isActive
                      ? 'border-aurora-500/40 bg-gradient-to-r from-aurora-500/10 to-transparent'
                      : 'border-white/[0.06] bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="showcase-active"
                      className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-aurora-500/10 via-aurora-500/[0.04] to-transparent"
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  )}
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${s.color} ${
                      isActive ? 'shadow-lg shadow-aurora-500/30' : 'opacity-80'
                    }`}
                  >
                    <TabIcon className="h-4 w-4 text-white" strokeWidth={2.2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-medium ${isActive ? 'text-white' : 'text-ink-200'}`}
                    >
                      {s.label}
                    </div>
                    <div className="truncate text-xs text-ink-400">{s.metricLabel}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Display panel */}
          <div className="relative">
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-br from-aurora-500/20 to-mint-500/20 opacity-60 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-950/60 p-6 backdrop-blur-xl sm:p-8">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-ink-400">
                    <Icon className="h-3.5 w-3.5" />
                    {current.label}
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.h3
                      key={current.title}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl"
                    >
                      {current.title}
                    </motion.h3>
                  </AnimatePresence>
                </div>
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${current.color} shadow-lg shadow-aurora-500/20`}
                >
                  <Icon className="h-5 w-5 text-white" strokeWidth={2.2} />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.p
                  key={current.body}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE, delay: 0.05 }}
                  className="mt-4 max-w-md text-ink-300"
                >
                  {current.body}
                </motion.p>
              </AnimatePresence>

              {/* Metric highlight */}
              <div className="mt-8 grid gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <div className="text-xs uppercase tracking-wider text-ink-400">Sample result</div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.metric}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="mt-1 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
                    >
                      {current.metric}
                    </motion.div>
                  </AnimatePresence>
                  <div className="mt-1 text-sm text-ink-400">{current.metricLabel}</div>
                </div>
                <button className="btn-primary self-end justify-self-start sm:self-auto sm:justify-self-end">
                  Try it
                </button>
              </div>

              {/* Mini chart preview */}
              <div className="mt-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
                <div className="flex items-center justify-between text-xs text-ink-400">
                  <span>12-month projection</span>
                  <span className="inline-flex items-center gap-1 text-mint-400">
                    <TrendingUp className="h-3 w-3" /> +18.4%
                  </span>
                </div>
                <MiniChart key={current.id} color={current.color} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MiniChart({ color }: { color: string }) {
  const points = [10, 18, 14, 22, 28, 24, 32, 38, 35, 44, 50, 58, 64, 72];
  const max = Math.max(...points);
  const w = 100;
  const h = 30;
  const line = points
    .map((p, i) => `${(i / (points.length - 1)) * w},${h - (p / max) * h}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-20 w-full">
      <defs>
        <linearGradient id={`miniGrad-${color.replace(/\s/g, '')}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#4adea7" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#4adea7" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.polyline
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        points={line}
        fill="none"
        stroke="#4adea7"
        strokeWidth="0.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <motion.polygon
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.6, duration: 0.6 }}
        points={`0,${h} ${line} ${w},${h}`}
        fill="url(#miniGrad-aurora500tomint500)"
      />
    </svg>
  );
}
