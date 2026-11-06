import { z } from 'zod';

// ============================================================================
// MySQL Uyumlu Schema Tanımları
// Bu dosya MySQL veritabanı şemasıyla tam uyumlu TypeScript type'ları içerir
// ============================================================================

// ===== USERS =====
export interface User {
  id: string;
  username: string;
  password: string;
  email: string | null;
  role: string | null;
  permissions: string | null;
  isActive: boolean | null;
  lastLogin: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  resetToken: string | null;
  resetTokenExpiry: Date | null;
  emailVerified: boolean | null;
  verificationToken: string | null;
  salt: string | null;
  passwordHash: string | null;
}

export const insertUserSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
  email: z.string().email().optional().nullable(),
  role: z.string().optional().default('admin'),
  permissions: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
  salt: z.string().optional().nullable(),
  passwordHash: z.string().optional().nullable(),
});

export const updateUserSchema = z.object({
  username: z.string().optional(),
  password: z.string().optional(),
  email: z.string().email().optional().nullable(),
  role: z.string().optional(),
  permissions: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  salt: z.string().optional().nullable(),
  passwordHash: z.string().optional().nullable(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;

/**
 * PublicUser — API response'larında kullanılacak güvenli kullanıcı tipi.
 * Şifre, hash, salt ve token alanlarını Omit ile dışarıda bırakır.
 * Tüm API route'ları User yerine bu tipi dönmelidir.
 */
export type PublicUser = Omit<
  User,
  'password' | 'passwordHash' | 'salt' | 'resetToken' | 'resetTokenExpiry' | 'verificationToken'
>;

/** Bir User nesnesini PublicUser'a dönüştüren yardımcı fonksiyon */
export function toPublicUser(user: User): PublicUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, passwordHash, salt, resetToken, resetTokenExpiry, verificationToken, ...pub } =
    user;
  return pub;
}

// ===== CATEGORIES =====
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  order: number | null;
  createdAt: Date | null;
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string | null;
}

export const insertCategorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  order: z.number().optional().default(0),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
  keywords: z.string().optional().nullable(),
});

export type InsertCategory = z.infer<typeof insertCategorySchema>;

// ===== CALCULATIONS =====
export interface Calculation {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  description: string | null;
  calculationType: string | null;
  formula: string;
  fields: string;
  explanation: string | null;
  exampleData: string | null;
  showJournalEntry: boolean | null;
  journalTemplate: string | null;
  featured: boolean | null;
  order: number | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  customHtml: string | null;
  pythonCode: string | null;
  outputTemplate: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  keywords: string | null;
  badge: string | null; // 'new', 'popular', 'editor_pick'
  mainImage: string | null; // Main image for the calculation
  layoutType: string | null; // 'full-width', 'sidebar-right', 'sidebar-left'
  viewCount: number; // Number of times this calculation has been viewed
  // Virtual field from JOIN
  category?: string;
  images?: CalculationImage[]; // Gallery images
}

export const insertCalculationSchema = z
  .object({
    categoryId: z.string().min(1),
    title: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().optional().nullable(),
    calculationType: z.string().optional().default('standard'),
    formula: z.string().optional().default('{}'),
    fields: z.string().optional().default('[]'),
    explanation: z.string().optional().nullable(),
    exampleData: z.string().optional().nullable(),
    showJournalEntry: z.boolean().optional().default(false),
    journalTemplate: z.string().optional().nullable(),
    featured: z.boolean().optional().default(false),
    order: z.number().optional().default(0),
    customHtml: z.string().optional().nullable(),
    pythonCode: z.string().optional().nullable(),
    outputTemplate: z.string().optional().nullable(),
    metaTitle: z.string().optional().nullable(),
    metaDescription: z.string().optional().nullable(),
    keywords: z.string().optional().nullable(),
    badge: z.enum(['new', 'popular', 'editor_pick']).optional().nullable(),
    mainImage: z.string().optional().nullable(),
    layoutType: z.enum(['full-width', 'sidebar-right', 'sidebar-left']).optional().nullable(),
  })
  .refine(
    (data) => {
      // For standard calculations, formula and fields are required
      if (data.calculationType === 'standard' || !data.calculationType) {
        return (
          data.formula &&
          data.formula.trim().length > 0 &&
          data.fields &&
          data.fields.trim().length > 0
        );
      }
      // For custom HTML calculations, customHtml is required
      if (data.calculationType === 'custom_html') {
        return data.customHtml && data.customHtml.trim().length > 0;
      }
      // For Python calculations, pythonCode is required
      if (data.calculationType === 'python') {
        return data.pythonCode && data.pythonCode.trim().length > 0;
      }
      return true;
    },
    {
      message:
        'Invalid calculation data: standard calculations require formula and fields, custom HTML calculations require customHtml, Python calculations require pythonCode',
    },
  );

