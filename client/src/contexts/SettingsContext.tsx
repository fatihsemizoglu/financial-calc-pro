import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { SiteSettingsPayload } from '@/types/settings';
import { apiRequest } from '@/lib/queryClient';
import { useTheme, ThemeSettings } from './ThemeContext';
import { useSocial, SocialLinks } from './SocialContext';
import { useContact, ContactSettings } from './ContactContext';
import { useSEO, SEOSettings } from './SEOSettingsContext';

export interface HeroSettings {
  heroBadgeText: string;
  heroTitle1: string;
  heroTitle2: string;
  heroDescription: string;
}

export interface FooterSettings {
  footerText: string;
  aboutText: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
}

export interface UISettings {
  animations: boolean;
  reducedMotion: boolean;
  glassmorphism: boolean;
  shadows: boolean;
  gradients: boolean;
}

export interface SiteSettings {
  siteName: string;
  siteSlogan: string;
  siteDescription: string;
  logo: string;
  favicon: string;
  language: string;
  region: string;
  currency: string;
  dateFormat: string;
  timeFormat: string;
  seo: SEOSettings;
  social: SocialLinks;
  contact: ContactSettings;
  theme: ThemeSettings;
  heroSettings: HeroSettings;
  footerSettings: FooterSettings;
  ui: UISettings;
}

export interface SettingsContextValue {
  theme: ThemeSettings;
  setTheme: (theme: Partial<ThemeSettings>) => void;
  resetTheme: () => void;

  siteSettings: Partial<SiteSettings>;
  setSiteSettings: (settings: Partial<SiteSettings>) => void;

  seo: SEOSettings;
  setSeo: (seo: Partial<SEOSettings>) => void;

  social: SocialLinks;
  setSocial: (social: Partial<SocialLinks>) => void;

  contact: ContactSettings;
  setContact: (contact: Partial<ContactSettings>) => void;

  ui: UISettings;
  setUi: (ui: Partial<UISettings>) => void;

  saveSettings: () => Promise<void>;
  resetAllSettings: () => void;
  applyThemeToDOM: () => void;
  discardChanges: () => void;

  isDirty: boolean;
  isSaving: boolean;
  lastSaved: Date | null;
  hasChanges: boolean;
}

