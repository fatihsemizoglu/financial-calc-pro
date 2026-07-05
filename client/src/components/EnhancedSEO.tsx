import React from 'react';
import { useSEO, type SEOData } from '@/hooks/useSEO';

interface SEOProps extends Partial<SEOData> {
  children?: React.ReactNode;
}

/**
 * SEO Component - Kapsamlı SEO optimizasyonu sağlar
 *
 * Özellikler:
 * - Schema.org yapılandırılmış veri
 * - Open Graph meta etiketleri
 * - Twitter Card desteği
 * - Canonical URL'ler
 * - Meta etiketleri
 * - Robots direktifleri
 * - Breadcrumb schema
 */
export function SEO(props: SEOProps) {
  const { helmet } = useSEO(props);

  return (
    <>
      {helmet}
      {props.children}
    </>
  );
}

// Özel sayfa tipleri için hazır SEO bileşenleri
interface PageSEOProps {
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  children?: React.ReactNode;
}

export function HomePageSEO({ title, description, keywords, image, children }: PageSEOProps) {
  return (
    <SEO
      title={title}
      description={description}
      keywords={keywords}
      image={image}
      type="website"
      schema={{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'FinancialCalcPro',
        description: description,
        url: window.location.origin,
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${window.location.origin}/arama?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      }}
    >
      {children}
    </SEO>
  );
}

interface ArticleSEOProps extends PageSEOProps {
  author: string;
  publishedTime: string;
  modifiedTime?: string;
  tags?: string[];
  section?: string;
  breadcrumbs?: Array<{ name: string; url: string }>;
}

export function ArticleSEO({
  title,
  description,
  keywords,
  image,
  author,
  publishedTime,
  modifiedTime,
  tags,
  section,
  breadcrumbs,
  children,
}: ArticleSEOProps) {
  return (
    <SEO
      title={title}
      description={description}
      keywords={keywords}
      image={image}
      type="article"
      author={author}
      publishedTime={publishedTime}
      modifiedTime={modifiedTime}
      tags={tags}
      section={section}
      breadcrumbs={breadcrumbs}
      schema={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description: description,
        image: image ? [image] : undefined,
        author: {
          '@type': 'Person',
          name: author,
        },
        publisher: {
          '@type': 'Organization',
          name: 'FinancialCalcPro',
          logo: {
            '@type': 'ImageObject',
            url: `${window.location.origin}/logo.png`,
          },
        },
        datePublished: publishedTime,
        dateModified: modifiedTime || publishedTime,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': window.location.href,
        },
      }}
    >
      {children}
    </SEO>
  );
}

interface CalculatorSEOProps extends PageSEOProps {
  category: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime?: string;
  breadcrumbs?: Array<{ name: string; url: string }>;
  faq?: Array<{ question: string; answer: string }>;
}

export function CalculatorSEO({
  title,
  description,
  keywords,
  image,
  category,
  difficulty: _difficulty = 'Beginner',
  estimatedTime = '5 dakika',
  breadcrumbs,
  faq,
  children,
}: CalculatorSEOProps) {
  return (
    <SEO
      title={title}
      description={description}
      keywords={keywords}
      image={image}
      type="product"
      breadcrumbs={breadcrumbs}
      schema={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'SoftwareApplication',
            name: title,
            description: description,
            applicationCategory: 'FinanceApplication',
            operatingSystem: 'Web Browser',
            url: typeof window !== 'undefined' ? window.location.href : '',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'TRY',
              availability: 'https://schema.org/InStock',
            },
            author: {
              '@type': 'Organization',
              name: 'FinancialCalcPro',
            },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: 4.8,
              reviewCount: 150,
              bestRating: 5,
              worstRating: 1,
            },
            applicationSubCategory: category,
            featureList: ['Ücretsiz kullanım', 'Anında sonuç', 'Mobil uyumlu', 'Türkçe arayüz'],
          },
          {
            '@type': 'HowTo',
            name: `${title} Nasıl Hesaplanır?`,
            description: description,
            totalTime: estimatedTime,
            tool: [
              {
                '@type': 'HowToTool',
                name: title,
              },
            ],
            step: [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Değerleri Girin',
                text: `${title} için gerekli değerleri forma girin.`,
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Hesapla',
                text: 'Hesapla butonuna tıklayarak sonucu alın.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Sonuçları İnceleyin',
                text: 'Hesaplama sonuçlarını ve açıklamalarını inceleyin.',
              },
            ],
            estimatedCost: {
              '@type': 'MonetaryAmount',
              currency: 'TRY',
              value: '0',
            },
          },
          ...(faq && faq.length > 0
            ? [
                {
                  '@type': 'FAQPage',
                  mainEntity: faq.map((item) => ({
                    '@type': 'Question',
                    name: item.question,
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: item.answer,
                    },
                  })),
                },
              ]
            : []),
        ],
      }}
    >
      {children}
    </SEO>
  );
}

interface ContactSEOProps extends PageSEOProps {
  phone?: string;
  email?: string;
  address?: string;
}

export function ContactSEO({
  title,
  description,
  keywords,
  image,
  phone,
  email,
  address,
  children,
}: ContactSEOProps) {
  return (
    <SEO
      title={title}
      description={description}
      keywords={keywords}
      image={image}
      type="website"
      schema={{
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'FinancialCalcPro',
        description: description,
        url: window.location.origin,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          telephone: phone,
          email: email || 'info@financialcalcpro.com',
          areaServed: 'TR',
          availableLanguage: 'Turkish',
          url:
            typeof window !== 'undefined'
              ? `${window.location.origin}/iletisim`
              : 'https://financialcalcpro.vercel.app/iletisim',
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
          streetAddress: address,
          addressLocality: 'İstanbul',
          addressCountry: 'Turkey',
        },
      }}
    >
      {children}
    </SEO>
  );
}

// Breadcrumb komponenti
interface BreadcrumbProps {
  items: Array<{
    name: string;
    url: string;
  }>;
  className?: string;
}

export function Breadcrumb({ items, className = '' }: BreadcrumbProps) {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={`text-xs ${className}`}>
      <ol className="flex items-center gap-1.5">
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-1.5">
            {index > 0 && <span className="text-slate-400">/</span>}
            {index === items.length - 1 ? (
              <span className="text-slate-600 font-medium">{item.name}</span>
            ) : (
              <a href={item.url} className="text-slate-500 hover:text-blue-600 transition-colors">
                {item.name}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default SEO;
