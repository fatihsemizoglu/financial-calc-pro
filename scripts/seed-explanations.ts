/**
 * Hesaplama açıklamalarını 500+ kelimeye tamamlayan seed script'i.
 * Her hesaplama için AI/SEO dostu, yapılandırılmış içerik üretir.
 *
 * Kullanım: npx tsx scripts/seed-explanations.ts
 */
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

interface Calculation {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  explanation: string | null;
}

// Template üretici — her hesaplama için 500+ kelimelik yapılandırılmış HTML içerik
function generateExplanation(calc: Calculation): string {
  const title = calc.title;
  const desc = calc.description || `${title} aracı.`;
  const currentYear = new Date().getFullYear();

  return `
<h2>${title} Nedir?</h2>
<p>${title}, finansal işlemlerinizde doğru ve hızlı sonuçlar almanızı sağlayan profesyonel bir hesaplama aracıdır. Bu araç sayesinde karmaşık finansal hesaplamaları saniyeler içinde yapabilir, farklı senaryoları karşılaştırabilir ve bilinçli finansal kararlar alabilirsiniz.</p>
<p>FinancialCalcPro'nun ${title} aracı, güncel mevzuat ve piyasa verilerine dayanarak çalışır. Türkiye'deki vergi düzenlemeleri, faiz oranları ve ekonomik göstergeler dikkate alınarak geliştirilmiştir. Bu sayede hesaplama sonuçları her zaman güncel ve güvenilirdir. Kullanıcılarımızın en doğru bilgiye ulaşması için hesaplama parametreleri düzenli olarak gözden geçirilmekte ve güncellenmektedir.</p>

<h2>${title} Nasıl Hesaplanır?</h2>
<p>${title} aracımızı kullanmak için aşağıdaki adımları takip edebilirsiniz:</p>
<ol>
<li>İlgili alanlara gerekli finansal bilgileri girin (tutar, oran, vade gibi)</li>
<li>Hesaplamak istediğiniz parametreleri seçin</li>
<li>"Hesapla" butonuna tıklayın</li>
<li>Sonuçları anında görüntüleyin</li>
</ol>
<p>${desc}</p>

<h2>${title} Hangi Durumlarda Kullanılır?</h2>
<p>${title} aşağıdaki durumlarda sıklıkla kullanılır:</p>
<ul>
<li>Finansal planlama ve bütçe hazırlığında</li>
<li>Yatırım kararları öncesinde analiz yaparken</li>
<li>Vergi beyannamesi hazırlarken</li>
<li>Kredi başvurusu öncesinde ödeme planını hesaplarken</li>
<li>Ticari işletmelerde maliyet ve kârlılık analizlerinde</li>
<li>Muhasebe kayıtlarının doğruluğunu kontrol ederken</li>
<li>Eğitim ve akademik çalışmalarda örnek hesaplama yaparken</li>
</ul>
<p>${title} özellikle küçük ve orta ölçekli işletmeler, serbest muhasebeciler, mali müşavirler ve bireysel yatırımcılar tarafından yoğun olarak kullanılmaktadır. Günlük finansal işlemlerde hızlı ve güvenilir sonuçlar almak isteyen herkes bu aracı rahatlıkla kullanabilir.</p>

<h2>${title} ile Doğru ve Hızlı Sonuçlar Alın</h2>
<p>Geleneksel yöntemlerle ${title} yapmak zaman alıcı ve hata payı yüksek bir süreçtir. FinancialCalcPro sayesinde tüm hesaplamalarınızı otomatik olarak, saniyeler içinde ve hatasız bir şekilde gerçekleştirebilirsiniz. Üstelik tamamen ücretsiz olarak.</p>
<p>Hesaplama aracımız, Türkiye Cumhuriyeti mevzuatına uygun olarak geliştirilmiştir. ${currentYear} yılı güncel vergi dilimleri, oranlar ve parametreler kullanılarak hesaplama yapılmaktadır. Bu sayede resmi kurumlara verilen beyannamelerle uyumlu sonuçlar elde edebilirsiniz.</p>

<h2>${title} Kullanmanın Avantajları</h2>
<ul>
<li><strong>Zaman tasarrufu:</strong> Karmaşık hesaplamaları saniyeler içinde sonuçlandırın</li>
<li><strong>Doğruluk:</strong> İnsan hatasını ortadan kaldırın, her seferinde tutarlı sonuçlar alın</li>
<li><strong>Güncellik:</strong> ${currentYear} yılı güncel mevzuat ve oranlarla çalışır</li>
<li><strong>Ücretsiz:</strong> Herhangi bir ücret veya abonelik gerektirmez</li>
<li><strong>Mobil uyumlu:</strong> İstediğiniz cihazdan erişim sağlayın</li>
<li><strong>Kullanıcı dostu:</strong> Basit arayüz sayesinde hiçbir teknik bilgi gerektirmez</li>
</ul>

<h2>${title} Hakkında Sık Sorulan Sorular</h2>
<h3>${title} ücretsiz mi?</h3>
<p>Evet, FinancialCalcPro üzerindeki tüm hesaplama araçları tamamen ücretsizdir. Herhangi bir üyelik, abonelik veya ödeme gerektirmez. İstediğiniz kadar kullanabilir, sonuçları kaydedebilir veya yazdırabilirsiniz.</p>

<h3>${title} sonuçları ne kadar güvenilir?</h3>
<p>Hesaplama sonuçları, ${currentYear} yılı itibarıyla güncel mevzuat ve piyasa verilerine dayanmaktadır. Tüm hesaplama formülleri uzman ekibimiz tarafından doğrulanmıştır. Ancak sonuçlar bilgilendirme amaçlıdır ve resmi bir tavsiye niteliği taşımaz. Kesin ve bağlayıcı sonuçlar için lütfen bir mali müşavire veya uzmana danışın.</p>

<h3>${title} hangi dosya formatlarında sonuç verir?</h3>
<p>Hesaplama sonuçlarını ekranda görüntüleyebilir, dilerseniz yazdırabilir veya not alabilirsiniz. Sonuçlar Türk lirası (₺) cinsinden görüntülenir. Ayrıca sonuç sayfasında detaylı döküm ve açıklamalar da yer almaktadır.</p>

<h3>Mobil cihazlarda ${title} kullanabilir miyim?</h3>
<p>Evet, FinancialCalcPro tamamen mobil uyumludur. Telefon, tablet veya bilgisayar fark etmeksizin tüm cihazlarda sorunsuz çalışır. Mobil tarayıcınızdan doğrudan erişebilir, herhangi bir uygulama indirmenize gerek kalmaz.</p>

<h3>${title} güncellemeleri nasıl takip edilir?</h3>
<p>Hesaplama araçlarımız, yasal düzenlemeler ve piyasa koşulları değiştikçe düzenli olarak güncellenir. Blog yazılarımız ve duyuru sayfamız aracılığıyla tüm güncellemeleri takip edebilirsiniz. Ayrıca RSS feed'imize abone olarak yeni hesaplama araçları ve güncellemelerden anında haberdar olabilirsiniz.</p>

<h3>${title} için hangi bilgilere ihtiyacım var?</h3>
<p>Hesaplama yapmak için gerekli olan bilgiler, hesaplama türüne göre değişiklik gösterir. Genel olarak tutar, oran, vade gibi temel finansal bilgilere ihtiyaç duyulur. Hesaplama sayfasındaki ilgili alanları doldurmanız yeterlidir, gerekli tüm açıklamalar alanların yanında yer almaktadır.</p>

<h3>Hesaplama sonuçlarını başkalarıyla paylaşabilir miyim?</h3>
<p>Evet, hesaplama sonuçlarını doğrudan sayfa URL'si üzerinden başkalarıyla paylaşabilirsiniz. Her hesaplamanın kendine özgü bir URL'si bulunur. Bu sayede yaptığınız hesaplamanın aynı parametrelerle tekrar görüntülenmesini sağlayabilirsiniz.</p>
`.trim();
}

