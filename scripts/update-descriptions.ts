import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

const envPath = path.resolve(process.cwd(), '.env');
const envRaw = fs.readFileSync(envPath, 'utf-8');
const envParsed = dotenv.parse(envRaw);

const supabaseUrl = envParsed.VITE_SUPABASE_URL?.trim();
const anonKey = envParsed.VITE_SUPABASE_ANON_KEY?.trim();

const descriptions: Record<string, string> = {
  kredi: 'Kredi türlerine göre aylık taksit ve faiz hesaplamalarınızı kolayca yapın.',
  faiz: 'Basit faiz ve bileşik faiz hesaplamalarınızı anlık olarak yapın.',
  yatırım: 'Birikimlerinizin gelecekteki değerini ve getiri oranlarını hesaplayın.',
  borsa: 'Hisse senedi alım satım maliyeti ve portföy hesaplamalarını yapın.',
  sigorta: 'Sigorta prim ve teminat tutarlarını karşılaştırmalı hesaplayın.',
  vergi: 'Gelir vergisi, KDV ve diğer vergi türlerini güncel oranlarla hesaplayın.',
  maaş: 'Brütten nete maaş ve tazminat hesaplamalarınızı yapın.',
  kdv: 'KDV dahil/hariç tutar ve tevkifat hesaplamalarını yapın.',
  akaryakıt: 'Akaryakıt gider ve maliyet hesaplamalarınızı kolayca yapın.',
  bordro: 'Bordro ve maaş hesaplama işlemlerinizi kolayca yapın.',
  izin: 'Yıllık izin, doğum izni ve diğer izin hesaplamalarını yapın.',
  mesafe: 'Şehirler arası mesafe ve yolculuk maliyeti hesaplamalarını yapın.',
  trafik: 'Trafik cezası tutarlarını ve ödeme bilgilerini hesaplayın.',
  'bağ-kur': 'Bağ-Kur primi ve sigorta günü hesaplamalarınızı yapın.',
  kira: 'Kira vergisi ve kira artış oranı hesaplamalarınızı yapın.',
  muayene: 'Araç muayene ücreti ve randevu bilgilerini hesaplayın.',
  şarj: 'Elektrikli araç şarj maliyeti ve tüketim hesaplamalarını yapın.',
  kar: 'Kar zarar tablosu ve kârlılık oranı hesaplamalarınızı yapın.',
  serbest: 'Serbest meslek makbuzu ve stopaj hesaplamalarınızı yapın.',
  genel: 'Profesyonel finansal hesaplama aracı ile ihtiyacınız olan tüm hesaplamaları yapın.',
};

function getDescription(title: string, category: string | null): string {
  const catKey = (category || '').toLowerCase();
  if (descriptions[catKey]) return descriptions[catKey];

  const t = title.toLowerCase();
  for (const [key, d] of Object.entries(descriptions)) {
    if (t.includes(key)) return d;
  }
  return descriptions.genel;
}

async function main() {
  console.log('Fetching calculations...');
  const res = await fetch(`${supabaseUrl}/rest/v1/calculations?select=id,title,description`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
  });
  if (!res.ok) {
    console.error('Fetch error:', res.status, await res.text());
    return;
  }

  const calculations = await res.json();
  console.log(`Found ${calculations.length} calculations`);

  const sqlLines: string[] = ['-- Calculation description updates', ''];

  for (const calc of calculations) {
    if (calc.description && calc.description.trim()) {
      console.log(`✓ ${calc.title} — zaten var`);
      continue;
    }

    const desc = getDescription(calc.title, null);
    const escapedDesc = desc.replace(/'/g, "''");
    sqlLines.push(
      `UPDATE calculations SET description = '${escapedDesc}', updated_at = NOW() WHERE id = '${calc.id}';`,
    );
    console.log(`→ ${calc.title} — SQL hazır`);
  }

  const sqlPath = path.resolve(process.cwd(), 'scripts', 'update-descriptions.sql');
  fs.writeFileSync(sqlPath, sqlLines.join('\n'), 'utf-8');
  console.log(`\nSQL script written to: ${sqlPath}`);
  console.log(
    `\nRun this in your Supabase SQL editor (https://supabase.com/dashboard/project/dkhbhrxpkfztkamyiddr/sql/new)`,
  );
}

main().catch(console.error);
