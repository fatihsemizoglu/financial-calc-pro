import { Link } from "wouter";
import { motion } from "framer-motion";
import type { CalculationData } from "@/lib/api";

interface HomeFeaturedCalculatorsProps {
  popularCalculations?: CalculationData[];
  latestCalculations?: CalculationData[];
}

function NumberedRow({ calc, index }: { calc: CalculationData; index: number }) {
  const displayNumber = (index + 1).toString().padStart(2, '0');

  return (
    <Link href={`/hesaplama/${calc.slug}`}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.04 }}
        viewport={{ once: true }}
        className="group flex items-baseline gap-6 sm:gap-10 py-5 border-b border-ink/10 hover:border-ink/30 transition-colors cursor-pointer"
      >
        <span
          className="font-mono text-sm tabular-nums text-ink-soft/50 group-hover:text-oxblood transition-colors w-8 flex-shrink-0"
        >
          {displayNumber}
        </span>
        <span
          className="font-display text-xl sm:text-2xl text-ink group-hover:text-oxblood transition-colors leading-tight flex-1"
          style={{ fontVariationSettings: "'opsz' 36, 'wght' 400" }}
        >
          {calc.title}
        </span>
        <span className="hidden sm:block font-mono text-[10px] tracking-[0.2em] uppercase text-ink-soft/40 group-hover:text-oxblood transition-colors">
          {calc.category}
        </span>
      </motion.div>
    </Link>
  );
}

export function HomeFeaturedCalculators({ popularCalculations, latestCalculations }: HomeFeaturedCalculatorsProps) {
  const displayCalculations = (popularCalculations && popularCalculations.length > 0)
    ? popularCalculations
    : (latestCalculations ? latestCalculations.slice(0, 6) : []);

  if (displayCalculations.length === 0) return null;

  return (
    <section className="relative py-24 lg:py-32 bg-paper-deep/40">
      <div className="container mx-auto px-6 lg:px-10">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-ink-soft/60 mb-3 block">
              Popüler · 2026
            </span>
            <h2
              className="font-display text-ink"
              style={{
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                lineHeight: 1.05,
                letterSpacing: '-0.025em',
                fontVariationSettings: "'opsz' 96, 'SOFT' 40, 'wght' 400",
              }}
            >
              En Çok Kullanılan Hesaplamalar
            </h2>
          </motion.div>

          <div>
            {displayCalculations.slice(0, 6).map((calc, index) => (
              <NumberedRow key={calc.id} calc={calc} index={index} />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="mt-10"
          >
            <Link href="/hesaplamalar">
              <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-ink-soft hover:text-oxblood transition-colors border-b border-ink-soft/30 hover:border-oxblood pb-1">
                Tüm Hesaplamalar →
              </span>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
