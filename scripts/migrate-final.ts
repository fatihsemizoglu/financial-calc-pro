/**
 * Final MySQL to Supabase Migration Script
 * Handles existing data, missing columns, and all tables
 */

import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || '',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

// ============================================================
// STEP 1: Get existing category IDs by slug
// ============================================================
async function getCategoryMap(): Promise<Record<string, string>> {
  const { data } = await supabase.from('categories').select('id, slug');
  const map: Record<string, string> = {};
  if (data) data.forEach((c) => (map[c.slug] = c.id));
  return map;
}

// ============================================================
// STEP 2: Migrate blog posts (update existing, insert new)
// ============================================================
async function migrateBlogPosts() {
  console.log('\n📝 Migrating blog posts...');

  const posts = [
    {
      id: '1a09bcee-fb12-4f66-9073-1732156bb0f8',
      title: 'Fazla Mesai Ücreti Hesaplama',
      slug: 'fazla-mesai-ucreti-hesaplama',
      excerpt: '"fazla mesai hesaplamaları net ücret üzerinden mi?"',
      content:
        '<p>Okurumuz Canan Can, "fazla mesai hesaplamaları net ücret üzerinden mi, yoksa brüt ücret üzerinden mi yapılmalıdır?" diyor.</p><p>Fazla çalışma veya bilinen adıyla fazla mesai işçi-işveren arasındaki en önemli anlaşmazlıklardan birisidir.</p>',
      featured_image:
        'https://hazarhukuk.com.tr/wp-content/uploads/2022/06/FAZLA-CALISMA-MESAI-HAKKINDA-BILINMESI-GEREKENLER.jpg',
      author: 'Admin',
      tags: '',
      category: 'Muhasebe',
      category_slug: 'muhasebe',
      published: true,
      created_at: '2026-01-29 01:46:51',
      updated_at: '2026-02-14 23:37:34',
    },
    {
      id: '3233d8c5-7414-4622-88ff-75136af9edfd',
      title: 'Fazla Çalışma Ücreti Nedir?',
      slug: 'fazla-calisma-ucreti-nedir',
      excerpt: 'Fazla Çalışma Ücreti Nedir?',
      content:
        '<h2>Fazla Çalışma Ücreti Nedir?</h2><p>Çalışma süresi İş Kanunu kapsamında haftada en çok kırkbeş saattir. Aksi kararlaştırılmamışsa bu süre, işyerlerinde haftanın çalışılan günlerine eşit ölçüde bölünerek uygulanır.</p>',
      featured_image: 'https://www.akademikplatform.com.tr/images/mesai-hesaplama.jpg',
      author: 'Admin',
      tags: '',
      seo_title: 'Fazla Çalışma Ücreti Nedir?',
      seo_keywords: 'çalışma, fazla, mesai, ücreti',
      keywords: 'çalışma, fazla, mesai, ücreti',
      category: 'Muhasebe',
      category_slug: 'muhasebe',
      published: true,
      created_at: '2026-02-25 15:38:29',
      updated_at: '2026-02-25 15:38:29',
    },
    {
      id: '69503a62-dc7d-495d-851d-b99e74ae9bfb',
      title: '2026 Yılında Şirket Kurma Rehberi',
      slug: '2026-yilinda-sirket-kurma-rehberi',
      excerpt: '(Şirket Türleri, Vergiler)',
      content:
        '<p>2026 yılı geçmiş yıllara göre şirket kurmak için çok daha avantajlı bir yıl.</p>',
      featured_image:
        'https://img.iienstitu.com/assets/blog/tr/sirket-kurmak-icin-neler-gereklidir/seo/387882e82f8c994f928eb3f2c8fbefd6e079954b.jpg',
      author: 'Admin',
      tags: '',
      category: 'Muhasebe',
      category_slug: 'muhasebe',
      published: true,
      created_at: '2026-01-29 01:40:32',
      updated_at: '2026-02-18 13:01:56',
    },
    {
      id: '83d5861d-2664-4631-a7e5-e0ee3e7b29a3',
      title: '2026 Asgari Ücret İşverene Maliyeti',
      slug: '2026-asgari-ucret-isverene-maliyeti-ne-kadar-guncel-hesaplama',
      excerpt: '2026 asgari ücret işverene maliyeti.',
      content:
        '<h1>2026 Asgari Ücret İşverene Maliyeti Ne Kadar?</h1><p>2026 asgari ücret işverene maliyeti hesaplama.</p>',
      featured_image:
        'https://www.csgb.gov.tr/Media/xizartxl/2025-y%C4%B1l%C4%B1-asgari-%C3%BCcreti-belirlendi-1.jpeg',
      author: 'Admin',
      tags: '',
      keywords: 'ücret, asgari, 2026, maliyeti',
      category: 'Muhasebe',
      category_slug: 'muhasebe',
      published: true,
      created_at: '2026-02-12 20:56:56',
      updated_at: '2026-02-14 11:52:20',
    },
    {
      id: 'a7438d7b-6ff6-4c54-847c-b37f9e4db3ab',
      title: '2026 Yılı İşsizlik Ödeneği Tutarları',
      slug: '2026-yili-issizlik-odenegi-tutarlari',
      excerpt: 'İşsizlik ödeneği tutarları.',
      content:
        '<p>Çalışma hayatında bireylerin karşılaşabileceği önemli risklerin başında işsizlik riski gelmektedir.</p>',
      featured_image: 'https://www.aybukeozdag.com.tr/public/uploads/news-56.png',
      author: 'Admin',
      tags: '',
      category: 'Muhasebe',
      category_slug: 'muhasebe',
      published: true,
      created_at: '2026-01-29 01:43:52',
      updated_at: '2026-02-14 11:53:32',
    },
    {
      id: 'ed63c5b6-cfcd-4581-9d5d-398bb002fca0',
      title: '2026 Optimum Huzur Hakkı ve Kar Dağıtım Tutarı',
      slug: '2026-yili-optimum-huzur-hakki-ve-kar-dagitim-tutari-ne-kadar',
      excerpt: 'Huzur hakkı ve kar dağıtım tutarı.',
      content:
        '<p>İster huzur hakkı alın ister kar dağıtın bu noktada bir vergisel maliyete katlanmak zorunlu.</p>',
      featured_image:
        'https://media.licdn.com/dms/image/v2/C5612AQHmx0yfloKxCQ/article-cover_image-shrink_600_2000/0/1537923320328',
      author: 'Admin',
      tags: '',
      category: 'Muhasebe',
      category_slug: 'muhasebe',
      published: true,
      created_at: '2026-01-29 01:42:08',
      updated_at: '2026-02-14 11:53:54',
    },
  ];

  for (const post of posts) {
    // Check if exists
    const { data: existing } = await supabase
      .from('blog_posts')
      .select('id')
      .eq('slug', post.slug)
      .single();

    if (existing) {
      // Update existing
      const { error } = await supabase.from('blog_posts').update(post).eq('id', existing.id);
      if (error) console.error(`  ❌ Update ${post.slug}: ${error.message.substring(0, 100)}`);
      else console.log(`  ✅ Updated: ${post.title.substring(0, 50)}`);
    } else {
      // Insert new
      const { error } = await supabase.from('blog_posts').insert(post);
      if (error) console.error(`  ❌ Insert ${post.slug}: ${error.message.substring(0, 100)}`);
      else console.log(`  ✅ Inserted: ${post.title.substring(0, 50)}`);
    }
  }
}

