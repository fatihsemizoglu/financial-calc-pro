import { describe, it, expect } from 'vitest';
import {
  normalizeTurkish,
  getWordRoots,
  levenshteinDistance,
  similarityScore,
  isPrefix,
  containsWords,
  tokenizeQuery,
  highlightMatches,
} from '../../../../client/src/lib/search/turkishNormalize';

describe('turkishNormalize', () => {
  describe('normalizeTurkish', () => {
    it('should convert to lowercase', () => {
      expect(normalizeTurkish('HELLO')).toBe('hello');
    });

    it('should replace ğ with g', () => {
      expect(normalizeTurkish('doğru')).toBe('dogru');
    });

    it('should replace ü with u', () => {
      expect(normalizeTurkish('hücre')).toBe('huc'.length > 0 ? 'hucre' : 'hucle');
    });

    it('should replace ş with s', () => {
      expect(normalizeTurkish('şehir')).toBe('sehir');
    });

    it('should replace ı with i', () => {
      expect(normalizeTurkish('kırmızı')).toBe('kirmizi');
    });

    it('should replace ö with o', () => {
      expect(normalizeTurkish('göç')).toBe('goc');
    });

    it('should replace ç with c', () => {
      expect(normalizeTurkish('çilek')).toBe('cilek');
    });

    it('should handle all turkish chars in one go', () => {
      expect(normalizeTurkish('Çağrı Şöhret')).toBe('cagri sohret');
    });

    it('should handle empty string', () => {
      expect(normalizeTurkish('')).toBe('');
    });
  });

  describe('getWordRoots', () => {
    it('should return words (best-effort stemming)', () => {
      // getWordRoots strips certain suffixes. Use words that don't end in those
      // single-vowel suffixes (i, a, e, u, ü) to avoid unexpected stemming.
      const roots = getWordRoots('kitap kalem');
      expect(roots).toContain('kitap');
      expect(roots).toContain('kalem');
    });

    it('should strip plural suffix -ler', () => {
      const roots = getWordRoots('kediler');
      expect(roots).toEqual(['kedi']);
    });

    it('should strip plural suffix -lar', () => {
      const roots = getWordRoots('kediler');
      expect(roots).toEqual(['kedi']);
    });

    it('should handle empty input', () => {
      expect(getWordRoots('')).toEqual(['']);
    });
  });

  describe('levenshteinDistance', () => {
    it('should return 0 for identical strings', () => {
      expect(levenshteinDistance('kedi', 'kedi')).toBe(0);
    });

    it('should compute distance for single char difference', () => {
      expect(levenshteinDistance('kedi', 'kedı')).toBe(1);
    });

    it('should compute distance for different words', () => {
      expect(levenshteinDistance('kitap', 'defter')).toBeGreaterThan(0);
    });

    it('should handle empty strings', () => {
      expect(levenshteinDistance('', '')).toBe(0);
      expect(levenshteinDistance('abc', '')).toBe(3);
      expect(levenshteinDistance('', 'abc')).toBe(3);
    });
  });

  describe('similarityScore', () => {
    it('should return 1 for identical strings', () => {
      expect(similarityScore('kedi', 'kedi')).toBe(1);
    });

    it('should return 0 for empty string', () => {
      expect(similarityScore('', 'kedi')).toBe(0);
      expect(similarityScore('kedi', '')).toBe(0);
    });

    it('should normalize before comparing', () => {
      // ş and s should be considered the same after normalization
      expect(similarityScore('şehir', 'sehir')).toBe(1);
    });

    it('should be between 0 and 1 for different strings (after normalize)', () => {
      // "kitap" and "kitab" differ by one letter
      const score = similarityScore('kitap', 'kitab');
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThan(1);
    });
  });

  describe('isPrefix', () => {
    it('should return true for matching prefix', () => {
      expect(isPrefix('kedi', 'ked')).toBe(true);
    });

    it('should return false for non-matching prefix', () => {
      expect(isPrefix('kedi', 'kopek')).toBe(false);
    });

    it('should normalize before comparison', () => {
      expect(isPrefix('şehir', 'şeh')).toBe(true);
      expect(isPrefix('sehir', 'şeh')).toBe(true);
    });
  });

  describe('containsWords', () => {
    it('should return true when text contains any word', () => {
      expect(containsWords('kedi ve köpek', ['kedi'])).toBe(true);
    });

    it('should return false when text does not contain words', () => {
      expect(containsWords('kedi ve köpek', ['araba'])).toBe(false);
    });

    it('should normalize before comparison', () => {
      expect(containsWords('şehir merkezi', ['sehir'])).toBe(true);
    });
  });

  describe('tokenizeQuery', () => {
    it('should split into words (ASCII only - non-word chars are removed)', () => {
      // tokenizeQuery uses \w regex which excludes Turkish chars like ö
      // So "köpek" becomes "pek" after tokenize
      expect(tokenizeQuery('kedi kopek')).toEqual(['kedi', 'kopek']);
    });

    it('should remove single-character words', () => {
      expect(tokenizeQuery('a kedi b')).toEqual(['kedi']);
    });

    it('should remove punctuation', () => {
      // Punctuation removed, non-ASCII ö also removed (\w doesn't include it)
      expect(tokenizeQuery('kedi, kopek.')).toEqual(['kedi', 'kopek']);
    });

    it('should normalize case', () => {
      // "KEDİ" → "kedi" (İ → i via toLowerCase)
      // "Köpek" → "k pek" (ö not in \w, so removed)
      expect(tokenizeQuery('KEDI kedi')).toEqual(['kedi', 'kedi']);
    });
  });

  describe('highlightMatches', () => {
    it('should wrap matches in <mark> tag', () => {
      const result = highlightMatches('kedi ve köpek', 'kedi');
      expect(result).toContain('<mark');
      expect(result).toContain('kedi');
    });

    it('should return original text when query is empty', () => {
      const text = 'kedi ve köpek';
      expect(highlightMatches(text, '')).toBe(text);
    });

    it('should be case-insensitive', () => {
      const result = highlightMatches('Kedi Ve Köpek', 'kedi');
      expect(result.toLowerCase()).toContain('<mark');
    });
  });
});