export type InsertCalculation = z.infer<typeof insertCalculationSchema>;

// ===== CALCULATION IMAGES =====
export interface CalculationImage {
  id: string;
  calculationId: string;
  url: string;
  altText: string | null;
  caption: string | null;
  order: number;
  isMain: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export const insertCalculationImageSchema = z.object({
  calculationId: z.string().min(1),
  url: z.string().url().min(1),
  altText: z.string().optional().nullable(),
  caption: z.string().optional().nullable(),
  order: z.number().optional().default(0),
  isMain: z.boolean().optional().default(false),
});

export type InsertCalculationImage = z.infer<typeof insertCalculationImageSchema>;

export type UpdateCalculationImage = Partial<InsertCalculationImage>;

// ===== BLOG POSTS =====
export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featuredImage: string | null;
  author: string | null;
  tags: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  published: boolean | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  keywords: string | null;
  category: string | null;
  categorySlug: string | null;
  categoryId: string | null;
  badge: string | null; // 'new', 'popular', 'editor_pick'
  featured: boolean | null; // Öne çıkan blog yazısı
  scheduledAt: Date | null;
  viewCount: number;
}

export const insertBlogPostSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  excerpt: z.string().optional().nullable(),
  content: z.string().min(1),
  featuredImage: z.string().optional().nullable(),
  author: z.string().optional().default('Admin'),
  tags: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .nullable(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  seoKeywords: z.string().optional().nullable(),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
  published: z.boolean().optional().default(true),
  keywords: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  categorySlug: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  badge: z.enum(['new', 'popular', 'editor_pick']).optional().nullable(),
  featured: z.boolean().optional().default(false),
  scheduledAt: z.string().optional().nullable(), // ISO date string
  viewCount: z.number().optional().default(0),
});

export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;

// ===== COMMENTS =====
export interface Comment {
  id: string;
  blogPostId: string;
  authorName: string;
  authorEmail: string;
  content: string;
  approved: boolean | null;
  createdAt: Date | null;
}

export const insertCommentSchema = z.object({
  blogPostId: z.string().min(1),
  authorName: z.string().min(1),
  authorEmail: z.string().email(),
  content: z.string().min(1),
});

export type InsertComment = z.infer<typeof insertCommentSchema>;

// ===== FEEDBACK =====
export interface Feedback {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  subject: string;
  message: string;
  category: string | null; // genel, oneri, istek, sikayet, yardim, reklam, danismanlik
  source: string | null; // iletisim, hesaplama, blog, danismanlik-talep
  isRead: boolean | null;
  createdAt: Date | null;
}

export const insertFeedbackSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1).optional().nullable(),
  email: z.string().email().optional().or(z.literal('')).nullable(),
  subject: z.string().min(1),
  message: z.string().min(1),
  category: z.string().optional().nullable(),
  source: z.string().optional().nullable(),
});

export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;

// ===== MEDIA =====
export interface Media {
  id: string;
  filename: string;
  path: string;
  url: string;
  size: number;
  mimetype: string;
  createdAt: Date | null;
}

export const insertMediaSchema = z.object({
  filename: z.string().min(1),
  path: z.string().min(1),
  url: z.string().min(1),
  size: z.number().min(0),
  mimetype: z.string().min(1),
});

export type InsertMedia = z.infer<typeof insertMediaSchema>;

// ===== TRAFFIC STATS =====
export interface TrafficStats {
  id: string;
  date: string;
  pageViews: number | null;
  uniqueVisitors: number | null;
}

export const insertTrafficStatsSchema = z.object({
  date: z.string(),
  pageViews: z.number().optional().default(0),
  uniqueVisitors: z.number().optional().default(0),
});

export type InsertTrafficStats = z.infer<typeof insertTrafficStatsSchema>;

