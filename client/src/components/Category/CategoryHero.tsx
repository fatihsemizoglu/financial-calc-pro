import { motion } from 'framer-motion';
import { Calculator } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CategorySearch } from '@/components/Search/CategorySearch';

interface CategoryHeroProps {
  name: string;
  description?: string | null;
  color: string;
  slug: string;
}

export function CategoryHero({ name, description, color, slug }: CategoryHeroProps) {
  return (
    <section className="relative overflow-hidden py-8 sm:py-10 lg:py-12">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-slate-50" />
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, gray 1px, transparent 0)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className={`absolute -top-32 right-[-12%] h-72 w-72 rounded-full bg-gradient-to-br ${color} opacity-10 blur-3xl`}
        />
      </div>

      <div className="relative container mx-auto px-4">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="rounded-3xl border border-white/70 bg-white/75 p-4 shadow-sm shadow-slate-200/70 backdrop-blur-xl sm:p-5 lg:p-6"
          >
            <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(360px,480px)] lg:gap-8">
              <div className="min-w-0">
                <Badge
                  className={`mb-3 inline-flex items-center gap-1.5 rounded-full border-0 bg-gradient-to-r ${color} px-3 py-1 text-xs font-semibold text-white shadow-sm`}
                >
                  <Calculator className="h-3.5 w-3.5" />
                  Kategori
                </Badge>

                <h1 className="text-2xl font-black leading-tight tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                  <span className={`bg-gradient-to-r ${color} bg-clip-text text-transparent`}>
                    {name}
                  </span>{' '}
                  Hesaplama Araçları
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  {description ||
                    `${name} kategorisindeki profesyonel finansal hesaplama araçları ile doğru ve güvenilir sonuçlar alın.`}
                </p>
              </div>

              <div className="lg:justify-self-end">
                <CategorySearch
                  category={slug}
                  categoryName={name}
                  placeholder={`${name} içinde ara...`}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
