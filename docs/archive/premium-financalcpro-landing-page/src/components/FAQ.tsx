import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { EASE } from '../lib/motion';

const faqs = [
  {
    q: 'How accurate are the calculations?',
    a: 'Every formula is independently audited quarterly. We use the same algorithms as institutional finance teams — NPV, IRR, XIRR, and modified duration — and we publish our methodology.',
  },
  {
    q: 'Do you store my financial data?',
    a: 'Only if you explicitly save a scenario. By default, everything stays in your browser. Cloud saves are AES-256 encrypted at rest and in transit. You can wipe everything in one click.',
  },
  {
    q: 'Can I import data from my bank or broker?',
    a: 'Yes. We support direct integration with 6,000+ financial institutions via Plaid, plus CSV imports from any broker, robo-advisor, or spreadsheet.',
  },
  {
    q: 'Is there a free version?',
    a: 'Forever. The Starter plan is genuinely free — 5 calculators, single device, no credit card. Upgrade only when you outgrow it.',
  },
  {
    q: "What's included in the 14-day Pro trial?",
    a: "Everything. Every calculator, every feature, no usage limits. No card required to start. We'll remind you 2 days before it ends.",
  },
  {
    q: 'Do you offer team or enterprise plans?',
    a: 'Yes. Team starts at $39/seat/month and includes shared workspaces, branded client reports, and SSO. Contact us for firm-wide deployments.',
  },
  {
    q: 'Which devices and platforms do you support?',
    a: "Web (any modern browser), native iOS and Android apps, and Apple Watch. We're working on a dedicated iPad split-view experience.",
  },
  {
    q: 'Can I cancel anytime?',
    a: "Of course. One click in settings, no phone calls, no retention emails. We'll export all your data in a portable JSON format.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-ink-200 backdrop-blur-md">
            FAQ
          </span>
          <h2 className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Questions, <span className="font-serif italic text-gradient-cool">answered.</span>
          </h2>
          <p className="mt-5 text-pretty text-lg text-ink-300">
            Still curious? Our team replies in under 2 hours.
          </p>
        </motion.div>

        <div className="mt-12 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.03] to-white/[0.01] backdrop-blur-sm">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={f.q}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.04, ease: EASE }}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-white/[0.02] sm:px-6"
                >
                  <span className="text-sm font-medium text-white sm:text-base">{f.q}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isOpen
                        ? 'border-aurora-500/40 bg-aurora-500/15 text-aurora-300'
                        : 'border-white/10 bg-white/[0.02] text-ink-300'
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-sm leading-relaxed text-ink-300 sm:px-6">
                        {f.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.2 }}
          className="mt-10 text-center text-sm text-ink-400"
        >
          Still have questions?{' '}
          <a
            href="#"
            className="font-medium text-aurora-300 underline-offset-4 transition-colors hover:text-aurora-200 hover:underline"
          >
            Talk to a real human →
          </a>
        </motion.div>
      </div>
    </section>
  );
}
