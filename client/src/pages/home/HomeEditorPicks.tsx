import { Link } from 'wouter';
import { ArrowRight, Award } from 'lucide-react';
import type { CalculationData } from '@/lib/api';
import { HorizontalCalculatorCard } from '@/components/calculator/HorizontalCalculatorCard';
import { SectionHeader } from '@/components/calculator/SectionHeader';

interface HomeEditorPicksProps {
  editorPicks?: CalculationData[];
}

export function HomeEditorPicks({ editorPicks }: HomeEditorPicksProps) {
  const displayCalculations = (editorPicks || []).slice(0, 3);
  if (displayCalculations.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 bg-white dark:bg-neutral-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <SectionHeader
            badge="Editörün Seçtikleri"
            badgeIcon={Award}
            title="Editörün Önerileri"
            description="Uzman ekibimizin özenle seçtiği en faydalı hesaplama araçları"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {displayCalculations.map((calc, index) => (
              <HorizontalCalculatorCard
                key={calc.id}
                calc={calc}
                index={index}
                variant="category"
              />
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/editor-picks"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-800 rounded-lg hover:border-neutral-300 dark:hover:border-neutral-700 hover:text-neutral-900 dark:hover:text-white transition-all"
            >
              Tüm Editör Seçimleri
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
