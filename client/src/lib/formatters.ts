/**
 * Finansal formatlama yardımcı fonksiyonları
 */

/**
 * Para birimi formatlayıcı - Türk Lirası, Dolar, Euro, Pound için
 */
export function formatCurrency(
  value: number,
  currency: "TRY" | "USD" | "EUR" | "GBP" = "TRY",
  locale: string = "tr-TR"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Basit sayı formatlayıcı (binlik ayracı ile)
 */
export function formatNumber(
  value: number,
  locale: string = "tr-TR"
): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Percentage formatter
 */
export function formatPercentage(
  value: number,
  decimals: number = 2,
  locale: string = "tr-TR"
): string {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
}

/**
 * Date formatter for financial dates
 */
export function formatDate(
  date: Date | string,
  locale: string = "tr-TR"
): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(dateObj);
}

/**
 * Compact number formatter (1K, 1M, 1B)
 */
export function formatCompact(
  value: number,
  locale: string = "tr-TR"
): string {
  return new Intl.NumberFormat(locale, {
    notation: "compact",
    compactDisplay: "short",
  }).format(value);
}

/**
 * Para birimi sembolü döndürür
 */
export function getCurrencySymbol(currency: "TRY" | "USD" | "EUR" | "GBP"): string {
  const symbols: Record<string, string> = {
    TRY: "₺",
    USD: "$",
    EUR: "€",
    GBP: "£",
  };
  return symbols[currency] || "₺";
}

/**
 * Türkçe para birimi adı döndürür
 */
export function getCurrencyName(currency: "TRY" | "USD" | "EUR" | "GBP"): string {
  const names: Record<string, string> = {
    TRY: "Türk Lirası",
    USD: "Amerikan Doları",
    EUR: "Euro",
    GBP: "İngiliz Sterlini",
  };
  return names[currency] || "Türk Lirası";
}
