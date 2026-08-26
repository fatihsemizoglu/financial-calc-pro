import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { EASE } from '../lib/motion';

export default function CTA() {
  return (
    <section id="cta" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="relative isolate overflow-hidden rounded-3xl border border-white/10 px-6 py-16 text-center sm:px-12 sm:py-20"
        >
          {/* Background effects */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-aurora-600/30 via-aurora-700/10 to-mint-500/20" />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_80%_at_50%_0%,rgba(255,255,255,0.15),transparent_60%)]" />
          <div className="absolute -inset-1 -z-20 rounded-3xl bg-gradient-to-br from-aurora-500/30 to-mint-500/30 opacity-50 blur-2xl" />

          {/* Floating orbs */}
          <div
            className="orb left-[-5%] top-[-10%] h-72 w-72 bg-aurora-400/30 animate-float-slow"
            style={{ animationDelay: '0s' }}
          />
          <div
            className="orb right-[-5%] bottom-[-15%] h-80 w-80 bg-mint-400/25 animate-float-slow"
            style={{ animationDelay: '-8s' }}
          />

          <div className="relative mx-auto max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-white backdrop-blur-md"
            >
              <Sparkles className="h-3 w-3 text-amber-glow" />
              Join 180,000+ investors
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
              className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl"
            >
              Your money deserves{' '}
              <span className="font-serif italic text-white">better tools.</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
              className="mx-auto mt-5 max-w-md text-pretty text-lg text-ink-100/90"
            >
              Start free. Upgrade only when you're ready. 14 days of Pro on the house.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.4, ease: EASE }}
              className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
            >
              <a
                href="#"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-ink-900 shadow-xl shadow-black/20 transition-all hover:scale-[1.02] hover:shadow-2xl sm:w-auto"
              >
                Get started — it's free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20 sm:w-auto"
              >
                Book a demo
              </a>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-6 text-xs text-ink-100/70"
            >
              No credit card · Cancel anytime · 30-day money-back guarantee
            </motion.p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
