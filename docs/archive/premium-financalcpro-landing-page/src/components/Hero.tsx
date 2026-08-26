import { motion } from 'framer-motion';
import { ArrowRight, Play, TrendingUp, Shield, Zap } from 'lucide-react';
import CalculatorMockup from './CalculatorMockup';
import { fadeUp } from '../lib/motion';

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden pt-32 sm:pt-40">
      {/* Background effects */}
      <div className="aurora-bg absolute inset-0 -z-10" />
      <div className="aurora-grid absolute inset-0 -z-10 opacity-60" />
      <div className="orb left-[-10%] top-[-10%] h-[500px] w-[500px] bg-aurora-600/30 animate-float-slow" />
      <div
        className="orb right-[-5%] top-[10%] h-[400px] w-[400px] bg-mint-500/20 animate-float-slow"
        style={{ animationDelay: '-6s' }}
      />

      <div className="relative mx-auto max-w-6xl px-6 pb-20 sm:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <motion.a
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0}
            href="#"
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-ink-200 backdrop-blur-md transition-colors hover:border-white/20 hover:bg-white/[0.08]"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint-400" />
            </span>
            New · AI-Powered Forecasting is live
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </motion.a>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
            className="mt-8 text-balance text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl"
          >
            The calculator suite
            <br />
            <span className="font-serif italic text-gradient-cool">serious investors</span> actually
            use.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={2}
            className="mx-auto mt-6 max-w-xl text-pretty text-lg leading-relaxed text-ink-300 sm:text-xl"
          >
            Mortgage, ROI, retirement, crypto, tax — every financial calculation you'll ever need,
            in one beautifully crafted workspace.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={3}
            className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <a href="#cta" className="btn-primary w-full sm:w-auto">
              Start calculating free
              <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#showcase" className="btn-ghost w-full sm:w-auto">
              <Play className="h-4 w-4" />
              Watch demo
            </a>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={4}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-400"
          >
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-mint-400" /> Bank-grade security
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-amber-glow" /> No credit card required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-aurora-400" /> 14-day pro trial
            </span>
          </motion.div>
        </div>

        {/* Product mockup */}
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-16 max-w-5xl sm:mt-20"
        >
          <div className="absolute -inset-x-12 -inset-y-8 -z-10 rounded-[2.5rem] bg-gradient-to-b from-aurora-500/20 via-transparent to-transparent blur-2xl" />
          <CalculatorMockup />
        </motion.div>

        {/* Stats ticker */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={5}
          className="mx-auto mt-20 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md sm:grid-cols-4"
        >
          {[
            { v: '2.4M+', l: 'Calculations daily' },
            { v: '180k+', l: 'Active investors' },
            { v: '99.99%', l: 'Uptime SLA' },
            { v: '4.9★', l: 'User rating' },
          ].map((s) => (
            <div key={s.l} className="bg-ink-950/40 p-5 text-center sm:p-6">
              <div className="text-2xl font-semibold text-white sm:text-3xl">{s.v}</div>
              <div className="mt-1 text-xs text-ink-400 sm:text-sm">{s.l}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
