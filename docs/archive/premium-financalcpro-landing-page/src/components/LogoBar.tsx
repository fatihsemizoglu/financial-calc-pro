import { motion } from 'framer-motion';
import { EASE } from '../lib/motion';

const logos = ['Bloomberg', 'Forbes', 'TechCrunch', 'Product Hunt', 'WSJ', 'Fast Company'];

export default function LogoBar() {
  return (
    <section className="relative border-y border-white/5 bg-white/[0.01] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-6">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="text-center text-xs font-medium uppercase tracking-[0.2em] text-ink-400"
        >
          Trusted by finance teams & investors at
        </motion.p>

        <div className="relative mt-8 overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-ink-950 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-ink-950 to-transparent" />

          <div className="flex w-max items-center gap-12 animate-ticker sm:gap-16">
            {[...logos, ...logos].map((logo, i) => (
              <div
                key={`${logo}-${i}`}
                className="flex h-8 items-center text-xl font-semibold tracking-tight text-ink-400/70 transition-colors hover:text-white sm:text-2xl"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                <span className="opacity-80">◆ {logo}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
