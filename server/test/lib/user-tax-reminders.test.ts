import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BEYANNAMELER, getOccurrencesInYear } from '../../../shared/tax-calendar-data';

// ── Mock'lar (vi.mock hoisted) ───────────────────────────────────────────────
// runWithServiceRole: gerçek RLS bypass'ı olmadan callback'i doğrudan çalıştırır.
vi.mock('../../database', () => ({
  getSupabase: vi.fn(),
  runWithServiceRole: vi.fn((fn: () => Promise<unknown>) => fn()),
}));

// Push katmanı ağ isteği yapmasın.
vi.mock('../../lib/push-notifications', () => ({
  filterSubscriptionsByPreferences: vi.fn(),
  sendPushNotification: vi.fn(),
  recordNotificationHistory: vi.fn().mockResolvedValue(undefined),
}));

import { getSupabase } from '../../database';
import {
  filterSubscriptionsByPreferences,
  sendPushNotification,
  recordNotificationHistory,
} from '../../lib/push-notifications';
import {
  dayDiff,
  toDateString,
  resolveBeyanname,
  processUserTaxReminders,
} from '../../lib/user-tax-reminders';

const mockedGetSupabase = vi.mocked(getSupabase);
const mockedFilter = vi.mocked(filterSubscriptionsByPreferences);
const mockedSend = vi.mocked(sendPushNotification);

const SUBSCRIPTION = {
  id: 'sub-1',
  endpoint: 'https://push.example.com/device-1',
  user_id: 'user-1',
  is_active: true,
} as never;

/** Supabase query chain'i: tüm metotlar chainable, awaited olduğunda `result` döner. */
function buildChain(result: { data?: unknown; error?: unknown }) {
  const chain: any = {};
  ['select', 'eq', 'in', 'order', 'limit', 'insert', 'update', 'delete', 'upsert'].forEach((m) => {
    chain[m] = vi.fn().mockReturnValue(chain);
  });
  chain.single = vi.fn().mockResolvedValue(result);
  chain.maybeSingle = vi.fn().mockResolvedValue(result);
  chain.then = (onFulfilled: any, onRejected: any) =>
    Promise.resolve(result).then(onFulfilled, onRejected);
  return chain;
}

/**
 * Gonderim motoru icin sahte Supabase istemcisi.
 * Tablo bazli sonuclar verilir; varsayilan olarak bos liste doner.
 */
function mockSupabase(tables: Record<string, { data?: unknown; error?: unknown }>) {
  const chains: Record<string, any> = {};
  mockedGetSupabase.mockReturnValue({
    from: vi.fn((table: string) => {
      const existing = chains[table];
      if (existing) return existing;
      const chain = buildChain(tables[table] ?? { data: [], error: null });
      chains[table] = chain;
      return chain;
    }),
  } as never);
  return chains;
}

function reminderRow(def: (typeof BEYANNAMELER)[number], daysBefore: number) {
  return {
    id: 'reminder-1',
    endpoint: SUBSCRIPTION.endpoint,
    user_id: 'user-1',
    tax_type: def.slug,
    display_name: def.display_name,
    days_before: daysBefore,
    link: def.link || null,
    is_active: true,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  };
}

