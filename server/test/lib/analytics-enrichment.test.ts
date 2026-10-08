import { describe, it, expect, vi, beforeEach } from 'vitest';
import { enrichAnalytics } from '../../lib/analytics-enrichment';
import { lookupIP } from '../../lib/geoip';

// Mock MaxMind GeoIP so tests don't depend on the local .mmdb file.
// The mock factory replaces the module resolved by enrichAnalytics' dynamic
// `await import('./geoip')`.
vi.mock('../../lib/geoip', () => ({
  lookupIP: vi.fn(async (ip: string) => {
    if (ip === '8.8.8.8') {
      return {
        country: 'United States',
        countryCode: 'US',
        city: 'Mountain View',
        region: 'California',
        timezone: 'America/Los_Angeles',
        latitude: 37.422,
        longitude: -122.084,
      };
    }
    if (ip === '88.241.0.1') {
      return {
        country: 'Turkey',
        countryCode: 'TR',
        city: 'Istanbul',
        region: 'Istanbul',
        timezone: 'Europe/Istanbul',
        latitude: 41.0108,
        longitude: 28.9482,
      };
    }
    return null;
  }),
}));

const mockedLookupIP = vi.mocked(lookupIP);

beforeEach(() => {
  mockedLookupIP.mockClear();
});

describe('enrichAnalytics — client IP resolution', () => {
  it('takes the FIRST value of a comma-separated X-Forwarded-For list', async () => {
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': '88.241.0.1, 10.0.0.1, 192.168.1.5' },
    });
    expect(r.ip).toBe('88.241.0.1');
    expect(r.country).toBe('Turkey');
    expect(r.city).toBe('Istanbul');
  });

  it('handles X-Forwarded-For as an array header by using the first element', async () => {
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': ['88.241.0.1', '10.0.0.1'] },
    });
    expect(r.ip).toBe('88.241.0.1');
    expect(mockedLookupIP).toHaveBeenCalledWith('88.241.0.1');
  });

  it('trims whitespace around the X-Forwarded-For values', async () => {
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': '  8.8.8.8  , 10.0.0.1' },
    });
    expect(r.ip).toBe('8.8.8.8');
    expect(r.country).toBe('United States');
  });

  it('falls back to the socket remote address when X-Forwarded-For is absent', async () => {
    const r = await enrichAnalytics({
      headers: {},
      socket: { remoteAddress: '203.0.113.7' },
    });
    expect(r.ip).toBe('203.0.113.7');
    expect(mockedLookupIP).toHaveBeenCalledWith('203.0.113.7');
  });

  it('falls back to "unknown" when neither header nor socket is present', async () => {
    const r = await enrichAnalytics({ headers: {} });
    expect(r.ip).toBe('unknown');
    expect(mockedLookupIP).not.toHaveBeenCalled();
  });

  it('falls back to the socket address when X-Forwarded-For is an empty string', async () => {
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': '' },
      socket: { remoteAddress: '203.0.113.9' },
    });
    expect(r.ip).toBe('203.0.113.9');
  });
});

describe('enrichAnalytics — private-IP pre-filter', () => {
  it('skips GeoIP for 192.168.x addresses (geo fields stay null)', async () => {
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': '192.168.1.5' },
    });
    expect(r.ip).toBe('192.168.1.5');
    expect(r.country).toBeNull();
    expect(r.city).toBeNull();
    expect(mockedLookupIP).not.toHaveBeenCalled();
  });

  it('skips GeoIP for 10.x addresses (geo fields stay null)', async () => {
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': '10.0.0.42' },
    });
    expect(r.country).toBeNull();
    expect(mockedLookupIP).not.toHaveBeenCalled();
  });
});

describe('enrichAnalytics — GeoIP edge cases', () => {
  it('keeps the record with null geo when lookupIP returns null (unknown address)', async () => {
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': '203.0.113.50' },
    });
    expect(r.ip).toBe('203.0.113.50');
    expect(r.country).toBeNull();
    expect(r.city).toBeNull();
    expect(r.latitude).toBeNull();
    expect(r.longitude).toBeNull();
  });

  it('degrades gracefully when lookupIP throws', async () => {
    mockedLookupIP.mockRejectedValueOnce(new Error('reader exploded'));
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': '8.8.8.8' },
    });
    expect(r.ip).toBe('8.8.8.8');
    expect(r.country).toBeNull();
  });

  it('passes IPv4-mapped IPv6 addresses through unchanged', async () => {
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': '::ffff:8.8.8.8' },
    });
    expect(r.ip).toBe('::ffff:8.8.8.8');
    expect(mockedLookupIP).toHaveBeenCalledWith('::ffff:8.8.8.8');
  });
});

describe('enrichAnalytics — UA and referrer enrichment', () => {
  it('parses device/browser/OS and extracts the search term from the referrer', async () => {
    const r = await enrichAnalytics({
      headers: {
        'x-forwarded-for': '8.8.8.8',
        'user-agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
        referer: 'https://www.google.com/search?q=maa%C5%9F+hesaplama',
      },
    });
    expect(r.device).toBe('Mobile');
    expect(r.browser).toBe('Safari');
    expect(r.os).toBe('iOS');
    expect(r.searchTerm).toBe('maaş hesaplama');
    expect(r.referrer).toBe('https://www.google.com/search?q=maa%C5%9F+hesaplama');
  });

  it('falls back to "referrer" spelling and empty defaults', async () => {
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': '8.8.8.8', referrer: 'https://financialcalcpro.vercel.app/' },
    });
    expect(r.referrer).toBe('https://financialcalcpro.vercel.app/');
    expect(r.searchTerm).toBeNull();
    expect(r.userAgent).toBe('');
  });

  it('returns Unknown device/browser/OS defaults for an empty user agent', async () => {
    const r = await enrichAnalytics({
      headers: { 'x-forwarded-for': '8.8.8.8' },
    });
    expect(r.device).toBe('Unknown');
    expect(r.browser).toBe('Unknown');
    expect(r.os).toBe('Unknown');
  });
});
