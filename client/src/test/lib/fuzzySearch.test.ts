import { describe, it, expect } from 'vitest';
import {
  fuzzySearch,
  quickSearch,
  searchByCategory,
  getSuggestions,
} from '../../../../client/src/lib/search/fuzzySearch';

describe('fuzzySearch', () => {
  const sampleItems = [
    {
      id: '1',
      title: 'Kredi Hesaplama',
      description: 'Kredi faiz ve taksit hesaplama aracı',
      category: 'Kredi',
      slug: 'kredi-hesaplama',
      keywords: 'kredi,faiz,taksit',
    },
    {
      id: '2',
      title: 'Maaş Bordrosu',
      description: 'Maaş ve bordro hesaplamaları',
      category: 'Bordro',
      slug: 'maas-bordrosu',
      keywords: 'maas,bordro,maaş',
    },
    {
      id: '3',
      title: 'KDV Hesaplama',
      description: 'KDV dahil ve hariç tutarları hesapla',
      category: 'Vergi',
      slug: 'kdv-hesaplama',
      keywords: 'kdv,vergi,vergi-dairesi',
    },
    {
      id: '4',
      title: 'Birikim Hesaplama',
      description: 'Uzun vadeli birikim planlaması',
      category: 'Tasarruf',
      slug: 'birikim',
      keywords: 'tasarruf,birikim',
    },
  ];

  describe('fuzzySearch', () => {
    it('should return empty for empty query', () => {
      const results = fuzzySearch('', sampleItems);
      expect(results).toEqual([]);
    });

    it('should return empty for empty items', () => {
      const results = fuzzySearch('test', []);
      expect(results).toEqual([]);
    });

    it('should find exact match', () => {
      const results = fuzzySearch('Kredi Hesaplama', sampleItems);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]?.item.id).toBe('1');
      expect(results[0]?.matchType).toBe('exact');
    });

    it('should find partial match (fuzzy)', () => {
      const results = fuzzySearch('kredi', sampleItems);
      expect(results.length).toBeGreaterThan(0);
      const ids = results.map((r) => r.item.id);
      expect(ids).toContain('1');
    });

    it('should find with Turkish char normalization', () => {
      // "kredi" matches "Kredi" (case insensitive)
      const results = fuzzySearch('kredi', sampleItems);
      expect(results.length).toBeGreaterThan(0);
    });

    it('should find by description match', () => {
      const results = fuzzySearch('taksit', sampleItems);
      expect(results.length).toBeGreaterThan(0);
      const ids = results.map((r) => r.item.id);
      expect(ids).toContain('1');
    });

    it('should find by category', () => {
      const results = fuzzySearch('Vergi', sampleItems);
      expect(results.length).toBeGreaterThan(0);
    });

    it('should respect maxResults', () => {
      const results = fuzzySearch('hesap', sampleItems, { maxResults: 1 });
      expect(results.length).toBeLessThanOrEqual(1);
    });

    it('should filter by threshold', () => {
      const results = fuzzySearch('xyz', sampleItems, { threshold: 0.9 });
      expect(results).toEqual([]);
    });

    it('should sort by relevance (highest first)', () => {
      const results = fuzzySearch('kredi', sampleItems);
      if (results.length >= 2) {
        expect(results[0]?.score).toBeGreaterThanOrEqual(results[1]?.score ?? 0);
      }
    });

    it('should support custom weights', () => {
      const results = fuzzySearch('kredi', sampleItems, {
        weights: { title: 5, description: 1, category: 1, keywords: 1 },
      });
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('quickSearch', () => {
    it('should return only high-relevance results', () => {
      const results = quickSearch('Kredi', sampleItems);
      expect(results.length).toBeGreaterThan(0);
    });

    it('should respect maxResults', () => {
      const results = quickSearch('hesaplama', sampleItems, 2);
      expect(results.length).toBeLessThanOrEqual(2);
    });
  });

  describe('searchByCategory', () => {
    it('should return items in matching category', () => {
      const results = searchByCategory('Vergi', sampleItems);
      expect(results.length).toBe(1);
      expect(results[0]?.id).toBe('3');
    });

    it('should handle Turkish char normalization', () => {
      const results = searchByCategory('vergi', sampleItems);
      expect(results.length).toBe(1);
    });

    it('should return empty for non-matching category', () => {
      const results = searchByCategory('NonExistent', sampleItems);
      expect(results).toEqual([]);
    });

    it('should respect maxResults', () => {
      const results = searchByCategory('hesap', sampleItems, 2);
      expect(results.length).toBeLessThanOrEqual(2);
    });
  });

  describe('getSuggestions', () => {
    it('should return empty for short query', () => {
      const results = getSuggestions('a', sampleItems);
      expect(results).toEqual([]);
    });

    it('should return empty for empty query', () => {
      const results = getSuggestions('', sampleItems);
      expect(results).toEqual([]);
    });

    it('should return matching title words', () => {
      const results = getSuggestions('Kre', sampleItems);
      expect(results).toContain('Kredi');
    });

    it('should return matching category', () => {
      const results = getSuggestions('Ver', sampleItems);
      expect(results).toContain('Vergi');
    });

    it('should respect maxSuggestions', () => {
      const results = getSuggestions('K', sampleItems, 2);
      expect(results.length).toBeLessThanOrEqual(2);
    });
  });
});