const defaultUI: UISettings = {
  animations: true,
  reducedMotion: false,
  glassmorphism: true,
  shadows: true,
  gradients: true,
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

interface SettingsProviderProps {
  children: ReactNode;
  initialSettings?: Partial<SiteSettings>;
}

export function SettingsProvider({ children, initialSettings }: SettingsProviderProps) {
  const queryClient = useQueryClient();
  const [isDirty, setIsDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const themeContext = useTheme();
  const socialContext = useSocial();
  const contactContext = useContact();
  const seoContext = useSEO();

  const [ui, setUiState] = useState(defaultUI);

  const [siteSettings, setSiteSettingsState] = useState<Partial<SiteSettings>>({
    siteName: initialSettings?.siteName || 'FinancialCalcPro',
    siteSlogan: initialSettings?.siteSlogan || '',
    siteDescription: initialSettings?.siteDescription || '',
    logo: initialSettings?.logo || '',
    favicon: initialSettings?.favicon || '',
    language: initialSettings?.language || 'tr',
    region: initialSettings?.region || 'TR',
    currency: initialSettings?.currency || 'TRY',
    dateFormat: initialSettings?.dateFormat || 'DD/MM/YYYY',
    timeFormat: initialSettings?.timeFormat || '24h',
    heroSettings: initialSettings?.heroSettings || {
      heroBadgeText: 'Ücretsiz Hesaplama Platformu',
      heroTitle1: 'Tüm Hesaplamalarınız',
      heroTitle2: 'Tek Bir Platformda',
      heroDescription:
        'Finansal, matematiksel ve istatistiksel hesaplamalarınızı kolayca yapın. Ücretsiz ve hızlı!',
    },
    footerSettings: initialSettings?.footerSettings || {
      footerText: '© 2026 FinancialCalcPro. Tüm hakları saklıdır.',
      aboutText: 'FinancialCalcPro, tüm hesaplama ihtiyaçlarınız için kapsamlı bir platform sunar.',
      contactEmail: 'info@financialcalcpro.com',
      contactPhone: '',
      contactAddress: '',
    },
  });

  const { data: serverSettings } = useQuery<SiteSettingsPayload>({
    queryKey: ['/api/settings'],
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (serverSettings) {
      setSiteSettingsState((prev) => ({
        ...prev,
        siteName: serverSettings.siteName || prev.siteName,
        siteSlogan: serverSettings.siteSlogan || prev.siteSlogan,
        siteDescription: serverSettings.siteDescription || prev.siteDescription,
        logo: serverSettings.logo || prev.logo,
        favicon: serverSettings.favicon || prev.favicon,
        language: serverSettings.language || serverSettings.siteLanguage || prev.language,
        region: serverSettings.region || prev.region,
        currency: serverSettings.currency || prev.currency,
        dateFormat: serverSettings.dateFormat || prev.dateFormat,
        timeFormat: serverSettings.timeFormat || prev.timeFormat,
        heroSettings: {
          heroBadgeText: serverSettings.heroBadgeText || prev.heroSettings?.heroBadgeText || '',
          heroTitle1: serverSettings.heroTitle1 || prev.heroSettings?.heroTitle1 || '',
          heroTitle2: serverSettings.heroTitle2 || prev.heroSettings?.heroTitle2 || '',
          heroDescription:
            serverSettings.heroDescription || prev.heroSettings?.heroDescription || '',
        },
        footerSettings: {
          footerText: serverSettings.footerText || prev.footerSettings?.footerText || '',
          aboutText: serverSettings.aboutText || prev.footerSettings?.aboutText || '',
          contactEmail: serverSettings.contactEmail || prev.footerSettings?.contactEmail || '',
          contactPhone: serverSettings.contactPhone || prev.footerSettings?.contactPhone || '',
          contactAddress:
            serverSettings.contactAddress || prev.footerSettings?.contactAddress || '',
        },
      }));

      if (serverSettings.uiSettings) {
        try {
          const uiData =
            typeof serverSettings.uiSettings === 'string'
              ? JSON.parse(serverSettings.uiSettings)
              : serverSettings.uiSettings;
          if (uiData && typeof uiData === 'object') {
            setUiState((prev) => ({ ...prev, ...uiData }));
          }
        } catch (e) {
          console.error('Failed to parse UI settings:', e);
        }
      }
    }
  }, [serverSettings]);

  const saveMutation = useMutation({
    mutationFn: async (data: Partial<SiteSettings>) => {
      return apiRequest('PATCH', '/api/settings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      setLastSaved(new Date());
      setIsDirty(false);
    },
  });

  const setSiteSettings = useCallback((newSettings: Partial<SiteSettings>) => {
    setSiteSettingsState((prev) => {
      setIsDirty(true);
      return { ...prev, ...newSettings };
    });
  }, []);

  const setUi = useCallback((newUi: Partial<UISettings>) => {
    setUiState((prev) => {
      setIsDirty(true);
      return { ...prev, ...newUi };
    });
  }, []);

  const resetAllSettings = useCallback(() => {
    themeContext.resetTheme();
    seoContext.setSeo({} as SEOSettings);
    socialContext.setSocial({} as SocialLinks);
    contactContext.setContact({} as ContactSettings);
    setUiState(defaultUI);
    setSiteSettingsState({
      siteName: 'FinancialCalcPro',
      siteSlogan: '',
      siteDescription: '',
      logo: '',
      favicon: '',
      language: 'tr',
      region: 'TR',
      currency: 'TRY',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
      heroSettings: {
        heroBadgeText: 'Ücretsiz Hesaplama Platformu',
        heroTitle1: 'Tüm Hesaplamalarınız',
        heroTitle2: 'Tek Bir Platformda',
        heroDescription:
          'Finansal, matematiksel ve istatistiksel hesaplamalarınızı kolayca yapın. Ücretsiz ve hızlı!',
      },
      footerSettings: {
        footerText: '© 2026 FinancialCalcPro. Tüm hakları saklıdır.',
        aboutText:
          'FinancialCalcPro, tüm hesaplama ihtiyaçlarınız için kapsamlı bir platform sunar.',
        contactEmail: 'info@financialcalcpro.com',
        contactPhone: '',
        contactAddress: '',
      },
    });
    setIsDirty(true);
  }, [themeContext, seoContext, socialContext, contactContext]);

  const discardChanges = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
    setIsDirty(false);
  }, [queryClient]);

  useEffect(() => {
    document.body.classList.toggle('animate', ui.animations);
    document.body.classList.toggle('reduced-motion', ui.reducedMotion);
    document.body.classList.toggle('glassmorphism', ui.glassmorphism);
    document.body.classList.toggle('shadows', ui.shadows);
    document.body.classList.toggle('gradients', ui.gradients);
  }, [ui]);

  const saveSettings = useCallback(async () => {
    const footerSettingsData = siteSettings?.footerSettings || ({} as FooterSettings);
    const heroSettingsData = siteSettings?.heroSettings || ({} as HeroSettings);

    const data: any = {
      ...siteSettings,
      footerText: footerSettingsData.footerText || null,
      aboutText: footerSettingsData.aboutText || null,
      heroBadgeText: heroSettingsData.heroBadgeText || null,
      heroTitle1: heroSettingsData.heroTitle1 || null,
      heroTitle2: heroSettingsData.heroTitle2 || null,
      heroDescription: heroSettingsData.heroDescription || null,
      logo: siteSettings.logo || null,
      favicon: siteSettings.favicon || null,
      language: siteSettings.language || null,
      region: siteSettings.region || null,
      currency: siteSettings.currency || null,
      dateFormat: siteSettings.dateFormat || null,
      timeFormat: siteSettings.timeFormat || null,
      contactEmail: contactContext.contact.email || null,
      contactPhone: contactContext.contact.phone || null,
      contactAddress: contactContext.contact.address || null,
      contactCity: contactContext.contact.city || null,
      contactCountry: contactContext.contact.country || null,
      workingHours: contactContext.contact.workingHours || null,
      timezone: contactContext.contact.timezone || null,
      mapUrl: contactContext.contact.mapUrl || null,
      socialFacebook: socialContext.social.facebook || null,
      socialTwitter: socialContext.social.twitter || null,
      socialLinkedin: socialContext.social.linkedin || null,
      socialInstagram: socialContext.social.instagram || null,
      socialYoutube: socialContext.social.youtube || null,
      socialTiktok: socialContext.social.tiktok || null,
      socialGithub: socialContext.social.github || null,
      socialTelegram: socialContext.social.telegram || null,
      socialWhatsapp: socialContext.social.whatsapp || null,
      themeSettings: themeContext.theme ? JSON.stringify(themeContext.theme) : null,
      uiSettings: ui ? JSON.stringify(ui) : null,
      seo: seoContext.seo ? JSON.stringify(seoContext.seo) : null,
    };

    await saveMutation.mutateAsync(data);
  }, [siteSettings, themeContext, seoContext, contactContext, socialContext, ui, saveMutation]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      theme: themeContext.theme,
      setTheme: (partial) => {
        themeContext.setTheme(partial);
        setIsDirty(true);
      },
      resetTheme: () => {
        themeContext.resetTheme();
        setIsDirty(true);
      },
      siteSettings,
      setSiteSettings,
      seo: seoContext.seo,
      setSeo: seoContext.setSeo,
      social: socialContext.social,
      setSocial: socialContext.setSocial,
      contact: contactContext.contact,
      setContact: contactContext.setContact,
      ui,
      setUi,
      saveSettings,
      resetAllSettings,
      applyThemeToDOM: themeContext.applyThemeToDOM,
      discardChanges,
      isDirty,
      isSaving: saveMutation.isPending,
      lastSaved,
      hasChanges: isDirty,
    }),
    [
      themeContext,
      siteSettings,
      setSiteSettings,
      seoContext,
      socialContext,
      contactContext,
      ui,
      setUi,
      saveSettings,
      resetAllSettings,
      discardChanges,
      isDirty,
      saveMutation.isPending,
      lastSaved,
    ],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
