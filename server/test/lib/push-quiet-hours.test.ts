import { describe, it, expect } from 'vitest';
import { isInQuietHours } from '../../lib/push-notifications';

/**
 * Sessiz saat penceresi hesaplaması için birim testler.
 * isInQuietHours saf fonksiyondur — sadece Intl üzerinden saat dilimi
 * dönüşümü yapar, ağ/DB bağımlılığı yoktur.
 */

// 2026-08-26 12:00 Europe/Istanbul (yaz saati: UTC+3) → UTC 09:00
const NOON_IST = new Date('2026-08-26T09:00:00.000Z');
// 2026-08-26 23:30 Europe/Istanbul → UTC 20:30
const LATE_NIGHT_IST = new Date('2026-08-26T20:30:00.000Z');
// 2026-08-27 06:00 Europe/Istanbul → UTC 03:00
const EARLY_MORNING_IST = new Date('2026-08-27T03:00:00.000Z');

describe('isInQuietHours', () => {
  it('devre dışı olduğunda false döner', () => {
    expect(
      isInQuietHours(
        {
          quiet_hours_enabled: false,
          quiet_hours_start: '22:00',
          quiet_hours_end: '08:00',
        },
        LATE_NIGHT_IST,
      ),
    ).toBe(false);
  });

  it('eksik başlangıç/bitiş saatinde false döner', () => {
    expect(isInQuietHours({ quiet_hours_enabled: true }, NOON_IST)).toBe(false);
    expect(
      isInQuietHours({ quiet_hours_enabled: true, quiet_hours_start: '22:00' }, NOON_IST),
    ).toBe(false);
  });

  it('gündüz saatlerinde (pencere dışı) false döner', () => {
    expect(
      isInQuietHours(
        {
          quiet_hours_enabled: true,
          quiet_hours_start: '22:00',
          quiet_hours_end: '08:00',
          timezone: 'Europe/Istanbul',
        },
        NOON_IST,
      ),
    ).toBe(false);
  });

  it('gece yarısını saran pencerede (22:00 → 08:00) true döner', () => {
    const prefs = {
      quiet_hours_enabled: true,
      quiet_hours_start: '22:00',
      quiet_hours_end: '08:00',
      timezone: 'Europe/Istanbul',
    };
    expect(isInQuietHours(prefs, LATE_NIGHT_IST)).toBe(true);
    expect(isInQuietHours(prefs, EARLY_MORNING_IST)).toBe(true);
  });

  it('aynı gün içindeki pencereyi (13:00 → 15:00) doğru değerlendirir', () => {
    const prefs = {
      quiet_hours_enabled: true,
      quiet_hours_start: '13:00',
      quiet_hours_end: '15:00',
      timezone: 'Europe/Istanbul',
    };
    // 14:00 IST
    expect(isInQuietHours(prefs, new Date('2026-08-26T11:00:00.000Z'))).toBe(true);
    // 16:00 IST
    expect(isInQuietHours(prefs, new Date('2026-08-26T13:00:00.000Z'))).toBe(false);
  });

  it('saat dilimi çevirisini uygular', () => {
    const prefs = {
      quiet_hours_enabled: true,
      quiet_hours_start: '23:00',
      quiet_hours_end: '07:00',
    };
    // 21:00 EST (UTC-5) = 05:00 UTC+2... farklı tz kontrolü:
    // NY saatiyle 02:00 (pencere içinde), İstanbul saatiyle 09:00 (pencere dışı)
    expect(
      isInQuietHours({ ...prefs, timezone: 'America/New_York' }, new Date('2026-01-15T07:00:00Z')),
    ).toBe(true);
    expect(
      isInQuietHours({ ...prefs, timezone: 'Europe/Istanbul' }, new Date('2026-01-15T07:00:00Z')),
    ).toBe(false);
  });

  it('geçersiz saat formatında false döner', () => {
    expect(
      isInQuietHours(
        {
          quiet_hours_enabled: true,
          quiet_hours_start: 'abc',
          quiet_hours_end: '08:00',
        },
        LATE_NIGHT_IST,
      ),
    ).toBe(false);
  });
});
