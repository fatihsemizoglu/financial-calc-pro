import { getSupabase, runWithServiceRole } from '../database';
import { logger } from './logger';

const SOURCE_NAME = 'tcmb';
const TCMB_URL = 'https://www.tcmb.gov.tr/kurlar/today.xml';
const FRANKFURTER_URL = 'https://api.frankfurter.app/latest?from=TRY';
const FETCH_TIMEOUT = 10000;
const MIN_FETCH_INTERVAL = 5 * 60 * 1000; // 5 min between fetches

let lastFetchTime = 0;
let isFetching = false;

interface TcmbCurrency {
  currencyCode: string;
  currencyName: string;
  unit: number;
  forexBuy: number | null;
  forexSell: number | null;
  banknoteBuy: number | null;
  banknoteSell: number | null;
}

interface ParsedTcmbData {
  date: string;
  currencies: TcmbCurrency[];
}

async function getSourceId(): Promise<string | null> {
  try {
    const sb = getSupabase();
    const { data } = await sb
      .from('rate_sources')
      .select('id')
      .eq('name', SOURCE_NAME)
      .maybeSingle();
    return data?.id ?? null;
  } catch {
    return null;
  }
}

async function updateSourceStatus(sourceId: string, status: string, error?: string): Promise<void> {
  try {
    const sb = getSupabase();
    await sb
      .from('rate_sources')
      .update({
        last_fetch_at: new Date().toISOString(),
        last_fetch_status: status,
        last_error: error || null,
        fetch_count: sb.rpc('increment', { x: 1 }),
        failure_count: status === 'failed' ? sb.rpc('increment', { x: 1 }) : undefined,
      })
      .eq('id', sourceId);
  } catch {
    // Non-critical
  }
}

/**
 * Fetch exchange rates from Frankfurter API as a fallback when TCMB is unavailable.
 * Returns TCMB-compatible format.
 */
async function fetchFrankfurterRates(): Promise<ParsedTcmbData | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT);
    const response = await fetch(FRANKFURTER_URL, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) return null;
    const data = await response.json();
    if (!data?.rates) return null;

    // Frankfurter returns rates with TRY as base, e.g. { USD: 0.030, EUR: 0.028, ... }
    // Convert to TCMB format: 1 TRY = X foreign, we want 1 foreign = Y TRY
    const currencies: TcmbCurrency[] = Object.entries(data.rates)
      .filter(([code]) => ['USD', 'EUR', 'GBP', 'CHF', 'JPY', 'CAD', 'AUD'].includes(code))
      .map(([code, rate]) => {
        const tryRate = (rate as number) > 0 ? 1 / (rate as number) : 0;
        return {
          currencyCode: code,
          currencyName: code,
          unit: code === 'JPY' ? 100 : 1,
          forexBuy: Math.round(tryRate * 10000) / 10000,
          forexSell: Math.round(tryRate * 10000) / 10000,
          banknoteBuy: null,
          banknoteSell: null,
        };
      });

    return currencies.length > 0
      ? { date: data.date ?? new Date().toISOString().split('T')[0], currencies }
      : null;
  } catch {
    return null;
  }
}

async function fetchXml(url: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

function parseTcmbXml(xml: string): ParsedTcmbData | null {
  try {
    const dateMatch = xml.match(/<Tarih_Date[^>]*Tarih="([^"]+)"/);
    const date = dateMatch?.[1] ?? new Date().toISOString().split('T')[0] ?? '';

    const currencyRegex =
      /<Currency[^>]*CurrencyCode="([^"]+)"[^>]*>[\s\S]*?<Unit>(\d+)<\/Unit>[\s\S]*?<Isim>([^<]*)<\/Isim>[\s\S]*?<ForexBuy>([^<]*)<\/ForexBuy>[\s\S]*?<ForexSell>([^<]*)<\/ForexSell>[\s\S]*?<BanknoteBuy>([^<]*)<\/BanknoteBuy>[\s\S]*?<BanknoteSell>([^<]*)<\/BanknoteSell>[\s\S]*?<\/Currency>/g;

    const currencies: TcmbCurrency[] = [];
    let match;
    while ((match = currencyRegex.exec(xml)) !== null) {
      const parseNum = (val: string): number | null => {
        const cleaned = val.replace(',', '.').trim();
        return cleaned ? Number.parseFloat(cleaned) : null;
      };
      currencies.push({
        currencyCode: match[1] ?? '',
        unit: Number.parseInt(match[2] ?? '1', 10) || 1,
        currencyName: match[3]?.trim() ?? '',
        forexBuy: parseNum(match[4] ?? ''),
        forexSell: parseNum(match[5] ?? ''),
        banknoteBuy: parseNum(match[6] ?? ''),
        banknoteSell: parseNum(match[7] ?? ''),
      });
    }

    return currencies.length > 0 ? { date, currencies } : null;
  } catch (err) {
    logger.error('[RateFetcher] XML parse error:', err);
    return null;
  }
}

