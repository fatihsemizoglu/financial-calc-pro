import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettingsPayload } from '@/types/settings';

export interface SocialLinks {
  facebook: string;
  twitter: string;
  linkedin: string;
  instagram: string;
  youtube: string;
  tiktok: string;
  github: string;
  telegram: string;
  whatsapp: string;
}

export interface SocialContextValue {
  social: SocialLinks;
  setSocial: (social: Partial<SocialLinks>) => void;
  isDirty: boolean;
}

const defaultSocial: SocialLinks = {
  facebook: '',
  twitter: '',
  linkedin: '',
  instagram: '',
  youtube: '',
  tiktok: '',
  github: '',
  telegram: '',
  whatsapp: '',
};

const SocialContext = createContext<SocialContextValue | null>(null);

interface SocialProviderProps {
  children: ReactNode;
}

export function SocialProvider({ children }: SocialProviderProps) {
  const [social, setSocialState] = useState<SocialLinks>(defaultSocial);
  const [isDirty, setIsDirty] = useState(false);

  const { data: serverSettings } = useQuery<SiteSettingsPayload>({
    queryKey: ['/api/settings'],
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (serverSettings) {
      setSocialState((prev) => ({
        facebook: serverSettings.socialFacebook || serverSettings.social?.facebook || prev.facebook,
        twitter: serverSettings.socialTwitter || serverSettings.social?.twitter || prev.twitter,
        linkedin: serverSettings.socialLinkedin || serverSettings.social?.linkedin || prev.linkedin,
        instagram:
          serverSettings.socialInstagram || serverSettings.social?.instagram || prev.instagram,
        youtube: serverSettings.socialYoutube || serverSettings.social?.youtube || prev.youtube,
        tiktok: serverSettings.socialTiktok || serverSettings.social?.tiktok || prev.tiktok,
        github: serverSettings.socialGithub || serverSettings.social?.github || prev.github,
        telegram: serverSettings.socialTelegram || serverSettings.social?.telegram || prev.telegram,
        whatsapp: serverSettings.socialWhatsapp || serverSettings.social?.whatsapp || prev.whatsapp,
      }));
    }
  }, [serverSettings]);

  const setSocial = useCallback((newSocial: Partial<SocialLinks>) => {
    setSocialState((prev) => {
      setIsDirty(true);
      return { ...prev, ...newSocial };
    });
  }, []);

  const value = useMemo<SocialContextValue>(
    () => ({ social, setSocial, isDirty }),
    [social, setSocial, isDirty],
  );

  return <SocialContext.Provider value={value}>{children}</SocialContext.Provider>;
}

export function useSocial() {
  const context = useContext(SocialContext);
  if (!context) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return context;
}