// ============================================================
// STEP 3: Migrate calculations (update existing, insert new)
// ============================================================
async function migrateCalculations(categoryMap: Record<string, string>) {
  console.log('\n🧮 Migrating calculations...');

  const calculations = [
    {
      id: '00d0e563-ea9c-40dc-a361-f976eab36498',
      category_id: categoryMap['finans'],
      title: 'Akaryakıt İstasyonu Kar/Zarar Tablosu',
      slug: 'akaryakit-istasyonu-karzarar-tablosu',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-30 02:36:26',
      updated_at: '2026-02-24 20:04:53',
    },
    {
      id: '172dd26f-3ab1-4818-9a1b-d2efd9d3e3d1',
      category_id: categoryMap['saglik'],
      title: 'İdeal Kilo Hesaplama',
      slug: 'ideal-kilo-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-30 03:44:05',
      updated_at: '2026-02-24 21:56:03',
    },
    {
      id: '17d8291b-a515-4634-8fc0-82c19556c8f1',
      category_id: categoryMap['finans'],
      title: 'Mevduat Faizi Hesaplama',
      slug: 'mevduat-faizi-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-03-01 13:30:18',
      updated_at: '2026-03-01 13:32:27',
    },
    {
      id: '2c1e24b5-e6e7-41bf-808a-84af906753ae',
      category_id: categoryMap['muhasebe'],
      title: 'Fazla Mesai Hesaplama',
      slug: 'fazla-mesai-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-30 03:36:48',
      updated_at: '2026-02-25 15:38:45',
    },
    {
      id: '3c11dfb8-378b-40b1-a53e-894ecde3ff33',
      category_id: categoryMap['muhasebe'],
      title: 'KDV Tevkifat Hesaplama',
      slug: 'kdv-tevkifat-hesaplama',
      description: null,
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-30 03:41:00',
      updated_at: '2026-02-24 20:04:53',
    },
    {
      id: '5f50a68d-a450-4814-ad5c-95a34e3662c2',
      category_id: categoryMap['muhasebe'],
      title: 'KDV Hesaplama',
      slug: 'kdv-hesaplama',
      description: 'KDV hesaplama aracı',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-28 00:37:49',
      updated_at: '2026-01-30 02:34:55',
    },
    {
      id: '66e26ac5-411d-4007-9200-2f989b8acc48',
      category_id: categoryMap['finans'],
      title: 'Gelişmiş Yakıt Hesaplayıcı',
      slug: 'gelismis-yakit-hesaplayici',
      description: null,
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-30 02:51:56',
      updated_at: '2026-01-30 02:51:56',
    },
    {
      id: '7957e60f-3b9e-4522-91e5-55837bade890',
      category_id: categoryMap['muhasebe'],
      title: 'İşsizlik Maaşı Hesaplama',
      slug: 'issizlik-maasi-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-30 03:12:29',
      updated_at: '2026-02-25 15:40:09',
    },
    {
      id: '948566bd-55e9-4073-878e-f6cf73615760',
      category_id: categoryMap['muhasebe'],
      title: 'Serbest Meslek Makbuzu Hesaplama',
      slug: 'serbest-meslek-makbuzu-hesaplama',
      description: null,
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-30 02:59:15',
      updated_at: '2026-01-30 02:59:15',
    },
    {
      id: '9f0bd53d-3eb0-4e8e-8e8b-38fcca48dec6',
      category_id: categoryMap['finans'],
      title: 'Sigara Maliyeti Hesaplama',
      slug: 'sigara-maliyeti-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-30 03:41:38',
      updated_at: '2026-02-25 15:21:01',
    },
    {
      id: 'a42a8e9a-88d4-4802-adaa-6135408b9d6a',
      category_id: categoryMap['muhasebe'],
      title: 'Kıdem ve İhbar Tazminatı Hesaplama',
      slug: 'kidem-ve-ihbar-tazminati-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-29 02:48:08',
      updated_at: '2026-01-30 03:30:10',
    },
    {
      id: 'b7b7e885-a62b-40f4-9572-8b2ecb07fc9a',
      category_id: categoryMap['finans'],
      title: 'Kar Hesaplama',
      slug: 'kar-hesaplama',
      description: null,
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-29 13:27:52',
      updated_at: '2026-01-29 13:27:52',
    },
    {
      id: 'ca3b9c8c-dbea-47c6-9556-9d49492be51d',
      category_id: categoryMap['muhasebe'],
      title: 'Doğum İzni Hesaplama',
      slug: 'dogum-izni-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-30 03:40:29',
      updated_at: '2026-02-24 21:57:10',
    },
    {
      id: 'e71c6609-d55b-42df-af43-67cb7ff7cd1f',
      category_id: categoryMap['muhasebe'],
      title: '7194 Sayılı Kanun Akaryakıt Gider Hesaplama',
      slug: '7194-sayili-kanun-akaryakit-gider-hesaplama-araci',
      description: 'Akaryakıt gider kısıtlaması hesaplama.',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-01-29 02:44:03',
      updated_at: '2026-01-30 03:01:45',
    },
    {
      id: '607d9be1-377b-4c45-8459-cf0ff54adac6',
      category_id: categoryMap['muhasebe'],
      title: 'Aylık Başa Baş Analizi',
      slug: 'aylik-basa-bas-analiz',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '2126af98-2c98-44d2-b5c7-81aaead90533',
      category_id: categoryMap['muhasebe'],
      title: 'Aylık Finansal Analiz',
      slug: 'aylik-finansal-analiz',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '6171b991-8278-4858-9d27-1fe080c784cf',
      category_id: categoryMap['muhasebe'],
      title: 'Beyanname Çevirici Pro',
      slug: 'beyanname-cevirici-pro',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: 'e34f1d84-b474-423a-9bc8-a73453f42d34',
      category_id: categoryMap['muhasebe'],
      title: 'Beyanname Dönüştürücü',
      slug: 'beyanname-donusturucu',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '472bcba7-d3a1-4e16-88de-4c2757a24411',
      category_id: categoryMap['muhasebe'],
      title: 'Fin‑Vex Pro Finansal KPI Analizi',
      slug: 'fin-vex-pro',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '830bd90f-2d9f-477e-8ecb-d3fb1f593453',
      category_id: categoryMap['muhasebe'],
      title: 'Finansal Analiz Hepsi Bir Arada',
      slug: 'finansal-analiz-hepsi-bir-arada',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: 'dfea26ca-64b7-4801-b30f-c26e922f6db6',
      category_id: categoryMap['muhasebe'],
      title: 'Geçici Vergi Kontrol',
      slug: 'gecici-vergi-kontrol',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '9a75e73a-49d6-47cb-a7eb-9c1c8c1ce1f7',
      category_id: categoryMap['finans'],
      title: 'İBKB Döviz Çevirim Hesaplama',
      slug: 'ibkb-doviz-cevirim-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '4d35341a-37d2-4b4c-ba0b-022a48e56b9f',
      category_id: categoryMap['muhasebe'],
      title: 'İşsizlik Ödeneği Hesaplama',
      slug: 'issizlik-odenegi-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: 'af97649d-8ff6-44b3-ba3e-b677290c4acd',
      category_id: categoryMap['muhasebe'],
      title: 'Konsolide Raporlama',
      slug: 'konsolide-raporlama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: 'bd94e1be-5c73-4947-9029-7319d571faba',
      category_id: categoryMap['muhasebe'],
      title: 'Muavin Çevirici Pro',
      slug: 'muavin-cevirici-pro',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '2c780b59-24dc-4c88-9f7a-07d58b37a548',
      category_id: categoryMap['muhasebe'],
      title: 'Muavin Dönüştürücü',
      slug: 'muavin-donusturucu',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '68d303ac-b8bb-486b-89f0-8ce62d85edfa',
      category_id: categoryMap['muhasebe'],
      title: 'Muhtasar SGK BDP TXT',
      slug: 'muhtasar-sgk-bdp-txt',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: 'db92e385-593d-4caa-bee7-00694eff0508',
      category_id: categoryMap['muhasebe'],
      title: 'Otomatik Amortisman Hesaplama',
      slug: 'otomatik-amortisman-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: 'd868dafb-2abc-407f-867c-5fc3e73187cc',
      category_id: categoryMap['muhasebe'],
      title: 'Serbest Meslek Makbuzu Hesaplama',
      slug: 'serbest-meslek-makbuzu',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '710c0a5f-95d7-41b4-912b-c85cb12531ef',
      category_id: categoryMap['muhasebe'],
      title: 'SGK Asgari İşçilik Hesaplama',
      slug: 'sgk-asgari-iscilik-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: 'f8b21fa9-e87f-4bd8-883d-429f1826df27',
      category_id: categoryMap['finans'],
      title: 'Smart Lodge Budget',
      slug: 'smart-lodge-budget',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '0578e390-75f0-444e-aac0-496dc022d60c',
      category_id: categoryMap['muhasebe'],
      title: 'Teknokent Kazanç İstisnası',
      slug: 'teknokent-kazanc-istisnasi',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '4d39af38-db5c-4754-931b-6e01d57b3f6e',
      category_id: categoryMap['muhasebe'],
      title: 'Vergi Denetim Checklist ve TODO',
      slug: 'vergi-denetim-checklist-todo',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '68b8bc99-03a7-4d5e-a2c5-ee6a36155cd5',
      category_id: categoryMap['muhasebe'],
      title: 'Vergi Denetimleri Oransal Analiz',
      slug: 'vergi-denetimleri-oransal-analiz',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: 'e1d18e96-8521-40a7-b420-7ee248571cc1',
      category_id: categoryMap['muhasebe'],
      title: 'Vergisel Analiz ve TODO List',
      slug: 'vergisel-analiz-todo',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '61ecba69-c5bf-4a47-a9a7-d0e238092cfe',
      category_id: categoryMap['muhasebe'],
      title: 'Yıllık Bütçe Hesaplama',
      slug: 'yillik-butce-hesaplama',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '5d7f1273-d609-45bf-b93c-a1476d6c974d',
      category_id: categoryMap['muhasebe'],
      title: 'Yıllık Finansal Analiz',
      slug: 'yillik-finansal-analiz',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
    {
      id: '2e6132cd-c056-4e09-aecf-baabea5ba873',
      category_id: categoryMap['muhasebe'],
      title: 'YMM Ofis Sözleşme ve Rapor Takip',
      slug: 'ymm-ofis-sozlesme-takip',
      description: '',
      calculation_type: 'custom_html',
      formula: '{}',
      fields: '[]',
      sort_order: 0,
      created_at: '2026-07-12 12:00:00',
      updated_at: '2026-07-12 12:00:00',
    },
  ];

  for (const calc of calculations) {
    const { data: existing } = await supabase
      .from('calculations')
      .select('id')
      .eq('slug', calc.slug)
      .single();

    if (existing) {
      const { error } = await supabase.from('calculations').update(calc).eq('id', existing.id);
      if (error) console.error(`  ❌ Update ${calc.slug}: ${error.message.substring(0, 100)}`);
      else console.log(`  ✅ Updated: ${calc.title.substring(0, 50)}`);
    } else {
      const { error } = await supabase.from('calculations').insert(calc);
      if (error) console.error(`  ❌ Insert ${calc.slug}: ${error.message.substring(0, 100)}`);
      else console.log(`  ✅ Inserted: ${calc.title.substring(0, 50)}`);
    }
  }
}

// ============================================================
// STEP 4: Migrate comments
// ============================================================
async function migrateComments() {
  console.log('\n💬 Migrating comments...');

  const comments = [
    {
      id: '4cf913d3-9dce-48e4-9ff6-655024307bf4',
      blog_post_id: '83d5861d-2664-4631-a7e5-e0ee3e7b29a3',
      name: 'olcayto çağatay kazım',
      email: 'f.semizoglu@hotmail.com',
      content: '11111111111111111111111111111',
      approved: false,
      created_at: '2026-02-24 16:11:11',
    },
    {
      id: '7fd11eb7-8406-4603-ade1-8511edb465cf',
      blog_post_id: '83d5861d-2664-4631-a7e5-e0ee3e7b29a3',
      name: 'Test User',
      email: 'test@example.com',
      content: 'Test comment with captcha',
      approved: false,
      created_at: '2026-02-24 17:03:14',
    },
  ];

  for (const comment of comments) {
    const { error } = await supabase.from('comments').upsert(comment, { onConflict: 'id' });
    if (error) console.error(`  ❌ ${error.message.substring(0, 100)}`);
    else console.log(`  ✅ ${comment.name}`);
  }
}

// ============================================================
// STEP 5: Update site settings
// ============================================================
async function updateSiteSettings() {
  console.log('\n⚙️ Updating site settings...');

  const data = {
    site_name: 'FinancialCalcPro',
    site_slogan: '',
    site_description: 'Finansal hesaplamalarınız için en kapsamlı hesaplama araçları',
    logo: 'https://upload.wikimedia.org/wikipedia/tr/thumb/8/85/Apple_Hesap_makinesi_Calculator-icon.png/500px-Apple_Hesap_makinesi_Calculator-icon.png',
    contact_email: 'fatihsemizoglu@gmail.com',
    contact_phone: '+90532 291 52 55',
    contact_address: 'İstiklal Mah.874.Sok No:23 A blok Daire:2 Atakum',
    social_facebook: 'https://www.facebook.com/FatihSemizoglu/',
    social_twitter: 'https://x.com/Fatihs55',
    social_linkedin: 'https://tr.linkedin.com/in/fatih-semizo%C4%9Flu-563a6741',
    social_instagram: 'https://www.instagram.com/semizoglu.fatih/',
    social_youtube: 'https://www.youtube.com/@fatihsemizoglu',
    about_text: 'FinancialCalcPro, tüm hesaplama ihtiyaçlarınız için kapsamlı bir platform sunar.',
    footer_text: '© 2026 FinancialCalcPro. Tüm hakları saklıdır.',
    site_language: 'tr',
    site_timezone: 'Europe/Istanbul',
    updated_at: new Date().toISOString(),
  };

  const { data: existing } = await supabase.from('site_settings').select('id').limit(1).single();
  if (existing) {
    await supabase.from('site_settings').update(data).eq('id', existing.id);
    console.log('  ✅ Updated');
  } else {
    await supabase.from('site_settings').insert({ id: crypto.randomUUID(), ...data });
    console.log('  ✅ Created');
  }
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log('🚀 Final Migration starting...\n');

  const { error } = await supabase.from('categories').select('id').limit(1);
  if (error) {
    console.error('❌ Connection failed:', error.message);
    process.exit(1);
  }
  console.log('✅ Connected to Supabase');

  const categoryMap = await getCategoryMap();
  console.log('📂 Category map:', categoryMap);

  await migrateBlogPosts();
  await migrateCalculations(categoryMap);
  await migrateComments();
  await updateSiteSettings();

  console.log('\n✅ Final migration complete!');
  console.log('\n📊 Final counts:');

  const tables = ['categories', 'blog_posts', 'calculations', 'comments', 'site_settings'];
  for (const table of tables) {
    const { count } = await supabase.from(table).select('*', { count: 'exact', head: true });
    console.log(`   ${table}: ${count || 0} rows`);
  }
}

main().catch(console.error);
