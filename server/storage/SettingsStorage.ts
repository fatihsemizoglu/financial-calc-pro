import crypto from 'crypto';
import { getSupabase } from '../database';
import type { SiteSettings, InsertSiteSettings } from '@shared/schema';
import type { ISettingsStorage } from './types';

interface SettingsRow {
  id: string;
  site_name: string | null;
  site_slogan: string | null;
  site_description: string | null;
  logo: string | null;
  favicon: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  contact_address: string | null;
  contact_city: string | null;
  contact_country: string | null;
  social_facebook: string | null;
  social_twitter: string | null;
  social_linkedin: string | null;
  social_instagram: string | null;
  social_youtube: string | null;
  social_tiktok: string | null;
  social_github: string | null;
  social_telegram: string | null;
  social_whatsapp: string | null;
  about_text: string | null;
  footer_text: string | null;
  meta_description: string | null;
  theme_settings: string | null;
  ui_settings: string | null;
  hero_badge_text: string | null;
  hero_title1: string | null;
  hero_title2: string | null;
  hero_description: string | null;
  site_language: string | null;
  site_timezone: string | null;
  updated_at: string | null;
}

export class SettingsStorage implements ISettingsStorage {
  async getSiteSettings(): Promise<SiteSettings | undefined> {
    try {
      const sb = getSupabase();
      const { data, error } = await sb.from('site_settings').select('*').limit(1).single();
      if (error || !data) return this.getDefaultSettings();
      return this.parseSiteSettingsRow(data) as SiteSettings;
    } catch {
      return this.getDefaultSettings();
    }
  }

