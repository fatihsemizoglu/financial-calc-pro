import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ScrollWizardStep {
  id: string;
  title: string;
  description?: string;
  content: ReactNode;
}

interface ScrollWizardProps {
  steps: ScrollWizardStep[];
  onComplete?: () => void;
  submitLabel?: string;
  accentColor?: string; // tailwind gradient e.g. "from-emerald-500 to-cyan-500"
  /** Başlıkların yapışkan (sticky) gösterilip gösterilmeyeceği */
  stickyTitles?: boolean;
}

/**
 * Kaydırmalı adım adım sihirbaz. Uzun hesap formlarını bölümlere ayırır;
 * her adım `IntersectionObserver` ile algılanır ve ilerleme durumu gösterilir.
 */
export function ScrollWizard({
  steps,
  onComplete,
  submitLabel = 'Hesapla',
  accentColor = 'from-emerald-500 to-cyan-500',
  stickyTitles = true,
}: ScrollWizardProps) {
  const total = steps.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = sectionRefs.current.indexOf(entry.target as HTMLElement);
            if (idx >= 0) {
              setActiveIndex(idx);
              setCompleted((prev) => new Set(prev).add(idx));
            }
          }
        });
      },
      { threshold: 0.4 },
    );
    sectionRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [steps.length]);

  const scrollTo = (idx: number) => {
    sectionRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-4">
      {/* Progress / step nav */}
      <div className="flex flex-wrap items-center gap-2">
        {steps.map((step, idx) => {
          const isActive = idx === activeIndex;
          const isDone = completed.has(idx);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => scrollTo(idx)}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all border',
                isActive
                  ? `bg-gradient-to-r ${accentColor} text-white border-transparent shadow`
                  : isDone
                    ? 'border-emerald-300 text-emerald-700 bg-emerald-50'
                    : 'border-slate-200 text-slate-500 bg-white hover:border-slate-300',
              )}
            >
              {isDone ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : isActive ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <span className="text-slate-400">{idx + 1}.</span>
              )}
              <span className="hidden sm:inline">{step.title}</span>
            </button>
          );
        })}
      </div>

      {/* Steps */}
      {steps.map((step, idx) => (
        <section
          key={step.id}
          ref={(el) => {
            sectionRefs.current[idx] = el;
          }}
          className="scroll-mt-24"
        >
          <Card className="bg-white shadow-sm border-slate-200 rounded-2xl overflow-hidden">
            <div className={`h-1 bg-gradient-to-r ${accentColor}`} />
            <CardContent className="p-5 sm:p-6">
              {stickyTitles && (
                <>
                  <h3 className="text-base font-semibold text-slate-800 flex items-center gap-2">
                    <span className="text-slate-700">{idx + 1}.</span>
                    {step.title}
                  </h3>
                  {step.description && (
                    <p className="text-sm text-slate-500 mt-1">{step.description}</p>
                  )}
                  <div className="h-px bg-slate-100 my-4" />
                </>
              )}
              {step.content}

              {/* Step navigation */}
              {idx < total - 1 && (
                <div className="flex justify-end mt-5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => scrollTo(idx + 1)}
                    className="text-sm"
                  >
                    Sonraki Adım
                    <ChevronDown className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      ))}

      {/* Wizard footer */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => scrollTo(Math.max(0, activeIndex - 1))}
          disabled={activeIndex === 0}
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 disabled:opacity-40"
        >
          <ChevronUp className="h-4 w-4" /> Önceki
        </button>
        <span className="text-xs text-slate-400">
          Adım {activeIndex + 1} / {total}
        </span>
        <Button
          type="submit"
          className={`bg-gradient-to-r ${accentColor} hover:opacity-90 text-white shadow-lg`}
          onClick={onComplete}
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
