import { motion } from 'framer-motion';
import { AdvancedSearch } from '@/components/Search';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';

export function HomeHero() {
  const { data: settings } = useQuery<any>({
    queryKey: ['/api/settings'],
    staleTime: 5 * 60 * 1000,
  });

  const title1 = settings?.heroTitle1 || 'Finansal';
  const title2 = settings?.heroTitle2 || 'Hesaplamalar';
  const description =
    settings?.heroDescription ||
    'Profesyonel finansal hesaplama araçları ile doğru ve hızlı sonuçlar alın. Krediden KDV\'ye, maaştan tazminata — her şey tek bir yerde.';

  return (
    <section className="relative min-h-[88vh] flex flex-col justify-center overflow-hidden">
      <div className="absolute inset-0" style={{ background: 'var(--gradient-hero)' }} />

      <div className="relative container mx-auto px-6 lg:px-10 py-24 lg:py-32">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl"
        >
          <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-amber-200/70 mb-8 block">
            Finans · 2026
          </span>

          <h1
            className="font-display text-amber-50 mb-8"
            style={{
              fontSize: 'clamp(2.75rem, 7vw, 6rem)',
              lineHeight: 0.95,
              letterSpacing: '-0.035em',
              fontVariationSettings: "'opsz' 144, 'SOFT' 50, 'wght' 380",
            }}
          >
            {title1}
            <span className="italic font-light text-amber-200/90">.</span>{' '}
            <span style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 80, 'wght' 460" }}>
              {title2}
            </span>
          </h1>

          <p
            className="font-display text-lg lg:text-xl text-amber-100/70 max-w-xl leading-relaxed mb-12"
            style={{ fontVariationSettings: "'opsz' 36, 'SOFT' 60" }}
          >
            {description}
          </p>

          <div className="max-w-xl mb-10">
            <AdvancedSearch
              placeholder="Hangi hesaplamayı yapmak istersiniz?"
              showVoiceSearch={true}
            />
          </div>

          <Link href="/hesaplamalar">
            <motion.button
              whileHover={{ y: -2 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className="group inline-flex items-center gap-3 pl-6 pr-2 py-2 bg-amber-50 text-slate-950 rounded-full font-medium hover:bg-amber-100 transition-colors"
            >
              <span>Hesaplamalara Başla</span>
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-950 text-amber-50 group-hover:rotate-45 transition-transform duration-500">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </motion.button>
          </Link>
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-100/20 to-transparent" />
    </section>
  );
}
