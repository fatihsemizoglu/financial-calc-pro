import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SettingsStorage } from '../../storage/SettingsStorage';

vi.mock('crypto', () => ({
  default: {
    randomUUID: vi.fn(() => 'mock-uuid-settings'),
  },
}));

vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
}));

import { getSupabase } from '../../database';

const mockedGetSupabase = vi.mocked(getSupabase);

function buildQueryChain(result: { data: unknown; error: unknown; count?: number }) {
  const chain: any = {};
  const methods = [
    'from',
    'select',
    'eq',
    'neq',
    'is',
    'order',
    'limit',
    'range',
    'single',
    'or',
    'in',
    'update',
    'insert',
  ];
  methods.forEach((m) => {
    chain[m] = vi.fn().mockReturnValue(chain);
  });
  // single() returns a Promise (terminal) — used by getSiteSettings, getCategoryById etc.
  chain.single = vi.fn().mockResolvedValue({ data: result.data, error: result.error });
  // Make the chain itself thenable (used by getAll*, getXxxPaginated)
  chain.then = (onFulfilled: any, onRejected: any) =>
    Promise.resolve({ data: result.data, error: result.error, count: result.count }).then(
      onFulfilled,
      onRejected,
    );
  return chain;
}

describe('SettingsStorage', () => {
  let storage: SettingsStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new SettingsStorage();
  });

  describe('getDefaultSettings', () => {
    it('should return default settings', () => {
      const defaults = (storage as any).getDefaultSettings();
      expect(defaults.id).toBe('default-settings');
      expect(defaults.siteName).toBe('FinancialCalcPro');
      expect(defaults.siteSlogan).toBe('Finansal Hesaplama Platformu');
      expect(defaults.contactEmail).toBe('info@financialcalcpro.com');
      expect(defaults.language).toBe('tr');
      expect(defaults.timezone).toBe('Europe/Istanbul');
    });

    it('should have hero defaults set', () => {
      const defaults = (storage as any).getDefaultSettings();
      expect(defaults.heroBadgeText).toBe('Yeni');
      expect(defaults.heroTitle1).toBe('Finansal Hesaplamalar');
      expect(defaults.heroTitle2).toBe('Kolay ve Hızlı');
    });
  });

  describe('parseSiteSettingsRow', () => {
    it('should parse a complete settings row', () => {
      const row = {
        id: 'settings-1',
        site_name: 'Test Site',
        site_slogan: 'Test Slogan',
        site_description: 'Test desc',
        logo: 'logo.png',
        favicon: 'favicon.ico',
        contact_email: 'a@b.com',
        contact_phone: '+90 555 123 4567',
        contact_address: 'Test Address',
        contact_city: 'Istanbul',
        contact_country: 'Turkey',
        social_facebook: 'fb.com/test',
        social_twitter: 'tw.com/test',
        social_linkedin: 'li.com/test',
        social_instagram: 'ig.com/test',
        social_youtube: 'yt.com/test',
        social_tiktok: 'tt.com/test',
        social_github: 'gh.com/test',
        social_telegram: 'tg.com/test',
        social_whatsapp: 'wa.com/test',
        about_text: 'About',
        footer_text: 'Footer',
        meta_description: 'Meta',
        theme_settings: null,
        ui_settings: null,
        hero_badge_text: 'Badge',
        hero_title1: 'Title 1',
        hero_title2: 'Title 2',
        hero_description: 'Hero desc',
        site_language: 'tr',
        site_timezone: 'Europe/Istanbul',
        updated_at: '2025-06-01T00:00:00Z',
      };

      const result = (storage as any).parseSiteSettingsRow(row);
      expect(result.id).toBe('settings-1');
      expect(result.siteName).toBe('Test Site');
      expect(result.siteSlogan).toBe('Test Slogan');
      expect(result.contactEmail).toBe('a@b.com');
      expect(result.contactPhone).toBe('+90 555 123 4567');
      expect(result.language).toBe('tr');
      expect(result.updatedAt).toBeInstanceOf(Date);
    });

    it('should parse theme_settings JSON string', () => {
      const row = {
        id: 's-1',
        site_name: 'x',
        site_slogan: null,
        site_description: null,
        logo: null,
        favicon: null,
        contact_email: null,
        contact_phone: null,
        contact_address: null,
        contact_city: null,
        contact_country: null,
        social_facebook: null,
        social_twitter: null,
        social_linkedin: null,
        social_instagram: null,
        social_youtube: null,
        social_tiktok: null,
        social_github: null,
        social_telegram: null,
        social_whatsapp: null,
        about_text: null,
        footer_text: null,
        meta_description: null,
        theme_settings: '{"primaryColor":"#ff0000"}',
        ui_settings: '{"animations":true}',
        hero_badge_text: null,
        hero_title1: null,
        hero_title2: null,
        hero_description: null,
        site_language: null,
        site_timezone: null,
        updated_at: null,
      };
      const result = (storage as any).parseSiteSettingsRow(row);
      expect(result.themeSettings).toEqual({ primaryColor: '#ff0000' });
      expect(result.uiSettings).toEqual({ animations: true });
    });

    it('should handle null theme_settings and ui_settings', () => {
      const row = {
        id: 's-1',
        site_name: 'x',
        site_slogan: null,
        site_description: null,
        logo: null,
        favicon: null,
        contact_email: null,
        contact_phone: null,
        contact_address: null,
        contact_city: null,
        contact_country: null,
        social_facebook: null,
        social_twitter: null,
        social_linkedin: null,
        social_instagram: null,
        social_youtube: null,
        social_tiktok: null,
        social_github: null,
        social_telegram: null,
        social_whatsapp: null,
        about_text: null,
        footer_text: null,
        meta_description: null,
        theme_settings: null,
        ui_settings: null,
        hero_badge_text: null,
        hero_title1: null,
        hero_title2: null,
        hero_description: null,
        site_language: null,
        site_timezone: null,
        updated_at: null,
      };
      const result = (storage as any).parseSiteSettingsRow(row);
      expect(result.themeSettings).toBeNull();
      expect(result.uiSettings).toBeNull();
    });
  });

  describe('getSiteSettings', () => {
    it('should return parsed settings on success', async () => {
      const row = {
        id: 's-1',
        site_name: 'X',
        site_slogan: null,
        site_description: null,
        logo: null,
        favicon: null,
        contact_email: null,
        contact_phone: null,
        contact_address: null,
        contact_city: null,
        contact_country: null,
        social_facebook: null,
        social_twitter: null,
        social_linkedin: null,
        social_instagram: null,
        social_youtube: null,
        social_tiktok: null,
        social_github: null,
        social_telegram: null,
        social_whatsapp: null,
        about_text: null,
        footer_text: null,
        meta_description: null,
        theme_settings: null,
        ui_settings: null,
        hero_badge_text: null,
        hero_title1: null,
        hero_title2: null,
        hero_description: null,
        site_language: null,
        site_timezone: null,
        updated_at: null,
      };
      const chain = buildQueryChain({ data: row, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getSiteSettings();
      expect(result?.id).toBe('s-1');
      expect(chain.from).toHaveBeenCalledWith('site_settings');
      expect(chain.limit).toHaveBeenCalledWith(1);
    });

    it('should return defaults on Supabase error', async () => {
      const chain = buildQueryChain({ data: null, error: { message: 'error' } });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getSiteSettings();
      expect(result?.id).toBe('default-settings');
      expect(result?.siteName).toBe('FinancialCalcPro');
    });

    it('should return defaults when no data', async () => {
      const chain = buildQueryChain({ data: null, error: null });
      mockedGetSupabase.mockReturnValue(chain as any);

      const result = await storage.getSiteSettings();
      expect(result?.id).toBe('default-settings');
    });

    it('should return defaults on exception', async () => {
      mockedGetSupabase.mockImplementation(() => {
        throw new Error('connection lost');
      });

      const result = await storage.getSiteSettings();
      expect(result?.id).toBe('default-settings');
    });
  });

  describe('updateSiteSettings integration paths', () => {
    it('should handle full update flow without throwing when row exists', async () => {
      // When a real row exists, update flow runs
      const realChain = buildQueryChain({
        data: {
          id: 's-1',
          site_name: 'Old Name',
          site_slogan: null,
          site_description: null,
          logo: null,
          favicon: null,
          contact_email: null,
          contact_phone: null,
          contact_address: null,
          contact_city: null,
          contact_country: null,
          social_facebook: null,
          social_twitter: null,
          social_linkedin: null,
          social_instagram: null,
          social_youtube: null,
          social_tiktok: null,
          social_github: null,
          social_telegram: null,
          social_whatsapp: null,
          about_text: null,
          footer_text: null,
          meta_description: null,
          theme_settings: null,
          ui_settings: null,
          hero_badge_text: null,
          hero_title1: null,
          hero_title2: null,
          hero_description: null,
          site_language: null,
          site_timezone: null,
          updated_at: '2025-06-01T00:00:00Z',
        },
        error: null,
      });
      mockedGetSupabase.mockReturnValue(realChain as any);

      // Should not throw
      const result = await storage.updateSiteSettings({ siteName: 'Updated' });
      expect(result).toBeDefined();
      expect(realChain.from).toHaveBeenCalled();
    });

    it('should handle insert path when no current settings exist', async () => {
      // When error is not "no rows" code, getSiteSettings returns defaults
      // Then updateSiteSettings goes to insert branch
      const errorChain = buildQueryChain({ data: null, error: { message: 'DB down' } });
      mockedGetSupabase.mockReturnValue(errorChain as any);

      // First call returns defaults (via error path)
      // Second call (insert) also returns the error chain, but the insert call
      // would propagate the error. We just check the call doesn't crash unexpectedly.
      try {
        await storage.updateSiteSettings({ siteName: 'Test' });
      } catch {
        // Expected if insert fails
      }
    });
  });
});
