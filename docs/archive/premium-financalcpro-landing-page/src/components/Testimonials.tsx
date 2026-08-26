import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { fadeUp, stagger, EASE } from '../lib/motion';

const testimonials = [
  {
    quote:
      'I used to live in spreadsheets. Now I close my books in 20 minutes. FinancalcPro paid for itself the first week.',
    name: 'Sarah Chen',
    role: 'Founder, Northwind Capital',
    avatar: 'SC',
    accent: 'from-aurora-500 to-aurora-700',
  },
  {
    quote:
      'The retirement planner caught a $340k shortfall in my projections. That single insight was worth 10 years of subscriptions.',
    name: 'Marcus Williams',
    role: 'Wealth Advisor, Pinnacle Group',
    avatar: 'MW',
    accent: 'from-mint-500 to-aurora-500',
  },
  {
    quote:
      'My clients think I have a quant team. I just have FinancalcPro and 15 minutes before every call.',
    name: 'Elena Rodriguez',
    role: 'Independent CFP',
    avatar: 'ER',
    accent: 'from-amber-glow to-aurora-500',
  },
  {
    quote: "Cleanest financial interface I've ever used. And I've used basically all of them.",
    name: 'David Park',
    role: 'Product Lead, Lattice',
    avatar: 'DP',
    accent: 'from-aurora-400 to-mint-400',
  },
  {
    quote:
      'The DCA simulator changed how I think about crypto entirely. Worth it just for that one calculator.',
    name: 'Aisha Patel',
    role: 'Crypto Investor',
    avatar: 'AP',
    accent: 'from-mint-500 to-emerald-400',
  },
  {
    quote:
      "Finally, a tool that respects both my time and my intelligence. The visualizations are chef's kiss.",
    name: "James O'Connor",
    role: 'Analyst, Blackstone',
    avatar: 'JO',
    accent: 'from-aurora-500 to-mint-500',
  },
];

export default function Testimonials() {
  return (
    <section className="relative py-24 sm:py-32">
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
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-ink-200 backdrop-blur-md"
          >
            <Star className="h-3 w-3 fill-amber-glow text-amber-glow" />
            4.9 / 5 from 12,400+ reviews
          </motion.span>
          <motion.h2
            variants={fadeUp}
            custom={1}
            className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl"
          >
            Loved by the{' '}
            <span className="font-serif italic text-gradient-cool">people who count.</span>
          </motion.h2>
          <motion.p variants={fadeUp} custom={2} className="mt-5 text-pretty text-lg text-ink-300">
            CFPs, founders, fund managers, and 180,000+ individual investors.
          </motion.p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {testimonials.map((t, i) => (
            <motion.figure
              key={t.name}
              variants={fadeUp}
              custom={i}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.04] to-white/[0.01] p-6 backdrop-blur-sm transition-colors hover:border-aurora-500/30"
            >
              <Quote className="absolute right-5 top-5 h-7 w-7 text-white/5 transition-colors group-hover:text-aurora-500/20" />

              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star key={j} className="h-3.5 w-3.5 fill-amber-glow text-amber-glow" />
                ))}
              </div>

              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink-100">
                "{t.quote}"
              </blockquote>

              <figcaption className="mt-6 flex items-center gap-3 border-t border-white/5 pt-5">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${t.accent} text-sm font-semibold text-white shadow-lg shadow-aurora-500/20`}
                >
                  {t.avatar}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{t.name}</div>
                  <div className="text-xs text-ink-400">{t.role}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
