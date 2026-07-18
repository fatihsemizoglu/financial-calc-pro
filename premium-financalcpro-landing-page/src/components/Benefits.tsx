import { motion } from 'framer-motion';
import { Clock, TrendingUp, ShieldCheck, HeartHandshake, Sparkles, Smartphone } from 'lucide-react';
import { EASE } from '../lib/motion';

const benefits = [
  {
    icon: Clock,
    title: 'Save 8+ hours a week',
    body: 'Stop rebuilding the same spreadsheet. Pre-built models, instant results.',
  },
  {
    icon: TrendingUp,
    title: 'Make smarter decisions',
    body: 'Stress-test your assumptions. See what the data actually says.',
  },
  {
    icon: ShieldCheck,
    title: 'Sleep better at night',
    body: 'Run the worst-case scenario before you commit. Confidence is a plan.',
  },
  {
    icon: HeartHandshake,
    title: 'Impress your clients',
    body: 'Beautiful branded reports your clients will actually read.',
  },
  {
    icon: Sparkles,
    title: 'Learn as you calculate',
    body: 'Every formula includes a plain-English explanation of the math.',
  },
  {
    icon: Smartphone,
    title: 'Available everywhere',
    body: 'Native iOS, Android, Apple Watch, and a pixel-perfect web app.',
  },
];

export default function Benefits() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="orb right-0 top-1/4 h-[400px] w-[400px] bg-mint-500/10 blur-3xl" />

      <div className="mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-ink-200 backdrop-blur-md">
              Why FinancalcPro
            </span>
            <h2 className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              The math is the easy part.{' '}
              <span className="font-serif italic text-gradient-cool">Clarity is the win.</span>
            </h2>
            <p className="mt-5 text-pretty text-lg text-ink-300">
              Most financial tools were designed by engineers for engineers. FinancalcPro was
              designed by investors, for investors — and it shows in every interaction.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href="#cta" className="btn-primary">
                Start free trial
              </a>
              <a href="#pricing" className="btn-ghost">
                See pricing
              </a>
            </div>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map((b, i) => {
              const Icon = b.icon;
              return (
                <motion.div
                  key={b.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
                  whileHover={{ y: -4 }}
                  className="group rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.04] to-white/[0.01] p-5 backdrop-blur-sm transition-colors hover:border-aurora-500/30"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-aurora-500/20 to-mint-500/20 ring-1 ring-inset ring-aurora-500/20">
                    <Icon className="h-4.5 w-4.5 text-aurora-300" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-white">{b.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-300">{b.body}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