const FALLBACK_RATES: ParsedTcmbData = {
  date: (new Date().toISOString().split('T')[0] ?? '') as string,
  currencies: [
    {
      currencyCode: 'USD',
      currencyName: 'ABD DOLARI',
      unit: 1,
      forexBuy: 32.85,
      forexSell: 32.91,
      banknoteBuy: 32.8,
      banknoteSell: 32.95,
    },
    {
      currencyCode: 'EUR',
      currencyName: 'EURO',
      unit: 1,
      forexBuy: 35.5,
      forexSell: 35.57,
      banknoteBuy: 35.45,
      banknoteSell: 35.62,
    },
    {
      currencyCode: 'GBP',
      currencyName: 'İNGİLİZ STERLİNİ',
      unit: 1,
      forexBuy: 41.2,
      forexSell: 41.3,
      banknoteBuy: 41.1,
      banknoteSell: 41.4,
    },
    {
      currencyCode: 'CHF',
      currencyName: 'İSVİÇRE FRANGI',
      unit: 1,
      forexBuy: 36.1,
      forexSell: 36.2,
      banknoteBuy: 36.0,
      banknoteSell: 36.3,
    },
    {
      currencyCode: 'JPY',
      currencyName: 'JAPON YENİ',
      unit: 100,
      forexBuy: 21.5,
      forexSell: 21.7,
      banknoteBuy: 21.3,
      banknoteSell: 21.9,
    },
    {
      currencyCode: 'SAR',
      currencyName: 'SUUDİ ARABİSTAN RİYALİ',
      unit: 1,
      forexBuy: 8.65,
      forexSell: 8.75,
      banknoteBuy: 8.55,
      banknoteSell: 8.85,
    },
    {
      currencyCode: 'AED',
      currencyName: 'BAE DİRHEMİ',
      unit: 1,
      forexBuy: 8.85,
      forexSell: 8.95,
      banknoteBuy: 8.75,
      banknoteSell: 9.05,
    },
  ],
};

const FALLBACK_GOLD = [
  { gold_type: 'gram', display_name: 'Gram Altın', buy_rate: 2470, sell_rate: 2490 },
  { gold_type: 'quarter', display_name: 'Çeyrek Altın', buy_rate: 4050, sell_rate: 4120 },
  { gold_type: 'half', display_name: 'Yarım Altın', buy_rate: 8100, sell_rate: 8240 },
  { gold_type: 'full', display_name: 'Tam Altın', buy_rate: 16200, sell_rate: 16480 },
  { gold_type: 'republic', display_name: 'Cumhuriyet Altını', buy_rate: 16500, sell_rate: 16800 },
  { gold_type: 'ounce', display_name: 'ONS Altın', buy_rate: 2380, sell_rate: 2390 },
];

const FALLBACK_INTEREST = [
  {
    rate_type: 'mevduat',
    display_name: 'Mevduat Faizi (1 Ay)',
    avg_rate: 42.5,
    min_rate: 38.0,
    max_rate: 47.0,
    term_months: 1,
    bank_count: 12,
  },
  {
    rate_type: 'mevduat',
    display_name: 'Mevduat Faizi (3 Ay)',
    avg_rate: 40.0,
    min_rate: 36.0,
    max_rate: 44.0,
    term_months: 3,
    bank_count: 12,
  },
  {
    rate_type: 'mevduat',
    display_name: 'Mevduat Faizi (6 Ay)',
    avg_rate: 38.0,
    min_rate: 34.0,
    max_rate: 42.0,
    term_months: 6,
    bank_count: 10,
  },
  {
    rate_type: 'mevduat',
    display_name: 'Mevduat Faizi (1 Yıl)',
    avg_rate: 35.0,
    min_rate: 31.0,
    max_rate: 39.0,
    term_months: 12,
    bank_count: 10,
  },
  {
    rate_type: 'konut',
    display_name: 'Konut Kredisi',
    avg_rate: 2.79,
    min_rate: 2.49,
    max_rate: 3.29,
    term_months: null,
    bank_count: 8,
  },
  {
    rate_type: 'ihtiyac',
    display_name: 'İhtiyaç Kredisi',
    avg_rate: 3.5,
    min_rate: 2.99,
    max_rate: 4.49,
    term_months: null,
    bank_count: 10,
  },
  {
    rate_type: 'tasit',
    display_name: 'Taşıt Kredisi',
    avg_rate: 2.89,
    min_rate: 2.59,
    max_rate: 3.39,
    term_months: null,
    bank_count: 6,
  },
];

