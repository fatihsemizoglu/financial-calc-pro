import { motion } from 'framer-motion';
import {
  Calculator,
  LineChart,
  Shield,
  Sparkles,
  Wallet,
  Zap,
  Layers,
  Lock,
  Globe,
} from 'lucide-react';
import { fadeUp, stagger, EASE } from '../lib/motion';

const features = [
  {
    icon: Calculator,
    title: '40+ Calculators',
    body: "From mortgage amortization to crypto DCA, every financial formula you'll ever need — pre-built, accurate, and instant.",
    accent: 'from-aurora-500 to-aurora-700',
  },
  {
    icon: LineChart,
    title: 'Live Visualizations',
    body: "See your money's trajectory with interactive charts, scenario trees, and Monte Carlo simulations rendered in real time.",
    accent: 'from-mint-500 to-aurora-500',
  },
  {
    icon: Sparkles,
    title: 'AI Forecasting',
    body: 'Plug in your assumptions, get a probability-weighted projection of your portfolio 30 years from now.',
    accent: 'from-amber-glow to-aurora-500',
  },
  {
    icon: Shield,
    title: 'Bank-grade Security',
    body: '256-bit encryption, SOC 2 Type II, and zero-knowledge architecture. Your numbers stay yours.',
    accent: 'from-mint-500 to-emerald-400',
  },
  {
    icon: Layers,
    title: 'Scenario Stacking',
    body: 'Run side-by-side scenarios, save them as templates, and share with one link. Compare strategies in seconds.',
    accent: 'from-aurora-400 to-mint-400',
  },
  {
    icon: Wallet,
    title: 'Multi-currency',
    body: 'Native support for 38 currencies, live FX rates, and tax-aware calculations for 12 jurisdictions.',
    accent: 'from-aurora-500 to-amber-glow',
  },
  {
    icon: Zap,
    title: 'Instant Export',
    body: 'PDF reports, CSV data, or shareable links. Hand polished reports to clients in one click.',
    accent: 'from-mint-500 to-aurora-400',
  },
  {
    icon: Lock,
    title: 'Privacy First',
    body: 'No ads, no data selling, no third-party trackers. Your financial life is none of our business.',
    accent: 'from-aurora-700 to-aurora-400',
  },
  {
    icon: Globe,
    title: 'Sync Everywhere',
    body: 'Web, iOS, Android, and a beautiful Apple Watch app. Your workspace, always within reach.',
    accent: 'from-emerald-400 to-aurora-500',
  },
];

export default function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="orb left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 bg-aurora-600/15 blur-3xl" />

      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="mx-auto max-w-2xl text-center"
        >
          <motion.span
            variants={fadeUp}
            custom={0}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-ink-200 backdrop-blur-md"
          >
            <Sparkles className="h-3 w-3 text-aurora-400" />
            Everything you need
          </motion.span>
          <motion.h2
            variants={fadeUp}
            custom={1}
            className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl"
          >
            Built for the way{' '}
            <span className="font-serif italic text-gradient-cool">modern money</span> moves.
          </motion.h2>
          <motion.p variants={fadeUp} custom={2} className="mt-5 text-pretty text-lg text-ink-300">
            Nine core capabilities. One frictionless workspace. Zero spreadsheets.
          </motion.p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                variants={fadeUp}
                custom={i}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.04] to-white/[0.01] p-6 backdrop-blur-sm"
              >
                <div
                  className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br ${f.accent} opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-30`}
                />

                <div
                  className={`relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.accent} shadow-lg shadow-aurora-500/20`}
                >
                  <Icon className="h-5 w-5 text-white" strokeWidth={2.2} />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-300">{f.body}</p>

                <div className="mt-6 flex items-center gap-1.5 text-xs font-medium text-aurora-300 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  Explore
                  <span aria-hidden>→</span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
