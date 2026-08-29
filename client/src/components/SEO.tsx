import { useSEO } from '@/hooks/useSEO';

interface SEOProps {
  title: string;
  description: string;
  keywords?: string | string[];
  ogImage?: string;
  canonicalUrl?: string;
}

/**
 * SEO Component — `useSEO` hook'u üzerine ince bir sarmalayıcı.
 *
 * Eski, bağımsız react-helmet-async implementasyonunun yerine geçti; artık
 * tüm SEO yönetimi tek merkezden (`hooks/useSEO.tsx`) yapılır:
 * title/description/canonical/OG/Twitter + Schema.org JSON-LD.
 *
 * Props API'si geriye dönük uyumludur (hero bileşenleri değişiklik gerektirmez):
 * - `keywords` string veya string[] kabul edilir
 * - `canonicalUrl` path olarak verilir (ör. '/kvkk'), absolute'e çevrilir
 * - `ogImage` verilmezse '/og-image.png' kullanılır
 */
export function SEO({ title, description, keywords, ogImage, canonicalUrl }: SEOProps) {
  useSEO({
    title,
    description,
    keywords: Array.isArray(keywords)
      ? keywords
      : keywords
        ? keywords
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean)
        : undefined,
    image: ogImage || '/og-image.png',
    canonical: canonicalUrl
      ? `${typeof window !== 'undefined' ? window.location.origin : ''}${canonicalUrl}`
      : undefined,
    type: 'website',
    twitterCard: 'summary_large_image',
  });

  // Hook tüm head yönetimini kendi useEffect'i içinde yapar; render çıktısı gerekmez.
  return null;
}

export default SEO;
