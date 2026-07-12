import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CalculationStorage } from '../../storage/CalculationStorage';

// Mock crypto.randomUUID
vi.mock('crypto', () => ({
  default: {
    randomUUID: vi.fn(() => 'mock-uuid-1234'),
  },
}));

// Mock getSupabase
vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

import { getSupabase } from '../../database';

const mockedGetSupabase = vi.mocked(getSupabase);

describe('CalculationStorage', () => {
  let storage: CalculationStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new CalculationStorage();
  });

  describe('parseCalculationRow', () => {
    it('should parse a standard calculation row', () => {
      const row = {
        id: 'calc-1',
        category_id: 'cat-1',
        title: 'Kredi Hesaplama',
        slug: 'kredi-hesaplama',
        description: 'Kredi hesaplama aracı',
        calculation_type: 'standard',
        formula: '{"total":"{principal}*{rate}"}',
        fields: '[{"name":"principal","label":"Anapara","type":"number"}]',
        explanation: 'Basit kredi hesaplama',
        example_data: null,
        show_journal_entry: false,
        journal_template: null,
        featured: true,
        sort_order: 1,
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-06-01T00:00:00Z',
        custom_html: null,
        meta_title: 'Kredi Hesaplama',
        meta_description: 'Kredi hesaplayın',
        keywords: 'kredi,hesaplama',
        categories: { name: 'Kredi' },
      };

      const result = storage.parseCalculationRow(row);

      expect(result.id).toBe('calc-1');
      expect(result.categoryId).toBe('cat-1');
      expect(result.title).toBe('Kredi Hesaplama');
      expect(result.slug).toBe('kredi-hesaplama');
      expect(result.featured).toBe(true);
      expect(result.category).toBe('Kredi');
      expect(result.calculationType).toBe('standard');
      expect(result.order).toBe(1);
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(Array.isArray(result.fields)).toBe(true);
    });

    it('should handle missing categories', () => {
      const row = {
        id: 'calc-2',
        title: 'Test',
        slug: 'test',
        fields: '[]',
        categories: null,
      };

      const result = storage.parseCalculationRow(row as any);

      expect(result.category).toBeUndefined();
    });

    it('should handle invalid JSON in fields gracefully', () => {
      const row = {
        id: 'calc-3',
        title: 'Test',
        slug: 'test',
        fields: 'not-valid-json',
        example_data: '{invalid',
      };

      const result = storage.parseCalculationRow(row as any);

      // Should not throw, fields stay as string
      expect(result.fields).toBe('not-valid-json');
    });

    it('should parse JSON fields when valid', () => {
      const row = {
        id: 'calc-4',
        title: 'Test',
        slug: 'test',
        fields: '[{"name":"amount","label":"Tutar"}]',
        example_data: '{"amount":"1000"}',
      };

      const result = storage.parseCalculationRow(row as any);

      expect(Array.isArray(result.fields)).toBe(true);
      expect((result.fields as any[])[0].name).toBe('amount');
    });

    it('should handle boolean conversions', () => {
      const rowTrue = {
        id: '1',
        show_journal_entry: true,
        featured: true,
      };
      const rowFalse = {
        id: '2',
        show_journal_entry: false,
        featured: false,
      };

      expect(storage.parseCalculationRow(rowTrue as any).showJournalEntry).toBe(true);
      expect(storage.parseCalculationRow(rowTrue as any).featured).toBe(true);
      expect(storage.parseCalculationRow(rowFalse as any).showJournalEntry).toBe(false);
      expect(storage.parseCalculationRow(rowFalse as any).featured).toBe(false);
    });

    it('should handle null date fields', () => {
      const row = {
        id: 'calc-5',
        created_at: null,
        updated_at: null,
      };

      const result = storage.parseCalculationRow(row as any);

      expect(result.createdAt).toBeNull();
      expect(result.updatedAt).toBeNull();
    });
  });

  describe('getAllCalculations', () => {
    it('should return parsed calculations on success', async () => {
      const mockData = [
        {
          id: '1',
          title: 'Calc 1',
          slug: 'calc-1',
          fields: '[]',
          categories: { name: 'Genel' },
        },
      ];

      mockedGetSupabase.mockReturnValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            is: vi.fn(() => ({
              order: vi.fn(() => Promise.resolve({ data: mockData, error: null })),
            })),
          })),
        })),
      } as any);

      const result = await storage.getAllCalculations();

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Calc 1');
    });

    it('should return empty array on error', async () => {
      mockedGetSupabase.mockReturnValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            is: vi.fn(() => ({
              order: vi.fn(() =>
                Promise.resolve({ data: null, error: { message: 'fail', code: '500' } }),
              ),
            })),
          })),
        })),
      } as any);

      const result = await storage.getAllCalculations();

      expect(result).toEqual([]);
    });
  });

  describe('getCalculationBySlug', () => {
    it('should return calculation when found', async () => {
      const mockData = {
        id: '1',
        title: 'Test Calc',
        slug: 'test-calc',
        fields: '[]',
        categories: null,
      };

      mockedGetSupabase.mockReturnValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn(() => Promise.resolve({ data: mockData, error: null })),
            })),
          })),
        })),
      } as any);

      const result = await storage.getCalculationBySlug('test-calc');

      expect(result).toBeDefined();
      expect(result?.slug).toBe('test-calc');
    });

    it('should return undefined when not found', async () => {
      mockedGetSupabase.mockReturnValue({
        from: vi.fn(() => ({
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn(() => Promise.resolve({ data: null, error: { message: 'not found' } })),
            })),
          })),
        })),
      } as any);

      const result = await storage.getCalculationBySlug('nonexistent');

      expect(result).toBeUndefined();
    });
  });

  describe('deleteCalculation', () => {
    it('should soft-delete by setting deleted_at', async () => {
      const updateMock = vi.fn(() => ({
        eq: vi.fn(() => Promise.resolve({ error: null })),
      }));

      mockedGetSupabase.mockReturnValue({
        from: vi.fn(() => ({
          update: updateMock,
        })),
      } as any);

      const result = await storage.deleteCalculation('calc-1');

      expect(result).toBe(true);
      expect(updateMock).toHaveBeenCalledWith(
        expect.objectContaining({ deleted_at: expect.any(String) }),
      );
    });
  });
});
