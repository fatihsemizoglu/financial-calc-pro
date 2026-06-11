/**
 * Schema.org generators for calculation pages and FAQs.
 * Used by useSEO via the `schema` prop.
 */

interface CalculationSchemaInput {
  name: string;
  description: string;
  url: string;
  category?: string;
  rating?: { value: number; count: number };
  features?: string[];
}

export function generateCalculatorSchema(input: CalculationSchemaInput) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: input.name,
    description: input.description,
    url: input.url,
    applicationCategory: "FinanceApplication",
    applicationSubCategory: input.category ?? "FinancialCalculator",
    operatingSystem: "Web Browser",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    inLanguage: "tr-TR",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "TRY",
      availability: "https://schema.org/InStock",
    },
    publisher: {
      "@type": "Organization",
      name: "FinancialCalcPro",
      url: typeof window !== "undefined" ? window.location.origin : "",
    },
  };

  if (input.rating) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: input.rating.value,
      reviewCount: input.rating.count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  if (input.features && input.features.length > 0) {
    schema.featureList = input.features.join(", ");
  }

  return schema;
}

interface FAQItem {
  question: string;
  answer: string;
}

export function generateFAQSchema(faq: FAQItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/**
 * Generate HowTo schema for a calculation workflow.
 */
export function generateHowToSchema(input: {
  name: string;
  description: string;
  steps: Array<{ name: string; text: string }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: input.name,
    description: input.description,
    step: input.steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
}