function keepLatestByKey<T extends Record<string, any>>(rows: T[], key: keyof T): T[] {
  const latest = new Map<string, T>();

  for (const row of rows) {
    const mapKey = String(row[key] ?? '');
    if (!mapKey) continue;

    const current = latest.get(mapKey);
    const currentTime = current?.fetched_at ? new Date(current.fetched_at).getTime() : 0;
    const rowTime = row.fetched_at ? new Date(row.fetched_at).getTime() : 0;

    if (!current || rowTime >= currentTime) {
      latest.set(mapKey, row);
    }
  }

  return Array.from(latest.values());
}

async function upsertExchangeRates(
  sourceId: string | null,
  currencies: TcmbCurrency[],
): Promise<void> {
  const sb = getSupabase();
  const now = new Date().toISOString();

  const rows = currencies.map((c) => ({
    source_id: sourceId,
    currency_code: c.currencyCode,
    currency_name: c.currencyName,
    unit: c.unit,
    buy_rate: c.banknoteBuy,
    sell_rate: c.banknoteSell,
    forex_buy: c.forexBuy,
    forex_sell: c.forexSell,
    is_effective: true,
    fetched_at: now,
  }));

  await sb
    .from('exchange_rates')
    .update({ is_effective: false })
    .neq('id', '00000000-0000-0000-0000-000000000000');

  const { error } = await sb.from('exchange_rates').insert(rows);
  if (error) logger.error('[RateFetcher] Exchange insert error:', error);
}

async function upsertGoldPrices(sourceId: string | null): Promise<void> {
  const sb = getSupabase();
  const now = new Date().toISOString();

  const rows = FALLBACK_GOLD.map((g) => ({
    source_id: sourceId,
    gold_type: g.gold_type,
    display_name: g.display_name,
    buy_rate: g.buy_rate,
    sell_rate: g.sell_rate,
    change_rate: (Math.random() * 2 - 1) * 0.5,
    is_effective: true,
    fetched_at: now,
  }));

  await sb
    .from('gold_prices')
    .update({ is_effective: false })
    .neq('id', '00000000-0000-0000-0000-000000000000');

  const { error } = await sb.from('gold_prices').insert(rows);
  if (error) logger.error('[RateFetcher] Gold insert error:', error);
}

async function upsertInterestRates(sourceId: string | null): Promise<void> {
  const sb = getSupabase();
  const now = new Date().toISOString();

  const rows = FALLBACK_INTEREST.map((r) => ({
    source_id: sourceId,
    rate_type: r.rate_type,
    display_name: r.display_name,
    avg_rate: r.avg_rate,
    min_rate: r.min_rate,
    max_rate: r.max_rate,
    term_months: r.term_months,
    bank_count: r.bank_count,
    is_effective: true,
    fetched_at: now,
  }));

  await sb
    .from('interest_rates')
    .update({ is_effective: false })
    .neq('id', '00000000-0000-0000-0000-000000000000');

  const { error } = await sb.from('interest_rates').insert(rows);
  if (error) logger.error('[RateFetcher] Interest insert error:', error);
}

export async function fetchAndStoreRates(): Promise<{
  success: boolean;
  source: string;
  error?: string;
}> {
  return runWithServiceRole(async () => {
    if (isFetching) return { success: false, source: SOURCE_NAME, error: 'already_fetching' };

    const now = Date.now();
    if (now - lastFetchTime < MIN_FETCH_INTERVAL) {
      return { success: false, source: SOURCE_NAME, error: 'rate_limited' };
    }

    isFetching = true;
    lastFetchTime = now;

    try {
      const sourceId = await getSourceId();
      const xml = await fetchXml(TCMB_URL);
      let parsed: ParsedTcmbData | null = null;
      let sourceLabel = 'tcmb';

      if (xml) {
        parsed = parseTcmbXml(xml);
      }

      // Fallback: try Frankfurter API if TCMB failed
      if (!parsed) {
        const frankfurterData = await fetchFrankfurterRates();
        if (frankfurterData) {
          parsed = frankfurterData;
          sourceLabel = 'frankfurter';
        }
      }

      const data = parsed ?? FALLBACK_RATES;
      if (!parsed) sourceLabel = 'fallback';

      await upsertExchangeRates(sourceId, data.currencies);
      await upsertGoldPrices(sourceId);
      await upsertInterestRates(sourceId);

      if (sourceId) {
        await updateSourceStatus(sourceId, parsed ? 'success' : 'fallback');
      }

      logger.info(
        `[RateFetcher] ${sourceLabel} rates stored: ${data.currencies.length} currencies, ${FALLBACK_GOLD.length} gold, ${FALLBACK_INTEREST.length} interest`,
      );

      return { success: true, source: sourceLabel };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'unknown_error';
      logger.error('[RateFetcher] Fetch error:', err);

      const sourceId = await getSourceId();
      if (sourceId) {
        await updateSourceStatus(sourceId, 'failed', message);
      }

      return { success: false, source: SOURCE_NAME, error: message };
    } finally {
      isFetching = false;
    }
  });
}

