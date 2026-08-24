import { useMemo } from 'react';
import { useRoute, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import {
  Calculator,
  TrendingUp,
  ArrowRight,
  LayoutGrid,
  BookOpen,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { CalculatorSEO, Breadcrumb } from '@/components/EnhancedSEO';
import { CategoryHero, CategoryCalculatorList } from '@/components/Category';
import { useCategories } from '@/lib/apiQueries';
import type { Category, Calculation } from '@shared/schema';

const categoryIcons: Record<string, any> = {
  kredi: Calculator,
  yatirim: Calculator,
  vergi: Calculator,
  muhasebe: Calculator,
  genel: Calculator,
};

const categoryColors: Record<string, string> = {
  kredi: 'from-blue-500 to-cyan-500',
  yatirim: 'from-green-500 to-emerald-500',
  vergi: 'from-amber-500 to-orange-500',
  muhasebe: 'from-rose-500 to-pink-500',
  genel: 'from-indigo-500 to-blue-500',
};

interface CategoryGuideInfo {
  title: string;
  description: string;
  points: { title: string; text: string }[];
  faqs: { question: string; answer: string }[];
}

const CATEGORY_GUIDES: Record<string, CategoryGuideInfo> = {
  finans: {
    title: 'Finansal Hesaplamalar ve Yatırım Araçları Rehberi',
    description:
      'Finansal kararlarınızda doğru adım atabilmek için güncel faiz, enflasyon, mevduat getirisi ve yatırım analiz araçlarımızı kullanabilirsiniz. Türkiye Cumhuriyet Merkez Bankası (TCMB) verileri ve piyasa standartlarına göre hazırlanmış hesaplama motorlarımız en doğru sonucu sağlar.',
    points: [
      {
        title: 'Bileşik Getiri ve Faiz Hesaplama',
        text: 'Yatırımlarınızın zaman içindeki büyümesini ve reel getirisini enflasyondan arındırılmış olarak hesaplayın.',
      },
      {
        title: 'Döviz ve Kur Çevirici',
        text: 'TCMB anlık gösterge kurlarını temel alarak çapraz kur ve yabancı para hesaplamalarını gerçekleştirin.',
      },
      {
        title: 'Risk ve Getiri Analizi',
        text: 'Portföy dağılımınızı optimize edin, fon ve mevduat getirilerini karşılaştırarak maksimum verim elde edin.',
      },
    ],
    faqs: [
      {
        question: 'Finansal hesaplama araçları ne sıklıkla güncelleniyor?',
        answer:
          'Tüm parametreler, TCMB politika faizleri ve güncel mali mevzuata uygun olarak anlık ve periyodik olarak güncellenmektedir.',
      },
      {
        question: 'Finansal hesaplamalarda stopaj ve vergi kesintileri dahil mi?',
        answer:
          'İlgili araçlarımızda stopaj oranları (mevduat vadesine ve yatırım türüne göre) otomatik olarak hesaba katılmakta ve net getiri gösterilmektedir.',
      },
      {
        question: 'Hesaplama sonuçlarını rapor olarak kaydedebilir miyim?',
        answer:
          'Evet, tüm hesaplama detaylarını tek tıkla PDF veya Excel formatında indirebilir ve bağlantı olarak paylaşabilirsiniz.',
      },
    ],
  },
  kredi: {
    title: 'Kredi Hesaplama ve Geri Ödeme Planı Rehberi',
    description:
      'İhtiyaç, konut, taşıt ve ticari kredi başvurularınızdan önce aylık taksit tutarı, toplam geri ödeme, KKDF ve BSMV yasal kesintilerini detaylı ödeme planı tablosu ile inceleyin.',
    points: [
      {
        title: 'Aylık Taksit ve Faiz Dağılımı',
        text: 'Her taksit döneminde anapara ve faiz ödemelerinin nasıl dağıldığını amortisman tablosunda görün.',
      },
      {
        title: 'Yasal Vergiler (KKDF ve BSMV)',
        text: 'Kredi türüne göre uygulanan %15 KKDF ve %5/10 BSMV kesintileri hesaplamaya dahil edilir.',
      },
      {
        title: 'Erken Ödeme ve Yapılandırma',
        text: 'Kredinizi erken kapattığınızda veya ara ödeme yaptığınızda elde edeceğiniz faiz kazancını simüle edin.',
      },
    ],
    faqs: [
      {
        question: 'Kredi hesaplamasında hangi formül kullanılır?',
        answer:
          'Bankacılık standartlarına uygun eşit taksitli (anüite) geri ödeme formülü kullanılmaktadır.',
      },
      {
        question: 'KKDF ve BSMV muafiyeti hangi kredilerde geçerlidir?',
        answer:
          'Konut kredilerinde KKDF ve BSMV yasal olarak %0 uygulanır. İhtiyaç kredilerinde ise güncel vergi oranları hesaplamaya dahil edilir.',
      },
      {
        question: 'Kredi notu hesaplamayı etkiler mi?',
        answer:
          'Hesaplama araçlarımız bankaların faiz oranlarına göre taksit çıkarır; bireysel kredi onayı bankanızın kredi notu değerlendirmesine bağlıdır.',
      },
    ],
  },
  muhasebe: {
    title: 'Muhasebe, Fatura ve Vergi Hesaplama Rehberi',
    description:
      'Şirketler, serbest meslek erbabı ve muhasebe uzmanları için KDV tevkifatı, netten brüte ücret hesaplama, amortisman ve fatura hesaplama araçları tek çatı altında.',
    points: [
      {
        title: 'KDV ve Tevkifat Hesaplamaları',
        text: 'Farklı tevkifat oranları (2/10, 5/10, 7/10, 9/10) ile beyan edilecek ve tevkif edilecek tutarları anında hesaplayın.',
      },
      {
        title: 'Brüt - Net Maaş Dönüşümleri',
        text: 'Kümülatif gelir vergisi matrahı ve dilim geçişlerini 2026 parametrelerine göre hatasız belirleyin.',
      },
      {
        title: 'Stopaj ve Serbest Meslek Makbuzu',
        text: 'SMM hesaplamalarında gelir vergisi stopajı ve KDV tutarlarını eksiksiz hesaplayın.',
      },
    ],
    faqs: [
      {
        question: '2026 KDV oranları nelerdir?',
        answer:
          'Genel KDV oranı %20, temel gıda ve bazı tüketim maddelerinde %1 ve %10 indirimli oranlar uygulanmaktadır.',
      },
      {
        question: 'KDV tevkifatı nedir ve kimlere uygulanır?',
        answer:
          'Tevkifat, faturadaki KDV tutarının bir kısmının alıcı tarafından kesilerek doğrudan vergi dairesine 2 No.lu KDV beyannamesi ile ödenmesidir.',
      },
    ],
  },
  sgk: {
    title: 'SGK, Kıdem Tazminatı ve İş Hukuku Hesaplama Rehberi',
    description:
      'Çalışanlar ve işverenler için kıdem tazminatı tavanı, ihbar süresi tazminatı, işsizlik maaşı, işveren maliyeti ve SGK prim oranları güncel 2026 yasal düzenlemelerine göre sunulmaktadır.',
    points: [
      {
        title: 'Kıdem ve İhbar Tazminatı',
        text: 'Çalışılan süreye göre brüt ücret, yol-yemek yan hakları ve damga vergisi kesintisiyle net tazminatınızı hesaplayın.',
      },
      {
        title: 'İşsizlik Ödeneği Şartları',
        text: 'Son 3 yıl içindeki prim gün sayısına göre hak kazanılan işsizlik maaşı süresi ve tutarını öğrenin.',
      },
      {
        title: 'İşveren Maliyeti ve Teşvikler',
        text: 'İşveren SGK payı (%20.5), işsizlik payı (%2) ve %5 düzenli ödeme teşviki ile net maliyeti görün.',
      },
    ],
    faqs: [
      {
        question: 'Kıdem tazminatı tavanı nedir?',
        answer:
          'Kıdem tazminatı tavanı, Hazine ve Maliye Bakanlığı tarafından 6 ayda bir memur maaş katsayısına göre belirlenen azami tazminat tutarıdır.',
      },
      {
        question: 'Kıdem tazminatından hangi vergiler kesilir?',
        answer:
          'Kıdem tazminatından yalnızca binde 7,59 oranında damga vergisi kesilir; gelir vergisi kesilmez.',
      },
      {
        question: 'İşsizlik maaşı ne kadar süreyle ödenir?',
        answer:
          'Son 3 yılda 600 gün primi olanlara 180 gün (6 ay), 900 gün primi olanlara 240 gün (8 ay), 1080 gün primi olanlara 300 gün (10 ay) ödenir.',
      },
    ],
  },
  vergi: {
    title: 'Vergi Mevzuatı ve Dilim Hesaplama Rehberi',
    description:
      '2026 yılı gelir vergisi tarifesi, asgari ücret vergi istisnası, Motorlu Taşıtlar Vergisi (MTV) ve vergi takvimi ile ilgili tüm hesaplamalar.',
    points: [
      {
        title: '2026 Gelir Vergisi Dilimleri',
        text: 'Artan oranlı tarife (%15, %20, %27, %35, %40) üzerinden dilim atlamalarını otomatik hesaplayın.',
      },
      {
        title: 'Asgari Ücret İstisnası',
        text: 'Asgari ücrete kadar olan kazançların gelir ve damga vergisinden muaf tutulması hesaplamaya dahil edilir.',
      },
      {
        title: 'Vergi Takvimi ve Beyan Süreleri',
        text: 'Muhtasar, KDV, Geçici Vergi ve Yıllık Beyanname son ödeme tarihlerini takip edin.',
      },
    ],
    faqs: [
      {
        question: 'Gelir vergisi dilimleri neye göre değişir?',
        answer:
          'Gelir vergisi, yıl içindeki kümülatif matrahınıza göre artan oranlı (%15 ile %40 arasında) olarak hesaplanır.',
      },
      {
        question: 'Ücret gelirlerinde vergi istisnası nasıl uygulanır?',
        answer:
          'Tüm çalışanların brüt ücretinden aylık asgari ücretin gelir ve damga vergisi tutarı mahsup edilerek vergi indirimi sağlanır.',
      },
    ],
  },
  zaman: {
    title: 'Zaman, İş Günü ve Takvim Hesaplama Rehberi',
    description:
      'Resmi tatiller, dini bayramlar, hafta sonları dikkate alınarak iki tarih arası net iş günü sayısı, vade tarihi ve süre hesaplamaları.',
    points: [
      {
        title: 'Net İş Günü Hesabı',
        text: 'Resmi ve dini tatiller otomatik olarak düşülerek gerçek iş günü sayısı belirlenir.',
      },
      {
        title: 'Vade ve Süre Ekleme',
        text: 'Belirli bir tarihe iş günü veya takvim günü ekleyerek bitiş tarihini kesin olarak tespit edin.',
      },
      {
        title: 'Saat Farkı ve Dönüşümler',
        text: 'Farklı saat dilimleri, şafak/gün doğumu ve astronomik zaman hesaplamalarını inceleyin.',
      },
    ],
    faqs: [
      {
        question: 'İş günü hesaplamasında resmi tatiller dahil ediliyor mu?',
        answer:
          'Evet, Türkiye Cumhuriyeti resmi tatil takvimi ve arife günleri sisteme entegredir ve hesaplamadan otomatik düşülür.',
      },
      {
        question: 'Yarım gün tatiller nasıl hesaplanır?',
        answer:
          '29 Ekim ve dini bayram arifeleri gibi yarım gün tatiller seçiminize göre yarım gün veya tam gün olarak hesaba katılır.',
      },
    ],
  },
};

export default function CategoryPage() {
  const [, routeParams] = useRoute('/kategori/:slug');
  const params = routeParams as { slug: string } | null;
  const slug = params?.slug;

  const { data: category, isLoading: categoryLoading } = useQuery<Category>({
    queryKey: slug ? [`/api/categories/${slug}`] : [],
    enabled: !!slug,
  });

  const { data: calculations, isLoading: calculationsLoading } = useQuery<Calculation[]>({
    queryKey: slug ? [`/api/calculations/category/${slug}`] : [],
    enabled: !!slug,
  });

  const { data: allCategories } = useCategories();

  const categoryIcon = categoryIcons[slug || ''] || Calculator;
  const categoryColor = categoryColors[slug || ''] || 'from-indigo-500 to-blue-500';
  const categoryGuide = slug ? CATEGORY_GUIDES[slug] : null;

  const popularCalcs = useMemo(() => {
    if (!calculations) return [];
    return [...calculations].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0)).slice(0, 5);
  }, [calculations]);

  const otherCategories = useMemo(() => {
    if (!allCategories) return [];
    return allCategories.filter((c) => c.slug !== slug).slice(0, 5);
  }, [allCategories, slug]);

  if (categoryLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="h-8 w-64 mb-4 bg-slate-200 rounded animate-pulse" />
          <div className="h-6 w-96 mb-8 bg-slate-200 rounded animate-pulse" />
          <CategoryCalculatorList isLoading={true} categoryName="" color="" icon={Calculator} />
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center">
            <Calculator className="h-12 w-12 text-slate-300" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Kategori Bulunamadı</h1>
          <p className="text-slate-500 mb-8">
            Aradığınız kategori mevcut değil veya kaldırılmış olabilir.
          </p>
          <Link href="/">
            <Button size="lg" className="bg-gradient-to-r from-violet-500 to-purple-600 text-white">
              Ana Sayfaya Dön
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <CalculatorSEO
        title={`${category.name} Hesaplama Araçları`}
        description={
          category.description ||
          `${category.name} kategorisindeki profesyonel finansal hesaplama araçları ile doğru ve güvenilir sonuçlar alın.`
        }
        keywords={[
          category.name.toLowerCase(),
          `${category.name.toLowerCase()} hesaplama`,
          'finansal hesaplama',
          'hesaplama araçları',
        ]}
        category={category.name}
        faq={categoryGuide?.faqs}
      />

      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <Breadcrumb
          items={[
            { name: 'Ana Sayfa', url: '/' },
            { name: category.name, url: `/kategori/${slug}` },
          ]}
          className="container mx-auto px-4 pt-6"
        />

        <CategoryHero
          name={category.name}
          description={category.description}
          color={categoryColor}
          slug={slug || ''}
          calculationCount={calculations?.length || 0}
        />

        <section className="pt-6 pb-24 sm:pt-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
              {/* Main Content */}
              <div className="lg:col-span-3">
                <div className="flex items-center gap-3 mb-8">
                  <div className={`p-3 bg-gradient-to-r ${categoryColor} rounded-xl shadow-lg`}>
                    <Calculator className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                      {category.name} Hesaplama Araçları
                    </h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      İhtiyacınıza uygun hesaplama aracını seçerek hemen başlayın
                    </p>
                  </div>
                  <Badge
                    className={`ml-auto bg-gradient-to-r ${categoryColor} text-white border-0 shadow-sm`}
                  >
                    {calculations?.length || 0} Araç
                  </Badge>
                </div>

                <CategoryCalculatorList
                  calculations={calculations}
                  isLoading={calculationsLoading}
                  categoryName={category.name}
                  color={categoryColor}
                  icon={categoryIcon}
                />

                {/* Rich Category Guide & FAQ Section for SEO */}
                {categoryGuide && (
                  <div className="mt-12 space-y-8">
                    {/* Informational Guide Card */}
                    <Card className="bg-white/90 backdrop-blur-xl border-slate-200/80 shadow-md rounded-2xl overflow-hidden">
                      <div className={`h-1.5 bg-gradient-to-r ${categoryColor}`} />
                      <CardContent className="p-6 sm:p-8 space-y-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`p-2.5 bg-gradient-to-br ${categoryColor} rounded-xl shadow-sm text-white`}
                          >
                            <BookOpen className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-slate-900">
                              {categoryGuide.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Profesyonel kullanım ve hesaplama standartları
                            </p>
                          </div>
                        </div>

                        <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                          {categoryGuide.description}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                          {categoryGuide.points.map((pt, i) => (
                            <div
                              key={i}
                              className="p-4 bg-slate-50/80 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors"
                            >
                              <div className="flex items-center gap-2 mb-1.5">
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                                <h4 className="text-sm font-semibold text-slate-900">{pt.title}</h4>
                              </div>
                              <p className="text-xs text-slate-600 leading-relaxed">{pt.text}</p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* FAQ Accordion Card */}
                    {categoryGuide.faqs.length > 0 && (
                      <Card className="bg-white/90 backdrop-blur-xl border-slate-200/80 shadow-md rounded-2xl overflow-hidden">
                        <CardContent className="p-6 sm:p-8">
                          <div className="flex items-center gap-3 mb-6">
                            <div
                              className={`p-2.5 bg-gradient-to-br ${categoryColor} rounded-xl shadow-sm text-white`}
                            >
                              <HelpCircle className="h-5 w-5" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-slate-900">
                                Sıkça Sorulan Sorular
                              </h3>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {category.name} hesaplamaları hakkında merak edilenler
                              </p>
                            </div>
                          </div>

                          <div className="space-y-4">
                            {categoryGuide.faqs.map((faq, idx) => (
                              <div
                                key={idx}
                                className="p-4 bg-slate-50/80 rounded-xl border border-slate-100/80"
                              >
                                <h4 className="text-sm sm:text-base font-semibold text-slate-900 mb-1.5 flex items-start gap-2">
                                  <span className="text-violet-600 font-bold">Q:</span>
                                  {faq.question}
                                </h4>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-5">
                                  {faq.answer}
                                </p>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1 space-y-6">
                {/* Popular Calculations */}
                <Card className="bg-white/90 backdrop-blur-xl border-slate-200 shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-4">
                    <h3 className="text-white font-bold flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Popüler Hesaplamalar
                    </h3>
                  </div>
                  <CardContent className="p-4 space-y-2">
                    {popularCalcs.length > 0 ? (
                      popularCalcs.map((calc: Calculation, index: number) => (
                        <Link
                          key={calc.id}
                          href={`/hesaplama/${calc.slug}`}
                          className="no-underline"
                        >
                          <div className="group flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow text-white font-bold">
                              {index + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium text-slate-900 line-clamp-2 leading-snug group-hover:text-violet-600 transition-colors no-underline">
                                {calc.title}
                              </h4>
                            </div>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500 text-center py-4">Henüz hesaplama yok</p>
                    )}
                  </CardContent>
                </Card>

                {/* Other Categories */}
                <Card className="bg-white/90 backdrop-blur-xl border-slate-200 shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-4">
                    <h3 className="text-white font-bold flex items-center gap-2">
                      <LayoutGrid className="h-5 w-5" />
                      Kategoriler
                    </h3>
                  </div>
                  <CardContent className="p-4 space-y-2">
                    {otherCategories.length > 0 ? (
                      otherCategories.map((cat: any) => {
                        const catColor = categoryColors[cat.slug] || 'from-indigo-500 to-blue-500';
                        return (
                          <Link
                            key={cat.id}
                            href={`/kategori/${cat.slug}`}
                            className="no-underline"
                          >
                            <div className="group flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                              <div
                                className={`flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br ${catColor} flex items-center justify-center shadow`}
                              >
                                <Calculator className="h-5 w-5 text-white" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-medium text-slate-900 leading-snug group-hover:text-violet-600 transition-colors no-underline">
                                  {cat.name}
                                </h4>
                              </div>
                            </div>
                          </Link>
                        );
                      })
                    ) : (
                      <p className="text-sm text-slate-500 text-center py-4">Kategori bulunamadı</p>
                    )}
                  </CardContent>
                </Card>

                {/* CTA */}
                <Card className="bg-gradient-to-br from-violet-600 to-purple-600 border-0 shadow-xl text-white overflow-hidden">
                  <CardContent className="p-5 relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="relative">
                      <h3 className="font-bold text-lg mb-2">Tüm Hesaplamalar</h3>
                      <p className="text-sm text-white/80 mb-4">
                        Diğer kategorilerdeki hesaplama araçlarını keşfedin.
                      </p>
                      <Link href="/hesaplamalar" className="no-underline">
                        <span className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-white text-violet-600 rounded-xl font-medium text-sm hover:bg-violet-50 transition-colors cursor-pointer shadow-lg">
                          Tümünü Gör
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </span>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
