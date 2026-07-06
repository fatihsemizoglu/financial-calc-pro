import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

export interface BasketItem {
  id: string;
  slug: string;
  title: string;
  category?: string;
  timestamp: number;
  formData: Record<string, string>;
  results: Record<string, number | string>;
}

interface ComparisonBasketContextType {
  items: BasketItem[];
  addItem: (item: Omit<BasketItem, 'id' | 'timestamp'>) => void;
  removeItem: (id: string) => void;
  clearBasket: () => void;
  isInBasket: (slug: string) => boolean;
  itemCount: number;
}

const STORAGE_KEY = 'fc_comparison_basket';
const MAX_ITEMS = 5;

function loadBasket(): BasketItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBasket(items: BasketItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // localStorage full
  }
}

function nanoid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

const ComparisonBasketContext = createContext<ComparisonBasketContextType | null>(null);

export function ComparisonBasketProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BasketItem[]>([]);

  useEffect(() => {
    setItems(loadBasket());
  }, []);

  const addItem = useCallback((item: Omit<BasketItem, 'id' | 'timestamp'>) => {
    setItems((prev) => {
      if (prev.some((i) => i.slug === item.slug)) return prev;
      const updated: BasketItem[] = [
        { ...item, id: nanoid(), timestamp: Date.now() },
        ...prev,
      ].slice(0, MAX_ITEMS);
      saveBasket(updated);
      return updated;
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      saveBasket(updated);
      return updated;
    });
  }, []);

  const clearBasket = useCallback(() => {
    setItems([]);
    saveBasket([]);
  }, []);

  const isInBasket = useCallback((slug: string) => items.some((i) => i.slug === slug), [items]);

  return (
    <ComparisonBasketContext.Provider
      value={{ items, addItem, removeItem, clearBasket, isInBasket, itemCount: items.length }}
    >
      {children}
    </ComparisonBasketContext.Provider>
  );
}

export function useComparisonBasket(): ComparisonBasketContextType {
  const ctx = useContext(ComparisonBasketContext);
  if (!ctx) throw new Error('useComparisonBasket must be used within ComparisonBasketProvider');
  return ctx;
}
