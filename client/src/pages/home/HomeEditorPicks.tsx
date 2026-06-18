import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Award } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { CalculatorCard } from '@/components/calculator/CalculatorCard';
import { SectionHeader } from '@/components/calculator/SectionHeader';

interface HomeEditorPicksProps {
  editorPicks?: CalculationData[];
}

export function HomeEditorPicks({ editorPicks }: HomeEditorPicksProps) {
  const displayCalculations = (editorPicks || []).slice(0, 6);
  if (displayCalculations.length === 0) return null;

  return (
    <section className="relative py-16 sm:py-20 overflow-hidden bg-gradient-to-b from-white via-amber-50/30 to-white">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-amber-200/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-rose-200/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Editörün Seçtikleri"
            badgeIcon={Award}
            title="Editörün Önerileri"
            description="Uzman ekibimizin özenle seçtiği en faydalı hesaplama araçları"
            badgeColorClass="bg-amber-50 border-amber-200 text-amber-700"
            iconColorClass="text-amber-500"
            titleGradientClass="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mb-10">
            {displayCalculations.map((calc, index) => (
              <CalculatorCard key={calc.id} calc={calc} index={index} badge="editor" />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <Link
              href="/editor-picks"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:text-white bg-white border border-slate-200 hover:bg-gradient-to-r hover:from-amber-500 hover:to-rose-500 hover:border-transparent rounded-xl transition-all duration-300 shadow-sm hover:shadow-lg"
            >
              Tüm Editör Seçimleri
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
