import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { ArrowRight } from 'lucide-react';
import { AdvancedSearch } from '@/components/Search';
import { HomeStories } from './HomeStories';
import type { Calculation } from '@shared/schema';

export function HomeHero() {
  const { data: calculations } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations'],
    staleTime: 5 * 60 * 1000,
  });

  const popularCalcs = (calculations ?? [])
    .slice()
    .sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0))
    .slice(0, 3);

  const stats = [
    { label: 'Hesaplama Aracı', value: calculations?.length ?? 0 },
    { label: 'Kategori', value: new Set(calculations?.map((c) => c.category)).size },
    { label: 'Aylık Kullanıcı', value: '50K+' },
  ];

  return (
    <section className="relative min-h-[90vh] flex bg-neutral-950">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/3 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-amber-500/10 via-transparent to-transparent blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-tl from-amber-500/5 via-transparent to-transparent blur-3xl" />
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]" aria-hidden="true">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-10 w-full flex flex-col items-center justify-center">
        <div className="w-full pt-4 pb-2">
          <HomeStories />
        </div>

        <div className="flex flex-col items-center text-center w-full max-w-4xl mt-8 sm:mt-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 rounded-full border border-amber-500/20 bg-amber-500/5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-medium text-amber-200/80 tracking-wider uppercase">
              Finansal Hesaplamalar
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.1] mb-6">
            Türkiye'nin
            <br />
            <span className="text-amber-400">en kapsamlı</span>
            <br />
            finansal hesaplama platformu
          </h1>

          <p className="text-base sm:text-lg text-neutral-400 max-w-2xl leading-relaxed mb-8">
            Kredi, faiz, KDV, maaş, emeklilik ve daha fazlası için ücretsiz profesyonel hesaplama
            araçları.
          </p>

          <div className="w-full max-w-2xl relative">
            <div className="absolute -inset-1 -z-10 bg-gradient-to-r from-amber-500/20 via-transparent to-amber-500/20 rounded-2xl blur-xl" />
            <AdvancedSearch
              placeholder="Hangi hesaplamayı yapmak istersiniz?"
              showVoiceSearch
              hidePopularCalculations
            />
          </div>

          {popularCalcs.length > 0 && (
            <div className="w-full max-w-2xl mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {popularCalcs.map((calc) => (
                <Link
                  key={calc.id}
                  href={`/hesaplama/${calc.slug}`}
                  className="group flex items-center gap-2.5 px-3 py-2.5 rounded-lg border border-neutral-800 bg-neutral-900/50 hover:bg-neutral-800 hover:border-neutral-700 transition-all text-left"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-neutral-200 group-hover:text-amber-400 truncate transition-colors">
                      {calc.title}
                    </p>
                    <p className="text-xs text-neutral-500 truncate">
                      {calc.category ?? 'Hesaplama'}
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-neutral-600 group-hover:text-amber-400 shrink-0 transition-colors" />
                </Link>
              ))}
            </div>
          )}

          <div className="flex items-center gap-8 sm:gap-12 mt-10 pt-8 border-t border-neutral-800 w-full max-w-xl justify-center">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-2xl sm:text-3xl font-semibold text-white">
                  {stat.value}
                </p>
                <p className="text-xs text-neutral-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