// ===== SITE SETTINGS =====
export interface SiteSettings {
  id: string;
  siteName: string | null;
  siteSlogan: string | null;
  siteDescription: string | null;
  logo: string | null;
  favicon: string | null;
  language: string | null;
  region: string | null;
  currency: string | null;
  dateFormat: string | null;
  timeFormat: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  contactAddress: string | null;
  contactCity: string | null;
  contactCountry: string | null;
  workingHours: string | null;
  timezone: string | null;
  mapUrl: string | null;
  // seo is stored/forwarded opaquely (may be an object or raw string from
  // admin settings), so keep it permissive.
  seo: unknown;
  socialFacebook: string | null;
  socialTwitter: string | null;
  socialLinkedin: string | null;
  socialInstagram: string | null;
  socialYoutube: string | null;
  socialTiktok: string | null;
  socialGithub: string | null;
  socialTelegram: string | null;
  socialWhatsapp: string | null;
  aboutText: string | null;
  footerText: string | null;
  metaDescription: string | null;
  themeSettings: Record<string, unknown> | null;
  uiSettings: Record<string, unknown> | null;
  updatedAt: Date | null;
  heroBadgeText: string | null;
  heroTitle1: string | null;
  heroTitle2: string | null;
  heroDescription: string | null;
}

export const insertSiteSettingsSchema = z.object({
  siteName: z.string().optional().default('Hesaplama Platformu'),
  siteSlogan: z.string().optional().nullable(),
  siteDescription: z.string().optional().nullable(),
  logo: z.string().optional().nullable(),
  favicon: z.string().optional().nullable(),
  language: z.string().optional().nullable(),
  region: z.string().optional().nullable(),
  currency: z.string().optional().nullable(),
  dateFormat: z.string().optional().nullable(),
  timeFormat: z.string().optional().nullable(),
  contactEmail: z.string().optional().nullable(),
  contactPhone: z.string().optional().nullable(),
  contactAddress: z.string().optional().nullable(),
  contactCity: z.string().optional().nullable(),
  contactCountry: z.string().optional().nullable(),
  workingHours: z.string().optional().nullable(),
  mapUrl: z.string().optional().nullable(),
  seo: z.unknown().optional().nullable(),
  timezone: z.string().optional().nullable(),
  socialFacebook: z.string().optional().nullable(),
  socialTwitter: z.string().optional().nullable(),
  socialLinkedin: z.string().optional().nullable(),
  socialInstagram: z.string().optional().nullable(),
  socialYoutube: z.string().optional().nullable(),
  socialTiktok: z.string().optional().nullable(),
  socialGithub: z.string().optional().nullable(),
  socialTelegram: z.string().optional().nullable(),
  socialWhatsapp: z.string().optional().nullable(),
  aboutText: z.string().optional().nullable(),
  footerText: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
  themeSettings: z.record(z.unknown()).optional().nullable(),
  uiSettings: z.record(z.unknown()).optional().nullable(),
  heroBadgeText: z.string().optional().nullable(),
  heroTitle1: z.string().optional().nullable(),
  heroTitle2: z.string().optional().nullable(),
  heroDescription: z.string().optional().nullable(),
});

export type InsertSiteSettings = z.infer<typeof insertSiteSettingsSchema>;

// ===== NEWSLETTER =====
export interface Newsletter {
  id: string;
  email: string;
  subscribedAt: Date | null;
  active: boolean | null;
}

export const insertNewsletterSchema = z.object({
  email: z.string().email(),
  active: z.boolean().optional().default(true),
});

export type InsertNewsletter = z.infer<typeof insertNewsletterSchema>;

// ===== ACTIVITY LOG =====
export interface ActivityLog {
  id: string;
  userId: string | null;
  username: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  entityName: string | null;
  details: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date | null;
}

export const insertActivityLogSchema = z.object({
  userId: z.string().optional().nullable(),
  username: z.string().optional().nullable(),
  action: z.string().min(1),
  entityType: z.string().min(1),
  entityId: z.string().optional().nullable(),
  entityName: z.string().optional().nullable(),
  details: z.string().optional().nullable(),
  ipAddress: z.string().optional().nullable(),
  userAgent: z.string().optional().nullable(),
});

export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;

// ===== NEWSLETTER (extended) =====
export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string | null;
  active: boolean | null;
  unsubscribe_token: string | null;
  unsubscribed_at: string | null;
  metadata: Record<string, unknown> | null;
  source: string | null;
  tags: string[] | null;
  updated_at: string | null;
}

