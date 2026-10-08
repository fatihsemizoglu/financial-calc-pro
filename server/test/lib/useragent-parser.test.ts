import { describe, it, expect } from 'vitest';
import { parseUserAgent, extractSearchTerm } from '../../lib/useragent-parser';

describe('parseUserAgent — operating system', () => {
  it('classifies iPhone as iOS even though the UA embeds "like Mac OS X"', () => {
    const ua =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    expect(parseUserAgent(ua).os).toBe('iOS');
  });

  it('classifies iPad as iOS (iPad UAs embed "CPU OS ... like Mac OS X")', () => {
    const ua =
      'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1';
    expect(parseUserAgent(ua).os).toBe('iOS');
  });

  it('classifies iPod as iOS', () => {
    const ua =
      'Mozilla/5.0 (iPod touch; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1';
    expect(parseUserAgent(ua).os).toBe('iOS');
  });

  it('classifies a real Mac as macOS', () => {
    const ua =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';
    expect(parseUserAgent(ua).os).toBe('macOS');
  });

  it('classifies Android', () => {
    const ua =
      'Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
    expect(parseUserAgent(ua).os).toBe('Android');
  });

  it('classifies Windows', () => {
    const ua =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';
    expect(parseUserAgent(ua).os).toBe('Windows');
  });

  it('classifies Chromebooks as Chrome OS (UA uses the "CrOS" token)', () => {
    const ua =
      'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36';
    expect(parseUserAgent(ua).os).toBe('Chrome OS');
    const arm =
      'Mozilla/5.0 (X11; CrOS aarch64 14989.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36';
    expect(parseUserAgent(arm).os).toBe('Chrome OS');
  });

  it('classifies Linux (must not be swallowed by the Chrome OS check)', () => {
    const ua =
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
    expect(parseUserAgent(ua).os).toBe('Linux');
  });

  it('returns Unknown for empty input and Other for unrecognized UAs', () => {
    expect(parseUserAgent('').os).toBe('Unknown');
    expect(parseUserAgent('some-unknown-client/1.0').os).toBe('Other');
  });
});

describe('parseUserAgent — device type', () => {
  it('detects mobile, tablet and desktop', () => {
    expect(
      parseUserAgent(
        'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
      ).device,
    ).toBe('Mobile');
    expect(
      parseUserAgent(
        'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
      ).device,
    ).toBe('Tablet');
    expect(
      parseUserAgent(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
      ).device,
    ).toBe('Desktop');
    // Android tablet (no "Mobile" token) must stay Tablet — locks the
    // android(?!.*mobile) branch of the device regex.
    expect(
      parseUserAgent(
        'Mozilla/5.0 (Linux; Android 9; SM-T510) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36',
      ).device,
    ).toBe('Tablet');
  });
});

describe('parseUserAgent — browser', () => {
  it('detects common browsers', () => {
    const chrome =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';
    const firefox =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0';
    const safari =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';
    const edge =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36 Edg/125.0.0.0';
    expect(parseUserAgent(chrome).browser).toBe('Chrome');
    expect(parseUserAgent(firefox).browser).toBe('Firefox');
    expect(parseUserAgent(safari).browser).toBe('Safari');
    expect(parseUserAgent(edge).browser).toBe('Edge');
  });
});

describe('extractSearchTerm', () => {
  it('extracts from Google, Yandex and Bing referrers', () => {
    expect(extractSearchTerm('https://www.google.com/search?q=maa%C5%9F+hesaplama')).toBe(
      'maaş hesaplama',
    );
    expect(extractSearchTerm('https://yandex.com/search/?text=vergi+hesaplama')).toBe(
      'vergi hesaplama',
    );
    expect(extractSearchTerm('https://www.bing.com/search?q=bes+hesaplama')).toBe('bes hesaplama');
  });

  it('returns null for non-search referrers, malformed URLs and empty input', () => {
    expect(extractSearchTerm('https://financialcalcpro.vercel.app/hesaplamalar')).toBeNull();
    expect(extractSearchTerm('not a url')).toBeNull();
    expect(extractSearchTerm('')).toBeNull();
  });
});
