import { useMemo } from 'react';
import { HomePageSEO } from '@/components/EnhancedSEO';
import { HomeHero } from '@/pages/home/HomeHero';
import { HomeLatestCalculators } from '@/pages/home/HomeLatestCalculators';
import { HomeFeaturedCalculators } from '@/pages/home/HomeFeaturedCalculators';
import { HomeEditorPicks } from '@/pages/home/HomeEditorPicks';
import { HomeBlog } from '@/pages/home/HomeBlog';
import { HomeConsultancyBanner } from '@/pages/home/HomeConsultancyBanner';
import { HomeNewsletterBanner } from '@/pages/home/HomeNewsletterBanner';
import { HomeCalculatorTicker } from '@/pages/home/HomeCalculatorTicker';
import { LazyMount } from '@/components/LazyMount';
import { useRecentCalculations, useCalculations, useBlogPosts } from '@/lib/apiQueries';

export default function Home() {
  const { data: latestCalculations, isLoading: isLoadingLatest } = useRecentCalculations(15);
  const { data: allCalculations, isLoading: isLoadingAll } = useCalculations();
  const { data: blogPosts } = useBlogPosts();

  // Popüler Hesaplamalar - Kullanım istatistiklerine göre otomatik sıralama
  const popularCalculations = useMemo(() => {
    if (!allCalculations || allCalculations.length === 0) return [];

    return [...allCalculations]
      .sort((a, b) => {
        // Önce viewCount'a göre sırala
        return (b.viewCount || 0) - (a.viewCount || 0);
      })
      .slice(0, 6); // En popüler 6 tanesi
  }, [allCalculations]);

  // Editörün Seçtikleri - Admin panelinde manuel işaretlenenler
  const editorPicks = useMemo(() => {
    // Önce editor_pick badge'ine sahip hesaplamaları bul
    const picks = allCalculations?.filter((calc) => calc.badge === 'editor_pick');

    // Eğer editor_pick varsa onları göster
    if (picks && picks.length > 0) {
      return picks;
    }

    // editor_pick yoksa, featured hesaplamaları göster
    const featured = allCalculations?.filter((calc) => calc.featured === true);
    if (featured && featured.length > 0) {
      return featured;
    }

    // Hiçbiri yoksa, son eklenen 4 hesaplamayı göster
    return allCalculations?.slice(0, 4) || [];
  }, [allCalculations]);

  return (
    <>
      <HomePageSEO
        title="FinancialCalcPro - Finansal Hesaplama Araçları"
        description="Profesyonel finansal hesaplama araçları. Kredi, faiz, KDV, maaş ve daha fazlası için ücretsiz hesaplayıcılar."
        keywords={['finansal hesaplama', 'kredi hesaplama', 'faiz hesaplama', 'KDV hesaplama']}
      />

      <div className="min-h-screen">
        <HomeCalculatorTicker />
        <HomeHero />

        <LazyMount minHeight={500}>
          <HomeLatestCalculators
            latestCalculations={latestCalculations}
            isLoading={isLoadingLatest}
          />
        </LazyMount>

        <LazyMount minHeight={500}>
          <HomeFeaturedCalculators
            popularCalculations={popularCalculations}
            latestCalculations={latestCalculations}
            isLoading={isLoadingAll}
          />
        </LazyMount>

        <LazyMount minHeight={500}>
          <HomeEditorPicks editorPicks={editorPicks} />
        </LazyMount>

        <LazyMount minHeight={400}>
          <HomeBlog blogPosts={blogPosts} />
        </LazyMount>

        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              <HomeConsultancyBanner />
              <HomeNewsletterBanner />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