export interface EmailQueueItem {
  id: string;
  status: string;
  to_email: string;
  subject: string;
  html_body: string;
  category: string | null;
  reference_type: string | null;
  reference_id: string | null;
  priority: number;
  max_retries: number;
  retry_count: number;
  last_error: string | null;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewsletterCampaign {
  id: string;
  title: string;
  subject: string;
  html_template: string;
  plain_text: string | null;
  category: string;
  tags: string[] | null;
  scheduled_at: string | null;
  sent_at: string | null;
  status: string;
  total_recipients: number;
  success_count: number;
  fail_count: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CampaignSend {
  id: string;
  campaign_id: string;
  subscriber_id: string;
  queue_item_id: string | null;
  status: string;
  opened_at: string | null;
  clicked_at: string | null;
  created_at: string;
}

export interface TaxReminder {
  id: string;
  tax_type: string;
  display_name: string;
  description: string | null;
  reminder_days_before: number[];
  period_type: string;
  deadline_dates: string[];
  auto_reminder_enabled: boolean;
  icon: string | null;
  color: string | null;
  link: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaxReminderStatus {
  tax: TaxReminder;
  nextDeadline: string | null;
  daysUntilDeadline: number | null;
  periodLabel: string;
  isUpcoming: boolean;
  isOverdue: boolean;
}

// ===== RATE SOURCES =====
export interface RateSource {
  id: string;
  name: string;
  display_name: string;
  base_url: string | null;
  api_key_required: boolean;
  is_active: boolean;
  last_fetch_at: string | null;
  last_fetch_status: string | null;
  last_error: string | null;
  fetch_count: number;
  failure_count: number;
  created_at: string | null;
  updated_at: string | null;
}

// ===== TCMB EVDS =====
export interface EvdsSeries {
  serieId: string;
  serieName: string;
  topic: string;
  topicGroup: string;
  frequency: string;
  unit: string;
  startDate: string;
  endDate: string;
  lastUpdate: string;
}

export interface EvdsDataPoint {
  date: string;
  value: number | null;
}

export interface EvdsSeriesData {
  serieId: string;
  serieName: string;
  data: EvdsDataPoint[];
}

export interface EvdsResponse {
  series: EvdsSeriesData[];
  startDate: string;
  endDate: string;
}

export const EVDS_FREQUENCIES = {
  DAILY: '1',
  WEEKLY: '2',
  MONTHLY: '3',
  QUARTERLY: '4',
  SEMIANNUAL: '5',
  ANNUAL: '6',
} as const;

export const KNOWN_EVDS_SERIES = [
  {
    id: 'TP.FE.OK0A01',
    name: 'TÜFE (2003=100)',
    topic: 'Enflasyon',
    frequency: '3',
    unit: 'Endeks',
  },
  {
    id: 'TP.FE.OK0B01',
    name: 'Yİ-ÜFE (2003=100)',
    topic: 'Enflasyon',
    frequency: '3',
    unit: 'Endeks',
  },
  {
    id: 'TP.FA.0001',
    name: 'Politika Faizi (Haftalık Repo)',
    topic: 'Faiz',
    frequency: '1',
    unit: 'Yüzde',
  },
  {
    id: 'TP.FA.0002',
    name: 'Ağırlıklı Ortalama Fonlama Faizi',
    topic: 'Faiz',
    frequency: '1',
    unit: 'Yüzde',
  },
  {
    id: 'TP.FA.0010',
    name: 'Mevduat Faizi (1 Aya Kadar)',
    topic: 'Faiz',
    frequency: '1',
    unit: 'Yüzde',
  },
  {
    id: 'TP.FA.0011',
    name: 'Mevduat Faizi (3 Aya Kadar)',
    topic: 'Faiz',
    frequency: '1',
    unit: 'Yüzde',
  },
  {
    id: 'TP.FA.0012',
    name: 'Mevduat Faizi (6 Aya Kadar)',
    topic: 'Faiz',
    frequency: '1',
    unit: 'Yüzde',
  },
  {
    id: 'TP.FA.0013',
    name: 'Mevduat Faizi (1 Yıla Kadar)',
    topic: 'Faiz',
    frequency: '1',
    unit: 'Yüzde',
  },
  { id: 'TP.MK.0001', name: 'M1 Para Arzı', topic: 'Para Arzı', frequency: '3', unit: 'Bin TL' },
  { id: 'TP.MK.0002', name: 'M2 Para Arzı', topic: 'Para Arzı', frequency: '3', unit: 'Bin TL' },
  { id: 'TP.MK.0003', name: 'M3 Para Arzı', topic: 'Para Arzı', frequency: '3', unit: 'Bin TL' },
  { id: 'TP.DO.0001', name: 'USD/TRY Döviz Kuru', topic: 'Döviz Kuru', frequency: '1', unit: 'TL' },
  { id: 'TP.DO.0002', name: 'EUR/TRY Döviz Kuru', topic: 'Döviz Kuru', frequency: '1', unit: 'TL' },
  { id: 'TP.DO.0003', name: 'GBP/TRY Döviz Kuru', topic: 'Döviz Kuru', frequency: '1', unit: 'TL' },
  {
    id: 'TP.OD.0001',
    name: 'TCMB Toplam Rezervler',
    topic: 'Rezervler',
    frequency: '1',
    unit: 'Milyon USD',
  },
  {
    id: 'TP.OD.0002',
    name: 'Altın Rezervleri',
    topic: 'Rezervler',
    frequency: '1',
    unit: 'Milyon USD',
  },
  {
    id: 'TP.GR.0001',
    name: 'GSYH (Cari Fiyatlarla)',
    topic: 'GSYH',
    frequency: '4',
    unit: 'Bin TL',
  },
  { id: 'TP.GR.0002', name: 'GSYH Büyüme Hızı', topic: 'GSYH', frequency: '4', unit: 'Yüzde' },
] as const;

// ===== LEGAL UPDATES (Yasal Güncelleme Bildirimleri) =====
export const LEGAL_UPDATE_CATEGORIES = ['vergi', 'sgk', 'asgari-ucret', 'diger'] as const;
export type LegalUpdateCategory = (typeof LEGAL_UPDATE_CATEGORIES)[number];

export interface LegalUpdate {
  id: string;
  title: string;
  description: string;
  category: LegalUpdateCategory | string;
  effectiveDate: string; // ISO date
  url: string | null;
  isActive: boolean;
  createdAt: string; // ISO
  updatedAt: string | null;
}

export const insertLegalUpdateSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().min(1).max(5000),
  category: z.enum(LEGAL_UPDATE_CATEGORIES).catch('diger'),
  effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'ISO tarih gerekli (YYYY-MM-DD)'),
  url: z.string().url().max(2000).optional().nullable().or(z.literal('')),
  isActive: z.boolean().optional().default(true),
});