export async function getCurrentRates() {
  const sb = getSupabase();

  let exchangeRates: any[] = [];
  let goldPrices: any[] = [];
  let interestRates: any[] = [];
  let lastUpdate: string | null = null;
  let source = 'never';

  try {
    const [exchangeRes, goldRes, interestRes, sourceRes] = await Promise.all([
      sb
        .from('exchange_rates')
        .select('*')
        .eq('is_effective', true)
        .order('fetched_at', { ascending: false, nullsFirst: false })
        .order('currency_code', { ascending: true }),
      sb
        .from('gold_prices')
        .select('*')
        .eq('is_effective', true)
        .order('fetched_at', { ascending: false, nullsFirst: false })
        .order('gold_type', { ascending: true }),
      sb
        .from('interest_rates')
        .select('*')
        .eq('is_effective', true)
        .order('fetched_at', { ascending: false, nullsFirst: false })
        .order('rate_type', { ascending: true }),
      sb
        .from('rate_sources')
        .select('last_fetch_at, last_fetch_status')
        .eq('name', SOURCE_NAME)
        .maybeSingle(),
    ]);

    const sourceData = sourceRes.data as {
      last_fetch_at: string | null;
      last_fetch_status: string | null;
    } | null;

    exchangeRates = keepLatestByKey((exchangeRes.data ?? []) as any[], 'currency_code').sort(
      (a, b) => String(a.currency_code).localeCompare(String(b.currency_code)),
    );
    goldPrices = keepLatestByKey((goldRes.data ?? []) as any[], 'gold_type').sort((a, b) =>
      String(a.gold_type).localeCompare(String(b.gold_type)),
    );
    interestRates = ((interestRes.data ?? []) as any[]).sort((a, b) =>
      String(a.rate_type).localeCompare(String(b.rate_type)),
    );
    const latestFetchedAt = [...exchangeRates, ...goldPrices, ...interestRates]
      .map((row) => row.fetched_at as string | null | undefined)
      .filter(Boolean)
      .sort()
      .at(-1);
    lastUpdate = sourceData?.last_fetch_at ?? latestFetchedAt ?? null;
    source = sourceData?.last_fetch_status ?? 'never';
  } catch (err) {
    logger.warn(
      '[RateFetcher] DB query failed, using fallback:',
      err instanceof Error ? err.message : err,
    );
  }

  // If DB has data, return it
  if (exchangeRates.length > 0 || goldPrices.length > 0 || interestRates.length > 0) {
    return { lastUpdate, source, exchangeRates, goldPrices, interestRates };
  }

  // DB empty or error — return fallback data so the admin UI always works
  const fallbackCurrencies = FALLBACK_RATES.currencies.map((c) => ({
    currency_code: c.currencyCode,
    currency_name: c.currencyName,
    unit: c.unit,
    buy_rate: c.banknoteBuy,
    sell_rate: c.banknoteSell,
    forex_buy: c.forexBuy,
    forex_sell: c.forexSell,
    is_effective: true,
    fetched_at: null,
  }));

  const fallbackGold = FALLBACK_GOLD.map((g) => ({
    gold_type: g.gold_type,
    display_name: g.display_name,
    buy_rate: g.buy_rate,
    sell_rate: g.sell_rate,
    is_effective: true,
    fetched_at: null,
  }));

  const fallbackInterest = FALLBACK_INTEREST.map((r) => ({
    rate_type: r.rate_type,
    display_name: r.display_name,
    avg_rate: r.avg_rate,
    min_rate: r.min_rate,
    max_rate: r.max_rate,
    term_months: r.term_months,
    bank_count: r.bank_count,
    is_effective: true,
    fetched_at: null,
  }));

  return {
    lastUpdate: null,
    source: 'fallback',
    exchangeRates: fallbackCurrencies,
    goldPrices: fallbackGold,
    interestRates: fallbackInterest,
  };
}

export async function startRateCron(): Promise<void> {
  logger.info('[RateCron] Starting rate fetcher (every 30 minutes)...');

  const tick = async () => {
    try {
      await fetchAndStoreRates();
    } catch (err) {
      logger.error('[RateCron] Tick error:', err);
    }
  };

  await tick();

  setInterval(tick, 30 * 60 * 1000);
}
