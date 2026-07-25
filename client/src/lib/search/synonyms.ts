/**
 * Turkish finance synonyms & abbreviations.
 *
 * When a user types an abbreviation or common shorthand, the search query is
 * expanded with the full term so that matching content is found. Expansion is
 * case-insensitive and Turkish-character-normalized before lookup.
 *
 * Keys are stored normalized (no Turkish diacritics, lowercase) for fast
 * matching against the normalized query tokens.
 */
const SYNONYM_MAP: Record<string, string[]> = {
  kdv: ['katma deger vergisi'],
  bes: ['bireysel emeklilik', 'bireysel emeklilik sistemi'],
  sgk: ['sosyal guvenlik', 'sosyal guvenlik kurumu'],
  gvk: ['gelir vergisi kanunu'],
  kv: ['kurumlar vergisi'],
  kkek: ['katma deger', 'kdv'],
  mtv: ['motorlu tasitlar vergisi', 'motorlu tasit'],
  stopaj: ['vergi tevkifati', 'tevkifat'],
  brut: ['brut maas', 'brut ucret'],
  net: ['net maas', 'net ucret'],
  maas: ['ucret', 'gelir'],
  faiz: ['oran', 'kar'],
  kredi: ['borc', 'kredi karti', 'ihtiyac kredisi'],
  mortgage: ['konut kredisi', 'ev kredisi'],
  doviz: ['kur', 'dolar', 'euro', 'sterlin'],
  enflasyon: ['tufe', 'tuketici fiyat endeksi'],
  tufe: ['tuketici fiyat endeksi', 'enflasyon'],
  ufe: ['uretici fiyat endeksi', 'enflasyon'],
  issizlik: ['issizlik sigortasi', 'issizlik fonu'],
  damga: ['damga vergisi'],
  vergi: ['vergileme', 'vergi hesaplama'],
  bilanco: ['mali tablo', 'bilanco'],
  amortisman: ['yipranma', 'deger dususu'],
  primer: ['asgari ucret'],
  emekli: ['emeklilik', 'aylik'],
  ikramiye: ['prim', 'bonus'],
  kesinti: ['tevkifat', 'stopaj'],
};

/**
 * Expand a query token into its synonyms. Returns the original token plus any
 * synonyms (all normalized, lowercase, no diacritics).
 */
export function expandSynonyms(normalizedToken: string): string[] {
  const expansions = SYNONYM_MAP[normalizedToken];
  if (!expansions) return [normalizedToken];
  return [normalizedToken, ...expansions];
}