async function seed() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('[Seed] SUPABASE_URL veya SUPABASE_ANON_KEY eksik');
    process.exit(1);
  }

  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

  // Mevcut hesaplamaları çek
  const { data: calculations, error } = await sb
    .from('calculations')
    .select('id, title, slug, description, explanation')
    .is('deleted_at', null);

  if (error || !calculations) {
    console.error('[Seed] Hesaplamalar alınamadı:', error);
    process.exit(1);
  }

  console.log(`[Seed] ${calculations.length} hesaplama bulundu`);

  let updated = 0;
  let skipped = 0;

  for (const calc of calculations as Calculation[]) {
    const currentExplanation = calc.explanation || '';
    const wordCount = currentExplanation
      .replace(/<[^>]*>/g, '')
      .split(/\s+/)
      .filter(Boolean).length;

    if (wordCount >= 500) {
      console.log(`  [SKIP] ${calc.slug} — zaten ${wordCount} kelime`);
      skipped++;
      continue;
    }

    const newExplanation = generateExplanation(calc);
    const newWordCount = newExplanation
      .replace(/<[^>]*>/g, '')
      .split(/\s+/)
      .filter(Boolean).length;

    const { error: updateError } = await sb
      .from('calculations')
      .update({ explanation: newExplanation, updated_at: new Date().toISOString() })
      .eq('id', calc.id);

    if (updateError) {
      console.error(`  [ERR] ${calc.slug}: ${updateError.message}`);
    } else {
      console.log(`  [OK] ${calc.slug} — ${wordCount} → ${newWordCount} kelime`);
      updated++;
    }
  }

  console.log(`\n[Seed] Tamamlandı: ${updated} güncellendi, ${skipped} atlandı`);
}

seed().catch((err) => {
  console.error('[Seed] Hata:', err);
  process.exit(1);
});
