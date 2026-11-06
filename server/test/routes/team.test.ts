import { describe, it, expect, vi, beforeEach } from 'vitest';
import { insertTeamMemberSchema, updateTeamMemberSchema } from '@shared/schema';

// Mocks
const mockFrom = vi.fn();
const mockRunServiceRole = vi.fn((fn: () => any) => fn());

vi.mock('../../database.js', () => ({
  getSupabase: vi.fn(() => ({
    from: mockFrom,
  })),
  runWithServiceRole: (fn: () => any) => mockRunServiceRole(fn),
}));

vi.mock('../../lib/authMiddleware.js', () => ({
  requireAuth: vi.fn((req: any, _res: any, next: any) => {
    req.user = { id: 'admin-uuid', username: 'admin', role: 'admin' };
    next();
  }),
  requireRole: vi.fn(() => (_req: any, _res: any, next: any) => next()),
}));

vi.mock('../../lib/activityLogger.js', () => ({
  logActivity: vi.fn(),
}));

vi.mock('../../lib/logger.js', () => ({
  logger: {
    info: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

const mockCache = new Map<string, any>();
vi.mock('../../lib/cache-manager.js', () => ({
  apiCache: {
    get: vi.fn((key: string) => mockCache.get(key) || null),
    set: vi.fn((key: string, val: any) => mockCache.set(key, val)),
    delete: vi.fn((key: string) => mockCache.delete(key)),
  },
}));

import { DEFAULT_TEAM_MEMBERS } from '../../routes/team.js';

describe('Team Management Unit & Validation Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCache.clear();
  });

  describe('DEFAULT_TEAM_MEMBERS Fallback', () => {
    it('contains at least 4 pre-configured team members', () => {
      expect(DEFAULT_TEAM_MEMBERS.length).toBeGreaterThanOrEqual(4);
    });

    it('has valid structure for all default members', () => {
      for (const m of DEFAULT_TEAM_MEMBERS) {
        expect(m.name).toBeTruthy();
        expect(m.title).toBeTruthy();
        expect(Array.isArray(m.specialties)).toBe(true);
        expect(m.whatsapp).toMatch(/^\+?[0-9]+/);
        expect(m.isActive).toBe(true);
      }
    });
  });

  describe('insertTeamMemberSchema Validation', () => {
    it('validates a correct team member payload', () => {
      const validData = {
        name: 'Ahmet Yılmaz',
        title: 'Kıdemli SMMM',
        bio: 'Mevzuat danışmanı',
        specialties: ['Bordro', 'SGK'],
        photoUrl: 'https://example.com/photo.jpg',
        whatsapp: '+905551234567',
        socialLinks: {
          linkedin: 'https://linkedin.com/in/ahmetyilmaz',
          twitter: 'https://x.com/ahmetyilmaz',
        },
        sortOrder: 1,
        isActive: true,
      };

      const result = insertTeamMemberSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('Ahmet Yılmaz');
        expect(result.data.specialties).toEqual(['Bordro', 'SGK']);
      }
    });

    it('rejects empty name or title', () => {
      const invalidData = {
        name: '',
        title: '',
      };
      const result = insertTeamMemberSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('allows optional fields to be omitted or null', () => {
      const minimalData = {
        name: 'Zeynep Kaya',
        title: 'Finans Danışmanı',
      };
      const result = insertTeamMemberSchema.safeParse(minimalData);
      expect(result.success).toBe(true);
    });
  });

  describe('updateTeamMemberSchema Validation', () => {
    it('allows partial updates with valid data', () => {
      const partialData = {
        title: 'Baş Analist',
        sortOrder: 10,
        isActive: false,
      };
      const result = updateTeamMemberSchema.safeParse(partialData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.title).toBe('Baş Analist');
        expect(result.data.isActive).toBe(false);
      }
    });
  });

  describe('WhatsApp URL Generator helper', () => {
    function formatWhatsAppUrl(rawPhone: string, memberName?: string): string {
      let digits = rawPhone.replace(/\D/g, '');
      if (!digits) return '#';
      if (digits.startsWith('0') && digits.length === 11) {
        digits = '9' + digits;
      } else if (!digits.startsWith('90') && digits.length === 10) {
        digits = '90' + digits;
      }
      const message = memberName
        ? `Merhaba ${memberName}, FinancialCalcPro üzerinden sizinle iletişime geçmek istiyorum.`
        : 'Merhaba, FinancialCalcPro üzerinden ekibinizle iletişime geçmek istiyorum.';
      return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    }

    it('formats Turkish 10-digit number to wa.me with country code 90', () => {
      const url = formatWhatsAppUrl('5551234567', 'Fatih');
      expect(url).toContain('https://wa.me/905551234567');
      expect(url).toContain(
        encodeURIComponent(
          'Merhaba Fatih, FinancialCalcPro üzerinden sizinle iletişime geçmek istiyorum.',
        ),
      );
    });

    it('formats 0555... number to 90555...', () => {
      const url = formatWhatsAppUrl('0555 123 45 67', 'Zeynep');
      expect(url).toContain('https://wa.me/905551234567');
    });

    it('handles international formatted +90 555 123 45 67', () => {
      const url = formatWhatsAppUrl('+90 (555) 123-4567');
      expect(url).toContain('https://wa.me/905551234567');
    });

    it('returns # for empty string', () => {
      expect(formatWhatsAppUrl('')).toBe('#');
    });
  });
});
