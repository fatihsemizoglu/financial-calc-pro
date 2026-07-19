/**
 * Seed script: Archive'deki bağımsız HTML hesaplama dosyalarını
 * veritabanına custom_html olarak ekler.
 *
 * Kullanım: npx tsx scripts/seed-custom-html-calculators.ts
 */
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load .env
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gerekli');
  process.exit(1);
}

const sb = createClient(supabaseUrl, supabaseKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

interface CalculatorDef {
  slug: string;
  title: string;
  description: string;
  categorySlug: string;
  htmlFile: string;
  keywords?: string;
}

const CALCULATORS: CalculatorDef[] = [
  {
    slug: 'kdv-hesaplama',
    title: 'KDV Hesaplama',
    description:
      'KDV dahil ve KDV hariç fiyat hesaplama aracı. %1, %10 ve %20 KDV oranları ile kolay hesaplama.',
    categorySlug: 'vergi',
    htmlFile: 'kdv-hesaplama.html',
    keywords: 'KDV hesaplama, KDV dahil, KDV hariç, katma değer vergisi',
  },
  {
    slug: 'kdv-tevkifat-hesaplama',
    title: 'KDV Tevkifatı Hesaplama',
    description: 'KDV tevkifatı hesaplama aracı. Tevkifatlı KDV oranları ile kolay hesaplama.',
    categorySlug: 'vergi',
    htmlFile: 'kdv-tevkifat-hesaplama.html',
    keywords: 'KDV tevkifatı, tevkifatlı KDV, KDV hesaplama',
  },
  {
    slug: 'damga-vergisi-hesaplama',
    title: 'Damga Vergisi Hesaplama',
    description:
      'Damga vergisi hesaplama aracı. 2026 yılı güncel damga vergisi oranları ile hesaplama.',
    categorySlug: 'vergi',
    htmlFile: 'damga-vergisi-hesaplama-robotu.html',
    keywords: 'damga vergisi, damga vergisi hesaplama, 2026 damga vergisi',
  },
  {
    slug: 'kira-vergisi-hesaplama',
    title: 'Kira Vergisi Hesaplama',
    description:
      'Kira gelir vergisi hesaplama aracı. 2026 yılı güncel kira vergisi oranları ile hesaplama.',
    categorySlug: 'vergi',
    htmlFile: 'kira-vergisi-robotu.html',
    keywords: 'kira vergisi, kira gelir vergisi, kira vergisi hesaplama',
  },
  {
    slug: 'bag-kur-primi-hesaplama',
    title: 'Bağ-Kur Primi Hesaplama',
    description:
      'Bağ-Kur primi hesaplama aracı. 2026 yılı güncel Bağ-Kur prim oranları ile hesaplama.',
    categorySlug: 'vergi',
    htmlFile: 'bag-kur-primi-hesaplama-robotu.html',
    keywords: 'Bağ-Kur primi, Bağ-Kur hesaplama, sigorta primi',
  },
  {
    slug: 'issizlik-maasi-hesaplama',
    title: 'İşsizlik Maaşı Hesaplama',
    description: 'İşsizlik maaşı hesaplama aracı. 2026 yılı güncel işsizlik ödeneği hesaplama.',
    categorySlug: 'vergi',
    htmlFile: 'issizlik-maasi-hesaplama.html',
    keywords: 'işsizlik maaşı, işsizlik ödeneği, işsizlik hesaplama',
  },
  {
    slug: 'fazla-mesai-hesaplama',
    title: 'Fazla Mesai Hesaplama',
    description:
      'Fazla mesai ücreti hesaplama aracı. Saatlik mesai ücreti ve toplam mesai hesaplama.',
    categorySlug: 'vergi',
    htmlFile: 'fazla-mesai-hesaplama.html',
    keywords: 'fazla mesai, mesai ücreti, fazla çalışma hesaplama',
  },
  {
    slug: 'serbest-meslek-makbuzu-hesaplama',
    title: 'Serbest Meslek Makbuzu Hesaplama',
    description: 'Serbest meslek makbuzu hesaplama aracı. Stopaj ve KDV dahil makbuz hesaplama.',
    categorySlug: 'vergi',
    htmlFile: 'serbest-meslek-makbuzu-hesaplama.html',
    keywords: 'serbest meslek makbuzu, stopaj, KDV, makbuz hesaplama',
  },
  {
    slug: 'yillik-izin-hesaplama',
    title: 'Yıllık İzin Hesaplama',
    description:
      'Yıllık izin ücreti hesaplama aracı. Kullanılmayan yıllık izin günleri için ücret hesaplama.',
    categorySlug: 'vergi',
    htmlFile: 'yillik-izin-hesaplama.html',
    keywords: 'yıllık izin, izin ücreti, yıllık izin hesaplama',
  },
  {
    slug: 'kredi-hesaplama',
    title: 'Kredi Hesaplama',
    description:
      'Kredi hesaplama aracı. İhtiyaç, konut ve taşıt kredisi için taksit ve faiz hesaplama.',
    categorySlug: 'kredi',
    htmlFile: 'kredi-hesaplama-araci-2026-guncel.html',
    keywords: 'kredi hesaplama, kredi taksiti, faiz hesaplama',
  },
  {
    slug: 'kredi-dosya-masrafi-hesaplama',
    title: 'Kredi Dosya Masrafı Hesaplama',
    description:
      'Kredi dosya masrafı hesaplama aracı. Kredi kullanırken ödenen dosya masrafını hesaplama.',
    categorySlug: 'kredi',
    htmlFile: 'kredi-dosya-masrafi-hesaplama.html',
    keywords: 'kredi dosya masrafı, dosya masrafı, kredi masrafı',
  },
  {
    slug: 'kredi-erken-kapatma-hesaplama',
    title: 'Kredi Erken Kapatma Hesaplama',
    description:
      'Kredi erken kapatma cezası hesaplama aracı. Kredinizi erken kapatmanın maliyetini hesaplayın.',
    categorySlug: 'kredi',
    htmlFile: 'kredi-erken-kapatma-cezasi-hesaplama.html',
    keywords: 'erken kapatma, kredi kapatma, erken ödeme cezası',
  },
  {
    slug: 'kredi-karti-asgari-odeme-hesaplama',
    title: 'Kredi Kartı Asgari Ödeme Hesaplama',
    description:
      'Kredi kartı asgari ödeme tutarı hesaplama aracı. Kart borcunuzun asgari ödeme miktarını hesaplayın.',
    categorySlug: 'kredi',
    htmlFile: 'kredi-karti-asgari-odeme-hesaplama.html',
    keywords: 'kredi kartı asgari ödeme, asgari ödeme, kredi kartı borcu',
  },
  {
    slug: 'kredi-yillik-maliyet-orani-hesaplama',
    title: 'Kredi Yıllık Maliyet Oranı Hesaplama',
    description:
      'Kredi yıllık maliyet oranı (YMO) hesaplama aracı. Kredinin gerçek maliyetini hesaplayın.',
    categorySlug: 'kredi',
    htmlFile: 'kredi-yillik-maliyet-orani-hesaplama.html',
    keywords: 'yıllık maliyet oranı, YMO, kredi maliyeti',
  },
  {
    slug: 'kredi-karti-gecikme-faizi-hesaplama',
    title: 'Kredi Kartı Gecikme Faizi Hesaplama',
    description:
      'Kredi kartı gecikme faizi hesaplama aracı. Gecikmiş kart borcunuzun faizini hesaplayın.',
    categorySlug: 'kredi',
    htmlFile: 'kredi-karti-gecikme-faizi-hesaplama.html',
    keywords: 'gecikme faizi, kredi kartı faizi, gecikme faizi hesaplama',
  },
  {
    slug: 'kredi-karti-taksitli-nakit-avans-hesaplama',
    title: 'Kredi Kartı Taksitli Nakit Avans Hesaplama',
    description:
      'Kredi kartı taksitli nakit avans hesaplama aracı. Nakit avans çekim maliyetini hesaplayın.',
    categorySlug: 'kredi',
    htmlFile: 'kredi-karti-taksitli-nakit-avans-hesaplama.html',
    keywords: 'nakit avans, taksitli nakit avans, kredi kartı avans',
  },
  {
    slug: 'ne-kadar-kredi-alabilirim',
    title: 'Ne Kadar Kredi Alabilirim',
    description:
      'Ne kadar kredi alabileceğinizi hesaplama aracı. Gelirinize göre kredi limitinizi öğrenin.',
    categorySlug: 'kredi',
    htmlFile: 'ne-kadar-kredi-alabilirim.html',
    keywords: 'kredi limiti, ne kadar kredi, kredi hesaplama',
  },
  {
    slug: 'mevduat-faizi-hesaplama',
    title: 'Mevduat Faizi Hesaplama',
    description:
      'Mevduat faizi getirisi hesaplama aracı. Vadeli mevduat hesabınızın faiz getirisini hesaplayın.',
    categorySlug: 'yatirim',
    htmlFile: 'mevduat-faizi-hesaplama.html',
    keywords: 'mevduat faizi, vadeli mevduat, faiz getirisi',
  },
  {
    slug: 'altman-z-score-hesaplama',
    title: 'Altman Z-Score Hesaplama',
    description:
      'Altman Z-Score iflas tahmin modeli hesaplama aracı. Şirketinizin iflas riskini hesaplayın.',
    categorySlug: 'muhasebe',
    htmlFile: 'altman-z-score-hesaplama-araci.html',
    keywords: 'Altman Z-Score, iflas tahmini, finansal analiz',
  },
  {
    slug: 'tapu-harci-hesaplama',
    title: 'Tapu Harcı Hesaplama',
    description: 'Tapu harcı hesaplama aracı. 2026 yılı güncel tapu harç oranları ile hesaplama.',
    categorySlug: 'vergi',
    htmlFile: 'tapu-harci-hesaplama.html',
    keywords: 'tapu harcı, tapu masrafı, emlak vergisi',
  },
  {
    slug: 'sigara-maliyeti-hesaplama',
    title: 'Sigara Maliyeti Hesaplama',
    description:
      'Sigara içme maliyeti hesaplama aracı. Günlük, aylık ve yıllık sigara harcamanızı hesaplayın.',
    categorySlug: 'finansal-hesaplamalar',
    htmlFile: 'sigara-icme-maliyeti-hesaplama.html',
    keywords: 'sigara maliyeti, sigara harcaması, sigara hesaplama',
  },
  {
    slug: 'vade-hesaplama',
    title: 'Vade Hesaplama',
    description: 'Vade hesaplama aracı. İki tarih arasındaki gün, ay ve yıl farkını hesaplayın.',
    categorySlug: 'genel',
    htmlFile: 'vade-hesaplama.html',
    keywords: 'vade hesaplama, tarih hesaplama, gün farkı',
  },
  {
    slug: 'yas-hesaplama',
    title: 'Yaş Hesaplama',
    description:
      'Yaş hesaplama aracı. Doğum tarihinize göre yaşınızı gün, ay ve yıl olarak hesaplayın.',
    categorySlug: 'genel',
    htmlFile: 'yas-hesaplama.html',
    keywords: 'yaş hesaplama, doğum tarihi, yaş hesapla',
  },
  {
    slug: 'is-gunu-hesaplama',
    title: 'İş Günü Hesaplama',
    description: 'İş günü hesaplama aracı. İki tarih arasındaki iş günü sayısını hesaplayın.',
    categorySlug: 'genel',
    htmlFile: 'is-gunu-hesaplama.html',
    keywords: 'iş günü, iş günü hesaplama, mesai günü',
  },
  {
    slug: 'ideal-kilo-hesaplama',
    title: 'İdeal Kilo Hesaplama',
    description: 'İdeal kilo hesaplama aracı. Boy ve kilonuza göre ideal kilonuzu hesaplayın.',
    categorySlug: 'genel',
    htmlFile: 'ideal-kilo-hesaplama.html',
    keywords: 'ideal kilo, vücut kitle indeksi, kilo hesaplama',
  },
  {
    slug: 'refinansman-hesaplama',
    title: 'Refinansman Hesaplama',
    description:
      'Kredi refinansman hesaplama aracı. Mevcut kredinizi yeniden yapılandırmanın maliyetini hesaplayın.',
    categorySlug: 'kredi',
    htmlFile: 'refinansman-hesaplama.html',
    keywords: 'refinansman, kredi yenileme, yeniden yapılandırma',
  },
  {
    slug: 'kar-hesaplama',
    title: 'Kar Hesaplama',
    description:
      'Kar hesaplama aracı. Alış ve satış fiyatına göre kar oranı ve miktarını hesaplayın.',
    categorySlug: 'genel',
    htmlFile: 'kar-hesaplama.html',
    keywords: 'kar hesaplama, kar oranı, alış satış karı',
  },
  {
    slug: 'yakit-maliyet-karsilastirma',
    title: 'Yakıt Maliyeti Karşılaştırma',
    description:
      'Yakıt maliyeti karşılaştırma aracı. Farklı yakıt türlerinin maliyetini karşılaştırın.',
    categorySlug: 'genel',
    htmlFile: 'yakit-maliyet-karsilastirma-hesaplama.html',
    keywords: 'yakıt maliyeti, yakıt karşılaştırma, benzin mazot',
  },
];

async function getOrCreateCategory(slug: string, name: string): Promise<string | null> {
  const { data: existing } = await sb.from('categories').select('id').eq('slug', slug).single();

  if (existing) return existing.id;

  const id = crypto.randomUUID();
  const { error } = await sb.from('categories').insert({
    id,
    name,
    slug,
    description: `${name} hesaplamaları`,
    icon:
      slug === 'kredi'
        ? 'credit-card'
        : slug === 'vergi'
          ? 'receipt'
          : slug === 'yatirim'
            ? 'trending-up'
            : slug === 'muhasebe'
              ? 'book-open'
              : 'calculator',
    sort_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error(`❌ Kategori oluşturulamadı (${slug}):`, error.message);
    return null;
  }
  console.log(`✅ Kategori oluşturuldu: ${name} (${slug})`);
  return id;
}

async function seedCalculator(def: CalculatorDef) {
  // Check if already exists
  const { data: existing } = await sb
    .from('calculations')
    .select('id')
    .eq('slug', def.slug)
    .single();

  if (existing) {
    console.log(`⏭️  Zaten var: ${def.title} (${def.slug})`);
    return;
  }

  // Read HTML file
  const htmlPath = path.join(process.cwd(), 'client', 'public', 'calculators', def.htmlFile);
  if (!fs.existsSync(htmlPath)) {
    console.error(`❌ HTML dosyası bulunamadı: ${htmlPath}`);
    return;
  }

  const htmlContent = fs.readFileSync(htmlPath, 'utf-8');

  // Get or create category
  const categoryNames: Record<string, string> = {
    kredi: 'Kredi',
    vergi: 'Vergi',
    yatirim: 'Yatırım',
    muhasebe: 'Muhasebe',
    genel: 'Genel',
    'finansal-hesaplamalar': 'Finansal Hesaplamalar',
  };

  const categoryId = await getOrCreateCategory(
    def.categorySlug,
    categoryNames[def.categorySlug] || def.categorySlug,
  );
  if (!categoryId) return;

  const id = crypto.randomUUID();
  const { error } = await sb.from('calculations').insert({
    id,
    category_id: categoryId,
    title: def.title,
    slug: def.slug,
    description: def.description,
    calculation_type: 'custom_html',
    fields: null,
    formula: '{}',
    explanation: null,
    example_data: null,
    show_journal_entry: false,
    journal_template: null,
    featured: false,
    sort_order: 0,
    custom_html: htmlContent,
    meta_title: `${def.title} | FinancialCalcPro`,
    meta_description: def.description,
    keywords: def.keywords || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error(`❌ ${def.title} eklenemedi:`, error.message);
  } else {
    console.log(`✅ ${def.title} (${def.slug}) eklendi`);
  }
}

async function main() {
  console.log('🚀 Custom HTML hesaplamalar seed başlıyor...\n');

  for (const calc of CALCULATORS) {
    await seedCalculator(calc);
  }

  console.log('\n✨ Seed tamamlandı!');
}

main().catch(console.error);
