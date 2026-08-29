import { useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';

// Extend Window interface for gtag
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export interface SEOData {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product' | 'profile';
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
  tags?: string[];
  locale?: string;
  siteName?: string;
  canonical?: string;
  noindex?: boolean;
  nofollow?: boolean;
  twitterCard?: 'summary' | 'summary_large_image' | 'app' | 'player';
  twitterSite?: string;
  twitterCreator?: string;
  // Schema.org yapılandırılmış veri
  schema?: any;
  // Breadcrumb
  breadcrumbs?: Array<{
    name: string;
    url: string;
  }>;
}

export interface SchemaOrgData {
  '@context': string;
  '@type': string;
  name: string;
  description?: string;
  url?: string;
  logo?: string;
  image?: string | string[];
  author?: {
    '@type': string;
    name: string;
    url?: string;
  };
  publisher?: {
    '@type': string;
    name: string;
    logo?: {
      '@type': string;
      url: string;
      width?: number;
      height?: number;
    };
  };
  datePublished?: string;
  dateModified?: string;
  mainEntityOfPage?: {
    '@type': string;
    '@id': string;
  };
  breadcrumb?: {
    '@type': string;
    itemListElement: Array<{
      '@type': string;
      position: number;
      name: string;
      item: string;
    }>;
  };
  potentialAction?: {
    '@type': string;
    target: {
      '@type': string;
      urlTemplate: string;
    };
    'query-input': string;
  };
  contactPoint?: {
    '@type': string;
    telephone?: string;
    contactType?: string;
    email?: string;
    areaServed?: string;
    availableLanguage?: string;
  };
  address?: {
    '@type': string;
    streetAddress?: string;
    addressLocality?: string;
    addressRegion?: string;
    postalCode?: string;
    addressCountry?: string;
  };
  sameAs?: string[];
  aggregateRating?: {
    '@type': string;
    ratingValue: number;
    reviewCount: number;
    bestRating?: number;
    worstRating?: number;
  };
  offers?: {
    '@type': string;
    price?: string;
    priceCurrency?: string;
    availability?: string;
    url?: string;
  };
}

// Varsayılan SEO ayarları
const defaultSEO: Partial<SEOData> = {
  siteName: 'FinancialCalcPro',
  locale: 'tr_TR',
  type: 'website',
  twitterCard: 'summary_large_image',
  twitterSite: '@financialcalcpro',
  image: '/og-image.png',
  keywords: [
    'finansal hesaplama',
    'kredi hesaplama',
    'faiz hesaplama',
    'yatırım',
    'muhasebe',
    'vergi hesaplama',
  ],
};

export function useSEO(seoData: Partial<SEOData> = {}) {
  const mergedSEO = { ...defaultSEO, ...seoData };

  const siteName = mergedSEO.siteName || 'FinancialCalcPro';
  let fullTitle = siteName;
  if (mergedSEO.title) {
    const rawTitle = mergedSEO.title.trim();
    if (rawTitle.toLowerCase().includes(siteName.toLowerCase())) {
      fullTitle = rawTitle;
    } else if (rawTitle.length + siteName.length + 3 <= 60) {
      fullTitle = `${rawTitle} | ${siteName}`;
    } else {
      fullTitle = rawTitle;
    }
  }

  // Canonical asla query string / hash içermemeli (?d= paylaşım paramı, UTM vb.
  // aksi halde her varyasyon ayrı bir sayfa gibi indekslenir → duplicate content).
  const canonicalUrl = useMemo(() => {
    if (mergedSEO.canonical) return mergedSEO.canonical;
    if (mergedSEO.url) return mergedSEO.url;
    const clean = `${window.location.origin}${window.location.pathname}`;
    return clean !== '/' ? clean.replace(/\/$/, '') : clean;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mergedSEO.canonical, mergedSEO.url, window.location.pathname]);

  // OG/Twitter images must be absolute URLs — social scrapers cannot resolve
  // relative paths (e.g. the default '/og-image.png').
  const resolvedImage = mergedSEO.image
    ? /^https?:\/\//i.test(mergedSEO.image)
      ? mergedSEO.image
      : `${window.location.origin}${mergedSEO.image}`
    : undefined;

  // Schema.org yapılandırılmış veri oluştur
  const generateWebsiteSchema = (): SchemaOrgData => ({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: mergedSEO.siteName || 'FinancialCalcPro',
    description: mergedSEO.description || 'Profesyonel finansal hesaplama platformu',
    url: canonicalUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${window.location.origin}/arama?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
    publisher: {
      '@type': 'Organization',
      name: 'FinancialCalcPro',
      logo: {
        '@type': 'ImageObject',
        url: `${window.location.origin}/logo.png`,
        width: 300,
        height: 100,
      },
    },
    sameAs: [
      'https://facebook.com/financialcalcpro',
      'https://twitter.com/financialcalcpro',
      'https://linkedin.com/company/financialcalcpro',
      'https://instagram.com/financialcalcpro',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'info@financialcalcpro.com',
      areaServed: 'TR',
      availableLanguage: 'Turkish',
      url:
        typeof window !== 'undefined'
          ? `${window.location.origin}/iletisim`
          : 'https://financialcalcpro.com/iletisim',
    } as unknown as {
      '@type': string;
      telephone?: string;
      contactType?: string;
      email?: string;
      areaServed?: string;
      availableLanguage?: string;
    },
  });

  const generateArticleSchema = (): SchemaOrgData => ({
    '@context': 'https://schema.org',
    '@type': 'Article',
    name: mergedSEO.title || '',
    description: mergedSEO.description || '',
    url: canonicalUrl,
    image: resolvedImage ? [resolvedImage] : undefined,
    author: {
      '@type': 'Person',
      name: mergedSEO.author || 'FinancialCalcPro Editörü',
    },
    publisher: {
      '@type': 'Organization',
      name: 'FinancialCalcPro',
      logo: {
        '@type': 'ImageObject',
        url: `${window.location.origin}/logo.png`,
        width: 300,
        height: 100,
      },
    },
    datePublished: mergedSEO.publishedTime,
    dateModified: mergedSEO.modifiedTime || mergedSEO.publishedTime,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
  });

  const generateBreadcrumbSchema = () => {
    if (!mergedSEO.breadcrumbs?.length) return null;

    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: mergedSEO.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    };
  };

  // Schema seçimi
  const getSchemaData = () => {
    if (mergedSEO.schema) return mergedSEO.schema;

    switch (mergedSEO.type) {
      case 'article':
        return generateArticleSchema();
      default:
        return generateWebsiteSchema();
    }
  };

  const robotsContent = () => {
    const robots = [];
    if (mergedSEO.noindex) robots.push('noindex');
    if (mergedSEO.nofollow) robots.push('nofollow');
    if (robots.length === 0) robots.push('index', 'follow');
    return robots.join(', ');
  };

  // useEffect bağımlılıkları için kararlı, ilkel (string) türetilmiş değerler.
  // Nesne/fonksiyon referansları yerine JSON çıktılarını bağımlılık yapıyoruz;
  // böylece exhaustive-deps uyarıları da ortadan kalkar.
  const keywordsStr = mergedSEO.keywords?.join(',') ?? '';
  const tagsStr = mergedSEO.tags?.join(',') ?? '';
  const robots = robotsContent();
  const schemaJson = JSON.stringify(getSchemaData());
  const breadcrumbData = generateBreadcrumbSchema();
  const breadcrumbJson = breadcrumbData ? JSON.stringify(breadcrumbData) : null;

  useEffect(() => {
    if (typeof document === 'undefined') return;

    // Tag'lerimizi `data-seo-managed` attribute ile işaretleyerek cleanup'ta
    // sadece kendi inject ettiklerimizi kaldırabiliriz; sayfanın statik <head>'i
    // veya diğer bileşenler tarafından eklenenler korunur.
    const SEO_ATTR = 'data-seo-managed';

    const setMeta = (selector: string, attr: string, content: string) => {
      if (!content) return;
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${selector}"]`);
      if (!el) {
        el = document.createElement('meta');
        const [prefix, ...rest] = attr.split('=');
        const key = (prefix ?? '').replace(/[^\w]/g, '');
        el.setAttribute(key, rest.join('=').replace(/^"|"$/g, ''));
        el.setAttribute('content', '');
        el.setAttribute(SEO_ATTR, '');
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const setLink = (rel: string, href: string) => {
      if (!href) return;
      let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        el.setAttribute(SEO_ATTR, '');
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    // <title>
    if (fullTitle) document.title = fullTitle;

    // Temel meta
    if (mergedSEO.description) setMeta('description', 'name', mergedSEO.description);
    if (keywordsStr) setMeta('keywords', 'name', keywordsStr.split(',').join(', '));
    setMeta('robots', 'name', robots);
    if (canonicalUrl) setLink('canonical', canonicalUrl);

    // Open Graph
    if (mergedSEO.title || mergedSEO.siteName) {
      setMeta('og:title', 'property', mergedSEO.title || mergedSEO.siteName || '');
    }
    if (mergedSEO.description) setMeta('og:description', 'property', mergedSEO.description);
    if (mergedSEO.type) setMeta('og:type', 'property', mergedSEO.type);
    if (canonicalUrl) setMeta('og:url', 'property', canonicalUrl);
    if (mergedSEO.siteName) setMeta('og:site_name', 'property', mergedSEO.siteName);
    if (mergedSEO.locale) setMeta('og:locale', 'property', mergedSEO.locale);
    if (resolvedImage) {
      setMeta('og:image', 'property', resolvedImage);
      setMeta('og:image:alt', 'property', mergedSEO.title || '');
    }
    if (mergedSEO.publishedTime) {
      setMeta('article:published_time', 'property', mergedSEO.publishedTime);
    }
    if (mergedSEO.modifiedTime) {
      setMeta('article:modified_time', 'property', mergedSEO.modifiedTime);
    }
    if (mergedSEO.author) setMeta('article:author', 'property', mergedSEO.author);
    if (mergedSEO.section) setMeta('article:section', 'property', mergedSEO.section);
    tagsStr.split(',').forEach((tag) => {
      if (!tag) return;
      // Her tag için benzersiz selector: data-tag anahtarı kullanıyoruz
      let el = document.head.querySelector<HTMLMetaElement>(
        `meta[property="article:tag"][data-seo-tag="${tag}"]`,
      );
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', 'article:tag');
        el.setAttribute('data-seo-tag', tag);
        el.setAttribute(SEO_ATTR, '');
        document.head.appendChild(el);
      }
      el.setAttribute('content', tag);
    });

    // Twitter Card
    if (mergedSEO.twitterCard) setMeta('twitter:card', 'name', mergedSEO.twitterCard);
    if (mergedSEO.title || mergedSEO.siteName) {
      setMeta('twitter:title', 'name', mergedSEO.title || mergedSEO.siteName || '');
    }
    if (mergedSEO.description) setMeta('twitter:description', 'name', mergedSEO.description);
    if (mergedSEO.twitterSite) setMeta('twitter:site', 'name', mergedSEO.twitterSite);
    if (mergedSEO.twitterCreator) {
      setMeta('twitter:creator', 'name', mergedSEO.twitterCreator);
    }
    if (resolvedImage) setMeta('twitter:image', 'name', resolvedImage);

    // Schema.org JSON-LD
    const schemaScriptId = 'seo-schema-main';
    let schemaScript = document.getElementById(schemaScriptId) as HTMLScriptElement | null;
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = schemaScriptId;
      schemaScript.type = 'application/ld+json';
      document.head.appendChild(schemaScript);
    }
    schemaScript.textContent = schemaJson;

    // Breadcrumb schema
    const breadcrumbScriptId = 'seo-schema-breadcrumb';
    let breadcrumbScript = document.getElementById(breadcrumbScriptId) as HTMLScriptElement | null;
    if (breadcrumbJson) {
      if (!breadcrumbScript) {
        breadcrumbScript = document.createElement('script');
        breadcrumbScript.id = breadcrumbScriptId;
        breadcrumbScript.type = 'application/ld+json';
        document.head.appendChild(breadcrumbScript);
      }
      breadcrumbScript.textContent = breadcrumbJson;
    } else if (breadcrumbScript) {
      breadcrumbScript.remove();
    }

    // Optional GA4 page_view
    const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID;
    if (typeof window !== 'undefined' && window.gtag && gaId) {
      window.gtag('config', gaId, {
        page_title: fullTitle,
        page_location: canonicalUrl,
      });
    }

    return () => {
      // Cleanup: sadece `data-seo-managed` ile işaretlediğimiz elemanları kaldır
      document.head.querySelectorAll(`[${SEO_ATTR}]`).forEach((el) => el.remove());
      // Schema script'leri ID ile kaldır
      document.getElementById('seo-schema-main')?.remove();
      document.getElementById('seo-schema-breadcrumb')?.remove();
    };
  }, [
    fullTitle,
    canonicalUrl,
    resolvedImage,
    mergedSEO.description,
    keywordsStr,
    mergedSEO.title,
    mergedSEO.type,
    mergedSEO.siteName,
    mergedSEO.locale,
    mergedSEO.publishedTime,
    mergedSEO.modifiedTime,
    mergedSEO.author,
    mergedSEO.section,
    tagsStr,
    mergedSEO.twitterCard,
    mergedSEO.twitterSite,
    mergedSEO.twitterCreator,
    mergedSEO.noindex,
    mergedSEO.nofollow,
    robots,
    schemaJson,
    breadcrumbJson,
  ]);

  return {
    helmet: (
      <Helmet>
        {/* Temel Meta Etiketleri */}
        <title>{fullTitle}</title>
        <meta name="description" content={mergedSEO.description} />
        {mergedSEO.keywords && <meta name="keywords" content={mergedSEO.keywords.join(', ')} />}
        <meta name="robots" content={robots} />
        <link rel="canonical" href={canonicalUrl} />

        {/* Open Graph Etiketleri */}
        <meta property="og:title" content={mergedSEO.title || mergedSEO.siteName} />
        <meta property="og:description" content={mergedSEO.description} />
        <meta property="og:type" content={mergedSEO.type} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:site_name" content={mergedSEO.siteName} />
        <meta property="og:locale" content={mergedSEO.locale} />
        {resolvedImage && <meta property="og:image" content={resolvedImage} />}
        {resolvedImage && <meta property="og:image:alt" content={mergedSEO.title} />}
        {mergedSEO.publishedTime && (
          <meta property="article:published_time" content={mergedSEO.publishedTime} />
        )}
        {mergedSEO.modifiedTime && (
          <meta property="article:modified_time" content={mergedSEO.modifiedTime} />
        )}
        {mergedSEO.author && <meta property="article:author" content={mergedSEO.author} />}
        {mergedSEO.section && <meta property="article:section" content={mergedSEO.section} />}
        {mergedSEO.tags?.map((tag) => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}

        {/* Twitter Card Etiketleri */}
        <meta name="twitter:card" content={mergedSEO.twitterCard} />
        <meta name="twitter:title" content={mergedSEO.title || mergedSEO.siteName} />
        <meta name="twitter:description" content={mergedSEO.description} />
        {mergedSEO.twitterSite && <meta name="twitter:site" content={mergedSEO.twitterSite} />}
        {mergedSEO.twitterCreator && (
          <meta name="twitter:creator" content={mergedSEO.twitterCreator} />
        )}
        {resolvedImage && <meta name="twitter:image" content={resolvedImage} />}

        {/* Schema.org Yapılandırılmış Veri */}
        <script type="application/ld+json">{schemaJson}</script>

        {/* Breadcrumb Schema */}
        {breadcrumbJson && <script type="application/ld+json">{breadcrumbJson}</script>}

        {/* Diğer Meta Etiketleri */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="format-detection" content="telephone=no" />

        {/* Prefetch ve Preload */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="dns-prefetch" href="//www.google-analytics.com" />
      </Helmet>
    ),
    seoData: mergedSEO,
    generateSchema: getSchemaData,
  };
}

// SEO yardımcı fonksiyonları
export const seoUtils = {
  // URL'yi SEO dostu hale getir
  slugify: (text: string): string => {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // özel karakterleri kaldır
      .replace(/[\s_-]+/g, '-') // boşluk ve alt çizgileri tire yap
      .replace(/^-+|-+$/g, ''); // baştaki ve sondaki tireleri kaldır
  },

  // Meta açıklama oluştur
  generateMetaDescription: (content: string, maxLength: number = 160): string => {
    const cleanContent = content.replace(/<[^>]*>/g, ''); // HTML etiketlerini kaldır
    return cleanContent.length <= maxLength
      ? cleanContent
      : cleanContent.substring(0, maxLength - 3) + '...';
  },

  // Anahtar kelime yoğunluğu hesapla
  calculateKeywordDensity: (content: string, keyword: string): number => {
    const words = content.toLowerCase().split(/\s+/);
    const keywordCount = words.filter((word) => word.includes(keyword.toLowerCase())).length;
    return (keywordCount / words.length) * 100;
  },

  // Başlık optimizasyonu kontrol et
  validateTitle: (title: string) => {
    const warnings = [];
    if (title.length < 30) warnings.push('Başlık çok kısa (30 karakterden az)');
    if (title.length > 60) warnings.push('Başlık çok uzun (60 karakterden fazla)');
    if (!/[A-Z]/.test(title)) warnings.push('Başlık büyük harf içermiyor');
    return {
      isValid: warnings.length === 0,
      warnings,
      score: Math.max(0, 100 - warnings.length * 25),
    };
  },
};

export default useSEO;
