import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles, ArrowRight } from 'lucide-react';
import { EASE, fadeUp, stagger } from '../lib/motion';

const plans = [
  {
    name: 'Starter',
    tagline: 'For curious individuals',
    price: { monthly: 0, yearly: 0 },
    features: ['5 core calculators', 'Single device', 'Basic reports (PDF)', 'Email support'],
    cta: 'Start for free',
    highlighted: false,
  },
  {
    name: 'Pro',
    tagline: 'For serious investors',
    price: { monthly: 19, yearly: 15 },
    features: [
      'All 40+ calculators',
      'Unlimited scenarios',
      'AI forecasting',
      'Branded reports',
      'Multi-currency, 38 currencies',
      'Priority support',
      'iOS, Android, Watch',
    ],
    cta: 'Start 14-day trial',
    highlighted: true,
  },
  {
    name: 'Team',
    tagline: 'For advisors & firms',
    price: { monthly: 49, yearly: 39 },
    features: [
      'Everything in Pro',
      'Up to 10 seats',
      'Client sharing portal',
      'Custom branding',
      'SSO + audit logs',
      'Dedicated success manager',
      'White-glove onboarding',
    ],
    cta: 'Talk to sales',
    highlighted: false,
  },
];

export default function Pricing() {
  const [yearly, setYearly] = useState(true);

  return (
    <section id="pricing" className="relative py-24 sm:py-32">
      <div className="orb left-1/2 top-1/4 h-[500px] w-[500px] -translate-x-1/2 bg-aurora-600/15 blur-3xl" />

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
            Simple, honest pricing
          </motion.span>
          <motion.h2
            variants={fadeUp}
            custom={1}
            className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl"
          >
            Priced like a tool,{' '}
            <span className="font-serif italic text-gradient-cool">valued like a partner.</span>
          </motion.h2>
          <motion.p variants={fadeUp} custom={2} className="mt-5 text-pretty text-lg text-ink-300">
            No hidden fees. No usage caps. Cancel any time.
          </motion.p>

          {/* Toggle */}
          <motion.div
            variants={fadeUp}
            custom={3}
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md"
          >
            <button
              onClick={() => setYearly(false)}
              className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                !yearly ? 'text-white' : 'text-ink-400 hover:text-ink-200'
              }`}
            >
              {!yearly && (
                <motion.span
                  layoutId="pricing-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-gradient-to-br from-aurora-500 to-aurora-700 shadow-lg shadow-aurora-500/30"
                  transition={{ duration: 0.4, ease: EASE }}
                />
              )}
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                yearly ? 'text-white' : 'text-ink-400 hover:text-ink-200'
              }`}
            >
              {yearly && (
                <motion.span
                  layoutId="pricing-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-gradient-to-br from-aurora-500 to-aurora-700 shadow-lg shadow-aurora-500/30"
                  transition={{ duration: 0.4, ease: EASE }}
                />
              )}
              Yearly
              <span className="ml-1.5 rounded-full bg-mint-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-mint-400">
                −20%
              </span>
            </button>
          </motion.div>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-14 grid gap-6 lg:grid-cols-3"
        >
          {plans.map((p, i) => (
            <motion.div
              key={p.name}
              variants={fadeUp}
              custom={i}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.4, ease: EASE }}
              className={`relative flex flex-col rounded-3xl p-7 backdrop-blur-sm ${
                p.highlighted
                  ? 'border border-aurora-500/40 bg-gradient-to-b from-aurora-500/[0.08] via-aurora-500/[0.02] to-transparent shadow-[0_20px_80px_-20px_rgba(91,108,255,0.5)]'
                  : 'border border-white/[0.07] bg-gradient-to-b from-white/[0.04] to-white/[0.01]'
              }`}
            >
              {p.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-aurora-500 to-mint-500 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-lg shadow-aurora-500/30">
                    <Sparkles className="h-3 w-3" /> Most popular
                  </span>
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold text-white">{p.name}</h3>
                <p className="mt-1 text-sm text-ink-400">{p.tagline}</p>
              </div>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-5xl font-semibold tracking-tight text-white">
                  ${yearly ? p.price.yearly : p.price.monthly}
                </span>
                <span className="text-sm text-ink-400">
                  /mo{yearly && p.price.yearly > 0 ? ', billed yearly' : ''}
                </span>
              </div>

              <ul className="mt-7 flex-1 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-ink-200">
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                        p.highlighted
                          ? 'bg-aurora-500/20 text-aurora-300'
                          : 'bg-white/5 text-ink-300'
                      }`}
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <a
                href="#cta"
                className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition-all ${
                  p.highlighted
                    ? 'bg-gradient-to-br from-aurora-500 to-aurora-700 text-white shadow-lg shadow-aurora-500/30 hover:shadow-aurora-500/50'
                    : 'border border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08]'
                }`}
              >
                {p.cta}
                <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