describe('user-tax-reminders', () => {
  describe('dayDiff', () => {
    it('should return 0 for the same calendar day regardless of time', () => {
      const now = new Date(2026, 8, 18, 9, 30);
      const target = new Date(2026, 8, 18, 23, 59, 59);
      expect(dayDiff(target, now)).toBe(0);
    });

    it('should return positive days for future dates', () => {
      const now = new Date(2026, 8, 18, 12, 0);
      const target = new Date(2026, 8, 21, 23, 59, 59);
      expect(dayDiff(target, now)).toBe(3);
    });

    it('should return negative days for past dates', () => {
      const now = new Date(2026, 8, 18);
      const target = new Date(2026, 8, 15, 23, 59, 59);
      expect(dayDiff(target, now)).toBe(-3);
    });

    it('should handle month boundaries', () => {
      const now = new Date(2026, 8, 30);
      const target = new Date(2026, 9, 3, 23, 59, 59);
      expect(dayDiff(target, now)).toBe(3);
    });

    it('should handle year boundaries', () => {
      const now = new Date(2026, 11, 30);
      const target = new Date(2027, 0, 2, 23, 59, 59);
      expect(dayDiff(target, now)).toBe(3);
    });
  });

  describe('toDateString', () => {
    it('should format date as YYYY-MM-DD with zero padding', () => {
      expect(toDateString(new Date(2026, 0, 5))).toBe('2026-01-05');
      expect(toDateString(new Date(2026, 11, 26))).toBe('2026-12-26');
    });
  });

  describe('resolveBeyanname', () => {
    it('should resolve by slug', () => {
      const def = resolveBeyanname('kdv-beyannamesi');
      expect(def).toBeDefined();
      expect(def?.tax_type).toBe('kdv');
      expect(def?.display_name).toBe('KDV Beyannamesi');
    });

    it('should resolve by tax_type', () => {
      const def = resolveBeyanname('kdv');
      expect(def).toBeDefined();
      expect(def?.slug).toBe('kdv-beyannamesi');
    });

    it('should return null for unknown types', () => {
      expect(resolveBeyanname('bilinmeyen-vergi')).toBeNull();
      expect(resolveBeyanname('')).toBeNull();
    });

    it('every definition should have reminder-essential fields', () => {
      // Gonderim motoru bu alanlara guvenir
      const def = resolveBeyanname('muhtasar-beyannamesi');
      expect(def?.display_name).toBeTruthy();
      expect(typeof def?.link).toBe('string');
    });
  });

  describe('BEYANNAMELER link tutarliligi', () => {
    it('tum ic baglantilar gecerli /hesaplama/ rotasini kullanmali', () => {
      // Regresyon: veri eskiden '/hesapla/...' kullaniyordu; bu hem
      // TaxCalendarPage butonunu hem push bildirim derin baglantisini kiriyordu.
      const internalLinks = BEYANNAMELER.map((b) => b.link).filter(
        (link): link is string => !!link && link.startsWith('/'),
      );
      expect(internalLinks.length).toBeGreaterThan(0);
      for (const link of internalLinks) {
        expect(link.startsWith('/hesaplama/')).toBe(true);
      }
    });

    it('her beyanname icin son tarih uretimi en az bir olgu vermeli', () => {
      for (const def of BEYANNAMELER) {
        expect(getOccurrencesInYear(def, 2027).length).toBeGreaterThan(0);
      }
    });
  });
});

