import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { RatesResponse } from '@shared/schema';

const REFRESH_INTERVAL = 5 * 60 * 1000;

interface FormatOptions {
  locale?: string;
  decimals?: number;
}

export function useRates() {
  const { data, isLoading, error, refetch } = useQuery<RatesResponse>({
    queryKey: ['/api/rates'],
    refetchInterval: REFRESH_INTERVAL,
    staleTime: 60 * 1000,
  });

  const formatRate = useCallback(
    (value: number | null | undefined, opts?: FormatOptions): string => {
      if (value == null) return '-';
      return value.toLocaleString(opts?.locale ?? 'tr-TR', {
        minimumFractionDigits: opts?.decimals ?? 4,
        maximumFractionDigits: opts?.decimals ?? 4,
      });
    },
    [],
  );

  const formatChange = useCallback((change: number | null | undefined): string => {
    if (change == null) return '';
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}%`;
  }, []);

  const getChangeClass = useCallback((change: number | null | undefined): string => {
    if (change == null) return 'text-slate-500';
    if (change > 0) return 'text-emerald-600';
    if (change < 0) return 'text-red-600';
    return 'text-slate-500';
  }, []);

  const getCurrencyByCode = useCallback(
    (code: string) => {
      return (
        data?.exchangeRates?.find((r) => r.currency_code.toUpperCase() === code.toUpperCase()) ??
        null
      );
    },
    [data],
  );

  const getGoldByType = useCallback(
    (type: string) => {
      return data?.goldPrices?.find((g) => g.gold_type === type) ?? null;
    },
    [data],
  );

  const getInterestByType = useCallback(
    (type: string, termMonths?: number) => {
      return (
        data?.interestRates?.find(
          (r) => r.rate_type === type && (termMonths == null || r.term_months === termMonths),
        ) ?? null
      );
    },
    [data],
  );

  return {
    rates: data ?? null,
    isLoading,
    error,
    refetch,
    formatRate,
    formatChange,
    getChangeClass,
    getCurrencyByCode,
    getGoldByType,
    getInterestByType,
  };
}

export function useRate(currencyCode: string) {
  const { getCurrencyByCode, rates, isLoading } = useRates();
  const rate = getCurrencyByCode(currencyCode);
  return { rate, allRates: rates, isLoading };
}

export function useGoldPrice(goldType: string) {
  const { getGoldByType, rates, isLoading } = useRates();
  const gold = getGoldByType(goldType);
  return { gold, allRates: rates, isLoading };
}

export function useInterestRate(rateType: string, termMonths?: number) {
  const { getInterestByType, rates, isLoading } = useRates();
  const interest = getInterestByType(rateType, termMonths);
  return { interest, allRates: rates, isLoading };
}
