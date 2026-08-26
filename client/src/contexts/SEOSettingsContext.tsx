import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettingsPayload } from '@/types/settings';

export interface SEOSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  ogImage: string;
  twitterHandle: string;
  canonicalUrl: string;
  noIndex: boolean;
  noFollow: boolean;
  structuredData: Record<string, unknown>;
}

export interface SEOContextValue {
  seo: SEOSettings;
  setSeo: (seo: Partial<SEOSettings>) => void;
  isDirty: boolean;
}

const defaultSEO: SEOSettings = {
  metaTitle: '',
  metaDescription: '',
  keywords: [],
  ogImage: '',
  twitterHandle: '',
  canonicalUrl: '',
  noIndex: false,
  noFollow: false,
  structuredData: {},
};

const SEOContext = createContext<SEOContextValue | null>(null);

interface SEOProviderProps {
  children: ReactNode;
}

export function SEOProvider({ children }: SEOProviderProps) {
  const [seo, setSeoState] = useState<SEOSettings>(defaultSEO);
  const [isDirty, setIsDirty] = useState(false);

  const { data: serverSettings } = useQuery<SiteSettingsPayload>({
    queryKey: ['/api/settings'],
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (serverSettings?.seo) {
      try {
        const seoData =
          typeof serverSettings.seo === 'string'
            ? JSON.parse(serverSettings.seo)
            : serverSettings.seo;
        setSeoState((prev) => ({ ...prev, ...seoData }));
      } catch {
        // Ignore parse errors and keep previous SEO state
      }
    }
  }, [serverSettings]);

  const setSeo = useCallback((newSeo: Partial<SEOSettings>) => {
    setSeoState((prev) => {
      setIsDirty(true);
      return { ...prev, ...newSeo };
    });
  }, []);

  const value = useMemo<SEOContextValue>(() => ({ seo, setSeo, isDirty }), [seo, setSeo, isDirty]);

  return <SEOContext.Provider value={value}>{children}</SEOContext.Provider>;
}

export function useSEO() {
  const context = useContext(SEOContext);
  if (!context) {
    throw new Error('useSEO must be used within a SEOProvider');
  }
  return context;
}
