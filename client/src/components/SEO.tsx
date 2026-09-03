import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title: string;
  description: string;
  keywords?: string | string[];
  ogImage?: string;
  canonicalUrl?: string;
}

export function SEO({ title, description, keywords, ogImage, canonicalUrl }: SEOProps) {
  // Uretim alan adi: canonical + og:url her zaman bu tabani kullanir (sitemap/robots ile tutarli).
  // Vercel alias uzerinde acilan sayfalar da ayni canonical'i alir (duplicate content onlenir).
  const CANONICAL_BASE = 'https://financialcalcpro.com';
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : CANONICAL_BASE;
  // Sayfa bazli canonical: acikca verilmediyse mevcut yol kullanilir (query/hash atilir).
  const pathOnly = typeof window !== 'undefined' ? window.location.pathname : '/';
  const canonicalPath = canonicalUrl ?? pathOnly;
  const canonicalHref = `${CANONICAL_BASE}${canonicalPath === '/' ? '/' : canonicalPath.replace(/\/+$/, '')}`;
  const rawTitle = title.trim();
  const fullTitle = rawTitle.includes('FinancialCalcPro')
    ? rawTitle
    : rawTitle.length + 18 <= 60
      ? `${rawTitle} | FinancialCalcPro`
      : rawTitle;
  const defaultOgImage = `${siteUrl}/og-image.png`;
  const keywordsStr = Array.isArray(keywords) ? keywords.join(', ') : keywords || '';

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywordsStr && <meta name="keywords" content={keywordsStr} />}
      {canonicalHref && <link rel="canonical" href={canonicalHref} />}
      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage || defaultOgImage} />
      {canonicalHref && <meta property="og:url" content={canonicalHref} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage || defaultOgImage} />
      <meta name="robots" content="index, follow" />
    </Helmet>
  );
}

export default SEO;