describe('processUserTaxReminders', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedFilter.mockResolvedValue({
      allowed: [SUBSCRIPTION],
      skippedCategory: 0,
      skippedQuietHours: 0,
    } as never);
    mockedSend.mockResolvedValue({ success: true, statusCode: 201 } as never);
  });

  /** Ilk olgusu olan beyannameyi secip `now` anini son tarihten N gun geriye kurar. */
  function buildDueScenario(daysBefore = 3) {
    for (const def of BEYANNAMELER) {
      const occ = getOccurrencesInYear(def, 2027)[0];
      if (!occ) continue;
      const now = new Date(occ.getFullYear(), occ.getMonth(), occ.getDate() - daysBefore, 9, 0);
      return { def, deadline: occ, now, deadlineStr: toDateString(occ) };
    }
    throw new Error('Takvim verisinde olgu bulunamadi');
  }

  it('son tarihe tam N gun kala push gonderir ve log yazar', async () => {
    const { def, now, deadlineStr } = buildDueScenario(3);
    const chains = mockSupabase({
      user_tax_reminders: { data: [reminderRow(def, 3)], error: null },
      tax_reminder_log: { data: [], error: null },
      push_subscriptions: { data: [SUBSCRIPTION], error: null },
    });

    const result = await processUserTaxReminders(now);

    expect(result.sent).toBe(1);
    expect(result.failed).toBe(0);
    expect(mockedSend).toHaveBeenCalledTimes(1);
    const payload = mockedSend.mock.calls[0]?.[1] as { title: string; url: string };
    expect(payload.title).toContain(def.display_name);
    expect(payload.url).toBe(def.link || '/vergi-takvimi');
    expect(chains.tax_reminder_log.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        reminder_id: 'reminder-1',
        deadline_date: deadlineStr,
        status: 'sent',
      }),
    );
  });

  it('tercih filtresi (Phase 5) reddederse gonderim yapmaz', async () => {
    const { def, now } = buildDueScenario(3);
    mockSupabase({
      user_tax_reminders: { data: [reminderRow(def, 3)], error: null },
      tax_reminder_log: { data: [], error: null },
      push_subscriptions: { data: [SUBSCRIPTION], error: null },
    });
    mockedFilter.mockResolvedValue({
      allowed: [],
      skippedCategory: 1,
      skippedQuietHours: 0,
    } as never);

    const result = await processUserTaxReminders(now);

    expect(mockedSend).not.toHaveBeenCalled();
    expect(result.sent).toBe(0);
    expect(result.skippedCategory).toBe(1);
  });

  it('sessiz saat nedeniyle atlananlar sayilir', async () => {
    const { def, now } = buildDueScenario(3);
    mockSupabase({
      user_tax_reminders: { data: [reminderRow(def, 3)], error: null },
      tax_reminder_log: { data: [], error: null },
      push_subscriptions: { data: [SUBSCRIPTION], error: null },
    });
    mockedFilter.mockResolvedValue({
      allowed: [],
      skippedCategory: 0,
      skippedQuietHours: 1,
    } as never);

    const result = await processUserTaxReminders(now);

    expect(mockedSend).not.toHaveBeenCalled();
    expect(result.skippedQuietHours).toBe(1);
  });

  it('ayni olgu icin log kaydi varsa tekrar gonderim yapmaz (dedupe)', async () => {
    const { def, now, deadlineStr } = buildDueScenario(3);
    const chains = mockSupabase({
      user_tax_reminders: { data: [reminderRow(def, 3)], error: null },
      tax_reminder_log: { data: [{ reminder_id: 'reminder-1', deadline_date: deadlineStr }] },
      push_subscriptions: { data: [SUBSCRIPTION], error: null },
    });

    const result = await processUserTaxReminders(now);

    expect(mockedSend).not.toHaveBeenCalled();
    expect(result.sent).toBe(0);
    expect(chains.tax_reminder_log.insert).not.toHaveBeenCalled();
  });

  it('son tarihe kalan gun sayisi uyusmuyorsa gonderim yapmaz', async () => {
    const { def, deadline } = buildDueScenario(3);
    // Son tarihten 10 gun once: days_before=3 ile eslesmez
    const offDay = new Date(deadline.getFullYear(), deadline.getMonth(), deadline.getDate() - 10);
    mockSupabase({
      user_tax_reminders: { data: [reminderRow(def, 3)], error: null },
      tax_reminder_log: { data: [], error: null },
      push_subscriptions: { data: [SUBSCRIPTION], error: null },
    });

    const result = await processUserTaxReminders(offDay);

    expect(mockedSend).not.toHaveBeenCalled();
    expect(result.sent).toBe(0);
  });

  it('bilinmeyen vergi turu skippedNoDeadline olarak sayilir', async () => {
    mockSupabase({
      user_tax_reminders: {
        data: [{ ...reminderRow(BEYANNAMELER[0]!, 3), tax_type: 'bilinmeyen-vergi' }],
        error: null,
      },
      tax_reminder_log: { data: [], error: null },
      push_subscriptions: { data: [SUBSCRIPTION], error: null },
    });

    const result = await processUserTaxReminders(new Date(2027, 0, 15));

    expect(mockedSend).not.toHaveBeenCalled();
    expect(result.skippedNoDeadline).toBe(1);
  });

  it('push aboneligi bulunamazsa gonderim yapmaz', async () => {
    const { def, now } = buildDueScenario(3);
    mockSupabase({
      user_tax_reminders: { data: [reminderRow(def, 3)], error: null },
      tax_reminder_log: { data: [], error: null },
      push_subscriptions: { data: [], error: null },
    });

    const result = await processUserTaxReminders(now);

    expect(mockedSend).not.toHaveBeenCalled();
    expect(result.sent).toBe(0);
  });

  it('gonderim basarisiz olursa failed sayaci ve log durumu kullanilir', async () => {
    const { def, now, deadlineStr } = buildDueScenario(3);
    const chains = mockSupabase({
      user_tax_reminders: { data: [reminderRow(def, 3)], error: null },
      tax_reminder_log: { data: [], error: null },
      push_subscriptions: { data: [SUBSCRIPTION], error: null },
    });
    mockedSend.mockResolvedValue({ success: false, statusCode: 410, error: 'gone' } as never);

    const result = await processUserTaxReminders(now);

    expect(result.sent).toBe(0);
    expect(result.failed).toBe(1);
    expect(recordNotificationHistory).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'failed', statusCode: 410 }),
    );
    expect(chains.tax_reminder_log.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        deadline_date: deadlineStr,
        status: 'failed',
        error_message: 'gone',
      }),
    );
  });

  it('aktif hatirlatici yoksa hicbir sey yapmaz', async () => {
    mockSupabase({ user_tax_reminders: { data: [], error: null } });

    const result = await processUserTaxReminders(new Date(2027, 0, 15));

    expect(result).toEqual({
      sent: 0,
      skippedCategory: 0,
      skippedQuietHours: 0,
      failed: 0,
      skippedNoDeadline: 0,
    });
    expect(mockedSend).not.toHaveBeenCalled();
  });

  it('hatirlatici listesi hata donerse sessizce cikar', async () => {
    mockSupabase({ user_tax_reminders: { data: null, error: { message: 'DB down' } } });

    const result = await processUserTaxReminders(new Date(2027, 0, 15));

    expect(result.sent).toBe(0);
    expect(mockedSend).not.toHaveBeenCalled();
  });
});
