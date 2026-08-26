/**
 * Shape of the public `/api/settings` payload consumed by client contexts.
 *
 * JSON-blob columns (themeSettings, uiSettings, seo) may arrive either as
 * parsed objects or as raw JSON strings depending on the storage layer, so
 * they are typed `unknown`; consumers narrow with `typeof === 'string'`
 * before calling `JSON.parse`.
 */
export interface SiteSettingsPayload {
  siteName?: string;
  siteSlogan?: string;
  siteDescription?: string;
  logo?: string;
  favicon?: string;
  language?: string;
  siteLanguage?: string;
  region?: string;
  currency?: string;
  dateFormat?: string;
  timeFormat?: string;
  heroBadgeText?: string;
  heroTitle1?: string;
  heroTitle2?: string;
  heroTitle?: string;
  heroDescription?: string;
  footerText?: string;
  aboutText?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactAddress?: string;
  contactCity?: string;
  contactCountry?: string;
  workingHours?: string;
  timezone?: string;
  mapUrl?: string;
  socialFacebook?: string;
  socialTwitter?: string;
  socialLinkedin?: string;
  socialInstagram?: string;
  socialYoutube?: string;
  socialTiktok?: string;
  socialGithub?: string;
  socialTelegram?: string;
  socialWhatsapp?: string;
  themeSettings?: unknown;
  uiSettings?: unknown;
  seo?: unknown;
  social?: Partial<{
    facebook: string;
    twitter: string;
    linkedin: string;
    instagram: string;
    youtube: string;
    tiktok: string;
    github: string;
    telegram: string;
    whatsapp: string;
  }> | null;
  [key: string]: unknown;
}
