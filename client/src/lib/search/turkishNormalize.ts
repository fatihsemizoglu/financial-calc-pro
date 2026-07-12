// Türkçe karakterleri normalize et
export function normalizeTurkish(text: string): string {
  return text
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u');
}

// Kelime köklerini bul (stemming - basit versiyon)
export function getWordRoots(text: string): string[] {
  const words = normalizeTurkish(text).split(/\s+/);
  const suffixes = [
    'ler',
    'lar',
    'de',
    'da',
    'den',
    'dan',
    'i',
    'ı',
    'u',
    'ü',
    'a',
    'e',
    'nin',
    'nun',
    'na',
    'ne',
    'da',
    'de',
  ];

  return words.map((word) => {
    for (const suffix of suffixes) {
      if (word.endsWith(suffix) && word.length > suffix.length + 2) {
        return word.slice(0, -suffix.length);
      }
    }
    return word;
  });
}

// Fuzzy matching için Levenshtein distance
export function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= a.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= b.length; j++) {
    matrix[0]![j] = j;
  }

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i]![j] = Math.min(
        matrix[i - 1]![j]! + 1,
        matrix[i]![j - 1]! + 1,
        matrix[i - 1]![j - 1]! + cost,
      );
    }
  }

  return matrix[a.length]![b.length]!;
}

// İki kelime arasındaki benzerlik oranı (0-1)
export function similarityScore(a: string, b: string): number {
  const normalizedA = normalizeTurkish(a);
  const normalizedB = normalizeTurkish(b);

  if (normalizedA === normalizedB) return 1;
  if (normalizedA.length === 0 || normalizedB.length === 0) return 0;

  const distance = levenshteinDistance(normalizedA, normalizedB);
  const maxLength = Math.max(normalizedA.length, normalizedB.length);

  return 1 - distance / maxLength;
}

// Kelimenin bir prefix olup olmadığını kontrol et
export function isPrefix(text: string, prefix: string): boolean {
  return normalizeTurkish(text).startsWith(normalizeTurkish(prefix));
}

// Kelimenin bir kelime grubunu içerip içermediğini kontrol et
export function containsWords(text: string, words: string[]): boolean {
  const normalizedText = normalizeTurkish(text);
  return words.some((word) => normalizedText.includes(normalizeTurkish(word)));
}

// Arama sorgusunu tokenize et
export function tokenizeQuery(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 1);
}

// İlgili kelimeleri vurgula
export function highlightMatches(text: string, query: string): string {
  if (!query.trim()) return text;

  const normalizedQuery = normalizeTurkish(query);
  const queryWords = tokenizeQuery(normalizedQuery);

  let result = text;
  queryWords.forEach((word) => {
    const regex = new RegExp(`(${word})`, 'gi');
    result = result.replace(regex, '<mark class="search-highlight">$1</mark>');
  });

  return result;
}