export const updateLegalUpdateSchema = insertLegalUpdateSchema.partial();

export type InsertLegalUpdate = z.infer<typeof insertLegalUpdateSchema>;
export type UpdateLegalUpdate = z.infer<typeof updateLegalUpdateSchema>;

// ===== API KEYS (Kamuya Açık API Anahtarları) =====
export interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  isActive: boolean;
  lastUsedAt: string | null;
  notes: string | null;
  createdAt: string;
}

export const insertApiKeySchema = z.object({
  name: z.string().min(1).max(120),
  notes: z.string().max(500).optional().nullable().or(z.literal('')),
});

export const updateApiKeySchema = z.object({
  name: z.string().min(1).max(120).optional(),
  isActive: z.boolean().optional(),
  notes: z.string().max(500).optional().nullable(),
});

export type InsertApiKey = z.infer<typeof insertApiKeySchema>;
export type UpdateApiKey = z.infer<typeof updateApiKeySchema>;

// ===== TEAM MEMBERS (Ekibimiz — Uzman Kadro & İletişim) =====
export interface TeamMemberSocialLinks {
  linkedin?: string | null;
  twitter?: string | null;
  instagram?: string | null;
  github?: string | null;
  website?: string | null;
  email?: string | null;
}

export interface TeamMember {
  id: string;
  name: string;
  title: string;
  bio: string | null;
  specialties: string[];
  photoUrl: string | null;
  whatsapp: string | null;
  socialLinks: TeamMemberSocialLinks;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export const teamMemberSocialLinksSchema = z
  .object({
    linkedin: z.string().max(300).optional().nullable().or(z.literal('')),
    twitter: z.string().max(300).optional().nullable().or(z.literal('')),
    instagram: z.string().max(300).optional().nullable().or(z.literal('')),
    github: z.string().max(300).optional().nullable().or(z.literal('')),
    website: z.string().max(300).optional().nullable().or(z.literal('')),
    email: z.string().max(200).optional().nullable().or(z.literal('')),
  })
  .optional()
  .default({});

export const insertTeamMemberSchema = z.object({
  name: z.string().min(2, 'İsim en az 2 karakter olmalıdır').max(150),
  title: z.string().min(2, 'Ünvan en az 2 karakter olmalıdır').max(150),
  bio: z.string().max(2000).optional().nullable().or(z.literal('')),
  specialties: z.array(z.string().min(1).max(100)).optional().default([]),
  photoUrl: z.string().max(2000).optional().nullable().or(z.literal('')),
  whatsapp: z.string().max(50).optional().nullable().or(z.literal('')),
  socialLinks: teamMemberSocialLinksSchema,
  sortOrder: z.number().int().optional().default(100),
  isActive: z.boolean().optional().default(true),
});

export const updateTeamMemberSchema = insertTeamMemberSchema.partial();

export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;
export type UpdateTeamMember = z.infer<typeof updateTeamMemberSchema>;
