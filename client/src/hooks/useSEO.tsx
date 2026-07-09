import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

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
  // Hreflang alternates — çoklu dil desteği
  alternates?: Array<{
    href: string;
    hreflang: string;
  }>;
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
  image: '/og-image.svg',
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

  const fullTitle = mergedSEO.title
    ? `${mergedSEO.title} | ${mergedSEO.siteName}`
    : mergedSEO.siteName;

  const canonicalUrl = mergedSEO.canonical || mergedSEO.url || window.location.href;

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
      url: 'https://financialcalcpro.vercel.app/iletisim',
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
    image: mergedSEO.image ? [mergedSEO.image] : undefined,
    author: {
      '@type': 'Person',
      name: mergedSEO.author || 'FinancialCalcPro Editörü',
      url: `${window.location.origin}/author`,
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

  const generateOrganizationSchema = (): SchemaOrgData => ({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'FinancialCalcPro',
    description:
      'Profesyonel finansal hesaplama platformu - Kredi, faiz, yatırım ve daha fazla hesaplama aracı',
    url: window.location.origin,
    logo: `${window.location.origin}/logo.png`,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'info@financialcalcpro.com',
      areaServed: 'TR',
      availableLanguage: 'Turkish',
      url: 'https://financialcalcpro.vercel.app/iletisim',
    } as unknown as {
      '@type': string;
      telephone?: string;
      contactType?: string;
      email?: string;
      areaServed?: string;
      availableLanguage?: string;
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'İstanbul',
      addressCountry: 'Turkey',
    },
    sameAs: [
      'https://facebook.com/financialcalcpro',
      'https://twitter.com/financialcalcpro',
      'https://linkedin.com/company/financialcalcpro',
      'https://instagram.com/financialcalcpro',
    ],
  });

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

  useEffect(() => {
    // Sayfa yüklendiğinde analytics ve diğer SEO araçları için event gönder
    if (typeof window !== 'undefined' && window.gtag) {
      const gaId = import.meta.env.VITE_GA_ID as string | undefined;
      if (gaId) {
        window.gtag('config', gaId, {
          page_title: fullTitle,
          page_location: canonicalUrl,
        });
      }
    }
  }, [fullTitle, canonicalUrl]);

  return {
    helmet: (
      <Helmet>
        {/* Temel Meta Etiketleri */}
        <title>{fullTitle}</title>
        <meta name="description" content={mergedSEO.description} />
        {mergedSEO.keywords && <meta name="keywords" content={mergedSEO.keywords.join(', ')} />}
        <meta name="robots" content={robotsContent()} />
        <link rel="canonical" href={canonicalUrl} />

        {/* Hreflang — çoklu dil alternatifleri */}
        <link rel="alternate" href={canonicalUrl} hrefLang="tr-TR" />
        <link rel="alternate" href={canonicalUrl} hrefLang="x-default" />
        {mergedSEO.alternates?.map((alt) => (
          <link key={alt.hreflang} rel="alternate" href={alt.href} hrefLang={alt.hreflang} />
        ))}

        {/* Open Graph Etiketleri */}
        <meta property="og:title" content={mergedSEO.title || mergedSEO.siteName} />
        <meta property="og:description" content={mergedSEO.description} />
        <meta property="og:type" content={mergedSEO.type} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:site_name" content={mergedSEO.siteName} />
        <meta property="og:locale" content={mergedSEO.locale} />
        {mergedSEO.image && <meta property="og:image" content={mergedSEO.image} />}
        {mergedSEO.image && <meta property="og:image:alt" content={mergedSEO.title} />}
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
        {mergedSEO.image && <meta name="twitter:image" content={mergedSEO.image} />}

        {/* Schema.org Yapılandırılmış Veri */}
        <script type="application/ld+json">{JSON.stringify(getSchemaData())}</script>

        {/* Breadcrumb Schema */}
        {generateBreadcrumbSchema() && (
          <script type="application/ld+json">{JSON.stringify(generateBreadcrumbSchema())}</script>
        )}

        {/* Organization Schema */}
        <script type="application/ld+json">{JSON.stringify(generateOrganizationSchema())}</script>

        {/* WebPage Schema with speakable (for AI assistants) */}
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: mergedSEO.title || mergedSEO.siteName,
          description: mergedSEO.description,
          url: canonicalUrl,
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'h2', '.seo-description', '.explanation-content'],
          },
          mainEntity: mergedSEO.type === 'article' ? {
            '@type': 'Article',
            name: mergedSEO.title,
          } : mergedSEO.type === 'product' ? {
            '@type': 'SoftwareApplication',
            name: mergedSEO.title,
          } : undefined,
          sourceOrganization: {
            '@type': 'Organization',
            name: 'FinancialCalcPro',
            url: window.location.origin,
          },
        })}</script>

        {/* AI Entity Relationship Schema */}
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${mergedSEO.siteName} - ${mergedSEO.title || 'İçerik'}`,
          description: mergedSEO.description,
          url: canonicalUrl,
          isPartOf: {
            '@type': 'WebSite',
            name: mergedSEO.siteName || 'FinancialCalcPro',
            url: window.location.origin,
          },
          about: {
            '@type': 'Thing',
            name: 'Finansal Hesaplama',
            description: 'Finansal hesaplama araçları ve içerikleri',
          },
          inLanguage: mergedSEO.locale || 'tr-TR',
        })}</script>

        {/* AI / LLM Source Attribution Meta Tags */}
        <meta name="citation_title" content={mergedSEO.title || mergedSEO.siteName} />
        <meta name="citation_description" content={mergedSEO.description} />
        {mergedSEO.author && <meta name="citation_author" content={mergedSEO.author} />}
        {mergedSEO.publishedTime && <meta name="citation_publication_date" content={mergedSEO.publishedTime} />}
        {mergedSEO.modifiedTime && <meta name="citation_date" content={mergedSEO.modifiedTime} />}
        <meta name="citation_language" content={mergedSEO.locale || 'tr-TR'} />
        <meta name="citation_publisher" content={mergedSEO.siteName || 'FinancialCalcPro'} />
        <meta name="citation_public_url" content={canonicalUrl} />
        {mergedSEO.image && <meta name="citation_image" content={mergedSEO.image} />}

        {/* Dublin Core metadata for AI systems */}
        <meta name="dc.title" content={mergedSEO.title || mergedSEO.siteName} />
        <meta name="dc.description" content={mergedSEO.description} />
        <meta name="dc.language" content={mergedSEO.locale || 'tr-TR'} />
        <meta name="dc.source" content={canonicalUrl} />
        <meta name="dc.publisher" content={mergedSEO.siteName || 'FinancialCalcPro'} />

        {/* AI-specific meta tags */}
        <meta name="ai-gen" content="no" />
        <meta name="ai-content-type" content={mergedSEO.type === 'article' ? 'article' : 'website'} />
        <meta name="generated-by" content="FinancialCalcPro" />

        {/* Theme ve mobil meta etiketleri */}
        <meta name="theme-color" content="#3b82f6" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="format-detection" content="telephone=no" />

        {/* AI Discovery Links */}
        <link rel="llms-txt" href="/llms.txt" />
        <link rel="ai-content" href={`/api/content${canonicalUrl.replace(window.location.origin, '')}`} />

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