  async updateSiteSettings(settings: Partial<InsertSiteSettings>): Promise<SiteSettings> {
    const current = await this.getSiteSettings();
    const sb = getSupabase();

    if (!current || current.id === 'default-settings') {
      const id = crypto.randomUUID();
      const { error } = await sb.from('site_settings').insert({
        id,
        site_name: settings.siteName || 'FinancialCalcPro',
        site_slogan: settings.siteSlogan || null,
        site_description: settings.siteDescription || null,
        logo: settings.logo || null,
        favicon: settings.favicon || null,
        contact_email: settings.contactEmail || null,
        contact_phone: settings.contactPhone || null,
        contact_address: settings.contactAddress || null,
        contact_city: settings.contactCity || null,
        contact_country: settings.contactCountry || null,
        social_facebook: settings.socialFacebook || null,
        social_twitter: settings.socialTwitter || null,
        social_linkedin: settings.socialLinkedin || null,
        social_instagram: settings.socialInstagram || null,
        social_youtube: settings.socialYoutube || null,
        social_tiktok: settings.socialTiktok || null,
        social_github: settings.socialGithub || null,
        social_telegram: settings.socialTelegram || null,
        social_whatsapp: settings.socialWhatsapp || null,
        about_text: settings.aboutText || null,
        footer_text: settings.footerText || null,
        meta_description: settings.metaDescription || null,
        theme_settings: settings.themeSettings ? JSON.stringify(settings.themeSettings) : null,
        ui_settings: settings.uiSettings ? JSON.stringify(settings.uiSettings) : null,
        hero_badge_text: settings.heroBadgeText || null,
        hero_title1: settings.heroTitle1 || null,
        hero_title2: settings.heroTitle2 || null,
        hero_description: settings.heroDescription || null,
        site_language: settings.language || 'tr',
        site_timezone: settings.timezone || 'Europe/Istanbul',
        working_hours: (settings as any).workingHours || null,
        time_format: (settings as any).timeFormat || '24h',
        currency: (settings as any).currency || 'TRY',
        region: (settings as any).region || 'TR',
        date_format: (settings as any).dateFormat || 'DD/MM/YYYY',
        map_url: (settings as any).mapUrl || null,
        seo: (settings as any).seo || null,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
      return { id, ...settings, updatedAt: new Date() } as SiteSettings;
    }

    const updatePayload: Record<string, unknown> = {};
    if (settings.siteName !== undefined) updatePayload.site_name = settings.siteName;
    if (settings.siteSlogan !== undefined) updatePayload.site_slogan = settings.siteSlogan;
    if (settings.siteDescription !== undefined)
      updatePayload.site_description = settings.siteDescription;
    if (settings.logo !== undefined) updatePayload.logo = settings.logo;
    if (settings.favicon !== undefined) updatePayload.favicon = settings.favicon;
    if (settings.contactEmail !== undefined) updatePayload.contact_email = settings.contactEmail;
    if (settings.contactPhone !== undefined) updatePayload.contact_phone = settings.contactPhone;
    if (settings.contactAddress !== undefined)
      updatePayload.contact_address = settings.contactAddress;
    if (settings.contactCity !== undefined) updatePayload.contact_city = settings.contactCity;
    if (settings.contactCountry !== undefined)
      updatePayload.contact_country = settings.contactCountry;
    if (settings.socialFacebook !== undefined)
      updatePayload.social_facebook = settings.socialFacebook;
    if (settings.socialTwitter !== undefined) updatePayload.social_twitter = settings.socialTwitter;
    if (settings.socialLinkedin !== undefined)
      updatePayload.social_linkedin = settings.socialLinkedin;
    if (settings.socialInstagram !== undefined)
      updatePayload.social_instagram = settings.socialInstagram;
    if (settings.socialYoutube !== undefined) updatePayload.social_youtube = settings.socialYoutube;
    if (settings.socialTiktok !== undefined) updatePayload.social_tiktok = settings.socialTiktok;
    if (settings.socialGithub !== undefined) updatePayload.social_github = settings.socialGithub;
    if (settings.socialTelegram !== undefined)
      updatePayload.social_telegram = settings.socialTelegram;
    if (settings.socialWhatsapp !== undefined)
      updatePayload.social_whatsapp = settings.socialWhatsapp;
    if (settings.aboutText !== undefined) updatePayload.about_text = settings.aboutText;
    if (settings.footerText !== undefined) updatePayload.footer_text = settings.footerText;
    if (settings.metaDescription !== undefined)
      updatePayload.meta_description = settings.metaDescription;
    if (settings.themeSettings !== undefined)
      updatePayload.theme_settings = settings.themeSettings
        ? JSON.stringify(settings.themeSettings)
        : null;
    if (settings.uiSettings !== undefined)
      updatePayload.ui_settings = settings.uiSettings ? JSON.stringify(settings.uiSettings) : null;
    if (settings.heroBadgeText !== undefined)
      updatePayload.hero_badge_text = settings.heroBadgeText;
    if (settings.heroTitle1 !== undefined) updatePayload.hero_title1 = settings.heroTitle1;
    if (settings.heroTitle2 !== undefined) updatePayload.hero_title2 = settings.heroTitle2;
    if (settings.heroDescription !== undefined)
      updatePayload.hero_description = settings.heroDescription;
    if (settings.language !== undefined) updatePayload.site_language = settings.language;
    if (settings.timezone !== undefined) updatePayload.site_timezone = settings.timezone;
    if ((settings as any).workingHours !== undefined)
      updatePayload.working_hours = (settings as any).workingHours;
    if ((settings as any).timeFormat !== undefined)
      updatePayload.time_format = (settings as any).timeFormat;
    if ((settings as any).currency !== undefined)
      updatePayload.currency = (settings as any).currency;
    if ((settings as any).region !== undefined) updatePayload.region = (settings as any).region;
    if ((settings as any).dateFormat !== undefined)
      updatePayload.date_format = (settings as any).dateFormat;
    if ((settings as any).mapUrl !== undefined) updatePayload.map_url = (settings as any).mapUrl;
    if ((settings as any).seo !== undefined) updatePayload.seo = (settings as any).seo;

    if (Object.keys(updatePayload).length === 0)
      return (await this.getSiteSettings()) as SiteSettings;

    updatePayload.updated_at = new Date().toISOString();

    const { error } = await sb.from('site_settings').update(updatePayload).eq('id', current.id);
    if (error) throw error;

    return (await this.getSiteSettings()) as SiteSettings;
  }

  private getDefaultSettings(): SiteSettings {
    return {
      id: 'default-settings',
      siteName: 'FinancialCalcPro',
      siteSlogan: 'Finansal Hesaplama Platformu',
      siteDescription: null,
      logo: null,
      favicon: null,
      contactEmail: 'info@financialcalcpro.com',
      contactPhone: null,
      contactAddress: null,
      contactCity: null,
      contactCountry: null,
      socialFacebook: null,
      socialTwitter: null,
      socialLinkedin: null,
      socialInstagram: null,
      socialYoutube: null,
      socialTiktok: null,
      socialGithub: null,
      socialTelegram: null,
      socialWhatsapp: null,
      aboutText: null,
      footerText: null,
      metaDescription: null,
      themeSettings: null,
      uiSettings: null,
      heroBadgeText: 'Yeni',
      heroTitle1: 'Finansal Hesaplamalar',
      heroTitle2: 'Kolay ve Hızlı',
      heroDescription: 'Tüm finansal hesaplamalarınızı tek platform üzerinden yapın',
      language: 'tr',
      timezone: 'Europe/Istanbul',
      updatedAt: new Date(),
    } as SiteSettings;
  }

  private parseSiteSettingsRow(row: SettingsRow): Partial<SiteSettings> {
    return {
      id: row.id,
      siteName: row.site_name,
      siteSlogan: row.site_slogan,
      siteDescription: row.site_description,
      logo: row.logo,
      favicon: row.favicon,
      contactEmail: row.contact_email,
      contactPhone: row.contact_phone,
      contactAddress: row.contact_address,
      contactCity: row.contact_city,
      contactCountry: row.contact_country,
      socialFacebook: row.social_facebook,
      socialTwitter: row.social_twitter,
      socialLinkedin: row.social_linkedin,
      socialInstagram: row.social_instagram,
      socialYoutube: row.social_youtube,
      socialTiktok: row.social_tiktok,
      socialGithub: row.social_github,
      socialTelegram: row.social_telegram,
      socialWhatsapp: row.social_whatsapp,
      aboutText: row.about_text,
      footerText: row.footer_text,
      metaDescription: row.meta_description,
      themeSettings: row.theme_settings ? JSON.parse(row.theme_settings) : null,
      uiSettings: row.ui_settings ? JSON.parse(row.ui_settings) : null,
      heroBadgeText: row.hero_badge_text,
      heroTitle1: row.hero_title1,
      heroTitle2: row.hero_title2,
      heroDescription: row.hero_description,
      language: row.site_language,
      timezone: row.site_timezone,
      updatedAt: row.updated_at ? new Date(row.updated_at) : null,
    };
  }
}
