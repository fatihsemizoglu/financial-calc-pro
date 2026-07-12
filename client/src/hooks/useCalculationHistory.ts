import { useState, useEffect, useCallback } from 'react';

export interface HistoryEntry {
  id: string;
  slug: string;
  title: string;
  category?: string;
  timestamp: number;
  formData: Record<string, string>;
  results: Record<string, number | string>;
}

const STORAGE_KEY = 'fc_calculation_history';
const MAX_ENTRIES = 10;

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // localStorage full or unavailable
  }
}

/**
 * Hook to manage calculation history in localStorage.
 * Stores the last 10 calculations with form data and results.
 */
export function useCalculationHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const addToHistory = useCallback((entry: Omit<HistoryEntry, 'timestamp'>) => {
    setHistory((prev) => {
      // Remove existing entry with same slug to avoid duplicates
      const filtered = prev.filter((e) => e.slug !== entry.slug);
      const updated: HistoryEntry[] = [{ ...entry, timestamp: Date.now() }, ...filtered].slice(
        0,
        MAX_ENTRIES,
      );
      saveHistory(updated);
      return updated;
    });
  }, []);

  const removeFromHistory = useCallback((slug: string) => {
    setHistory((prev) => {
      const updated = prev.filter((e) => e.slug !== slug);
      saveHistory(updated);
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  return { history, addToHistory, removeFromHistory, clearHistory };
}
