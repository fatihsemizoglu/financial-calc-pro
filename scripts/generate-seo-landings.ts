/**
 * Programmatik SEO landing sayfası üretici.
 *
 * Popüler hesaplayıcılar × yaygın parametre kombinasyonlarından
 * `seo_landing_pages` satırları üretir (upsert — tekrar çalıştırılabilir).
 *
 * Kullanım:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npx tsx scripts/generate-seo-landings.ts
 */
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gereklidir.');
  process.exit(1);
}
const sb = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

interface LandingTemplate {
  calculationSlug: string;
  /** Her kombinasyon için girdi setleri üreten fonksiyon */
  variants: Array<{
    slug: string;
    title: string;
    metaDescription: string;
    inputs: Record<string, string>;
    intro: string;
    faq?: Array<{ question: string; answer: string }>;
  }>;
}

const trFormat = (n: number) => n.toLocaleString('tr-TR');

const templates: LandingTemplate[] = [
  {
    // Gerçek production slug'ı (canlı /api/calculations listesinden doğrulandı)
    calculationSlug: 'kredi-hesaplama-araci-2026-guncel',
    variants: [50_000, 100_000, 250_000, 500_000].flatMap((tutar) =>
      [12, 24, 36, 48, 60].map((vade) => ({
        slug: `${tutar}-tl-kredi-${vade}-ay-taksit-hesaplama`,
        title: `${trFormat(tutar)} TL Kredi ${vade} Ay Taksit Hesaplama`,
        metaDescription: `${trFormat(tutar)} TL kredinin ${vade} ay vadeli aylık taksit ve toplam geri ödeme tutarını güncel faiz oranlarıyla anında hesaplayın.`,
        inputs: { tutar: String(tutar), vade: String(vade) },
        intro: `${trFormat(tutar)} TL tutarındaki bir kredinin ${vade} ay vadeli taksit planı; kullanılan faiz oranına, ödeme periyoduna ve vergilere göre değişir. Aşağıdaki hesaplayıcıda faiz oranını güncelleyerek size özel taksit tutarını anında görebilirsiniz.`,
        faq: [
          {
            question: `${trFormat(tutar)} TL kredinin ${vade} ay vadede taksiti ne kadar?`,
            answer:
              'Taksit tutarı; kredi tutarı, aylık faiz oranı ve vadeye göre hesaplanır. Yukarıdaki hesaplayıcıda güncel faiz oranı ile anında görebilirsiniz.',
          },
          {
            question: `${vade} ay vade kredi için avantajlı mı?`,
            answer:
              'Uzun vade aylık taksiti düşürür ancak toplam faiz maliyetini artırır. Bütçenize en uygun vadeyi toplam geri ödeme tutarıyla birlikte değerlendirmelisiniz.',
          },
        ],
      })),
    ),
  },
  // NOT: KDV şablonu geçici olarak kaldırıldı — canlıda 'kdv-hesaplama'
  // slug'lı bir standart hesaplayıcı yok. Standart bir KDV hesaplayıcı
  // eklendiğinde (slug ile) bu şablon geri getirilebilir.
  /*
  {
    calculationSlug: 'kdv-hesaplama',
    variants: [1_000, 10_000, 100_000].flatMap((tutar) =>
      [1, 10, 20].map((oran) => ({
        slug: `${trFormat(tutar).replace(/\./g, '')}-tl-kdv-${oran}-hesaplama`,
        title: `${trFormat(tutar)} TL × %${oran} KDV Hesaplama`,
        metaDescription: `${trFormat(tutar)} TL tutarının %${oran} KDV dahil/hariç tutarını anında hesaplayın. KDV matrahı, vergi ve toplam tutar tablosu.`,
        inputs: { tutar: String(tutar), oran: String(oran) },
        intro: `${trFormat(tutar)} TL tutarındaki bir işlem için %${oran} KDV oranı uygulandığında hesaplanan vergi, matrah ve toplam tutar aşağıdaki hesaplayıcı ile anında görüntülenebilir. Türkiye'de genel KDV oranı %20, indirimli oranlar %10 ve %1'dir.`,
        faq: [
          {
            question: `%${oran} KDV ne zaman uygulanır?`,
            answer:
              'KDV oranları teslimin türüne göre değişir; genel oran %20, gıda ve bazı hizmetlerde %10, temel gıda maddelerinde %1 gibi indirimli oranlar uygulanır.',
          },
        ],
      })),
    ),
  },
  */
];

async function main() {
  let created = 0;
  let skipped = 0;
  for (const template of templates) {
    const { data: calc } = await sb
      .from('calculations')
      .select('id, title')
      .eq('slug', template.calculationSlug)
      .eq('is_active', true)
      .maybeSingle();
    if (!calc) {
      console.warn(`⏭️  Hesaplama bulunamadı, atlanıyor: ${template.calculationSlug}`);
      skipped += template.variants.length;
      continue;
    }
    for (const v of template.variants) {
      const { error } = await sb.from('seo_landing_pages').upsert(
        {
          slug: v.slug,
          title: v.title,
          meta_title: `${v.title} | FinancialCalcPro`,
          meta_description: v.metaDescription,
          intro: v.intro,
          calculation_id: calc.id,
          default_inputs: v.inputs,
          faq: v.faq ?? null,
          is_active: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'slug' },
      );
      if (error) {
        console.error(`❌ ${v.slug}:`, error.message);
      } else {
        created++;
        console.log(`✅ ${v.slug}`);
      }
    }
  }
  console.log(`\nBitti: ${created} landing upsert edildi, ${skipped} atlandı.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
