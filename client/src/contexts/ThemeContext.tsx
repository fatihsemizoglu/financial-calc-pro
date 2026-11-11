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

export interface ThemeColor {
  name: string;
  value: string;
  gradient: string;
}

export interface ColorScheme {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  foreground: string;
}

export interface TypographySettings {
  fontFamily: string;
  fontFamilyHeading: string;
  fontSizeBase: number;
  fontSizeHeading: number;
  lineHeight: number;
  letterSpacing: number;
  fontWeightNormal: number;
  fontWeightMedium: number;
  fontWeightBold: number;
}

export type ThemePresetId = 'klasik' | 'cizgi';

export interface ThemeSettings {
  preset: ThemePresetId;
  mode: 'light' | 'dark' | 'system';
  colorScheme: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  spacing: 'compact' | 'normal' | 'relaxed';
  typography: TypographySettings;
  customColors: {
    primary: string;
    secondary: string;
    accent: string;
    muted: string;
    card: string;
    border: string;
  };
}

export interface ThemeContextValue {
  theme: ThemeSettings;
  setTheme: (theme: Partial<ThemeSettings>) => void;
  resetTheme: () => void;
  applyThemeToDOM: () => void;
  isDirty: boolean;
}

const defaultTypography: TypographySettings = {
  fontFamily: 'Manrope',
  fontFamilyHeading: 'Fraunces',
  fontSizeBase: 16,
  fontSizeHeading: 32,
  lineHeight: 1.6,
  letterSpacing: 0,
  fontWeightNormal: 400,
  fontWeightMedium: 500,
  fontWeightBold: 700,
};

export const defaultTheme: ThemeSettings = {
  preset: 'klasik',
  mode: 'light',
  colorScheme: 'oxblood',
  primaryColor: '#7a1f2b',
  secondaryColor: '#1c2237',
  accentColor: '#d4a017',
  backgroundColor: '#f6f1e8',
  textColor: '#161a26',
  borderRadius: 'lg',
  spacing: 'normal',
  typography: defaultTypography,
  customColors: {
    primary: '#7a1f2b',
    secondary: '#1c2237',
    accent: '#d4a017',
    muted: '#5a6072',
    card: '#fdfaf3',
    border: '#dcd3c2',
  },
};

/** Çizgi — cool paper, Inter, teal ink. Klasik token'lara dokunmaz. */
export const cizgiTheme: ThemeSettings = {
  preset: 'cizgi',
  mode: 'light',
  colorScheme: 'cizgi',
  primaryColor: '#0f6e6b',
  secondaryColor: '#16324f',
  accentColor: '#e07a3d',
  backgroundColor: '#f3f6f8',
  textColor: '#14202e',
  borderRadius: 'md',
  spacing: 'compact',
  typography: {
    fontFamily: 'Inter',
    fontFamilyHeading: 'Inter',
    fontSizeBase: 16,
    fontSizeHeading: 40,
    lineHeight: 1.5,
    letterSpacing: -0.02,
    fontWeightNormal: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
  },
  customColors: {
    primary: '#0f6e6b',
    secondary: '#16324f',
    accent: '#e07a3d',
    muted: '#5c6b7a',
    card: '#ffffff',
    border: '#d5dee6',
  },
};

export const themePresets: Record<ThemePresetId, ThemeSettings> = {
  klasik: defaultTheme,
  cizgi: cizgiTheme,
};

export const colorSchemes: ColorScheme[] = [
  {
    id: 'oxblood',
    name: 'Oxblood',
    primary: '#7a1f2b',
    secondary: '#1c2237',
    accent: '#d4a017',
    background: '#f6f1e8',
    foreground: '#161a26',
  },
  {
    id: 'midnight',
    name: 'Gece Yarısı',
    primary: '#3a5a8c',
    secondary: '#1a2438',
    accent: '#c9a961',
    background: '#f6f1e8',
    foreground: '#161a26',
  },
  {
    id: 'verdigris',
    name: 'Verdigris',
    primary: '#3d6b56',
    secondary: '#1f2e28',
    accent: '#c19a3e',
    background: '#f6f1e8',
    foreground: '#161a26',
  },
  {
    id: 'plum',
    name: 'Erik',
    primary: '#5e2c4d',
    secondary: '#2a1a26',
    accent: '#c89a3e',
    background: '#f6f1e8',
    foreground: '#161a26',
  },
  {
    id: 'rust',
    name: 'Pas',
    primary: '#a64a1f',
    secondary: '#3a1f10',
    accent: '#d4a017',
    background: '#f6f1e8',
    foreground: '#161a26',
  },
  {
    id: 'graphite',
    name: 'Grafit',
    primary: '#3a3f48',
    secondary: '#1a1d22',
    accent: '#b88a3e',
    background: '#f6f1e8',
    foreground: '#161a26',
  },
];

export const darkColorSchemes: ColorScheme[] = [
  {
    id: 'blue-dark',
    name: 'Mavi (Karanlık)',
    primary: '#60a5fa',
    secondary: '#818cf8',
    accent: '#fbbf24',
    background: '#0f172a',
    foreground: '#f1f5f9',
  },
  {
    id: 'emerald-dark',
    name: 'Zümrüt (Karanlık)',
    primary: '#34d399',
    secondary: '#10b981',
    accent: '#fbbf24',
    background: '#0f172a',
    foreground: '#f1f5f9',
  },
  {
    id: 'violet-dark',
    name: 'Mor (Karanlık)',
    primary: '#a78bfa',
    secondary: '#8b5cf6',
    accent: '#fbbf24',
    background: '#0f172a',
    foreground: '#f1f5f9',
  },
];

export const fontFamilies = [
  { value: 'Manrope', label: 'Manrope' },
  { value: 'Fraunces', label: 'Fraunces' },
  { value: 'JetBrains Mono', label: 'JetBrains Mono' },
  { value: 'Bricolage Grotesque', label: 'Bricolage Grotesque' },
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans' },
  { value: 'Sora', label: 'Sora' },
  { value: 'DM Serif Display', label: 'DM Serif Display' },
  { value: 'Playfair Display', label: 'Playfair Display' },
  { value: 'Newsreader', label: 'Newsreader' },
  { value: 'Inter', label: 'Inter' },
];

const borderRadiusMap = {
  none: '0',
  sm: '0.25rem',
  md: '0.5rem',
  lg: '0.75rem',
  xl: '1rem',
  full: '9999px',
} as const;

export function getBorderRadius(radius: ThemeSettings['borderRadius']): string {
  return borderRadiusMap[radius] || '0.5rem';
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeSettings>(defaultTheme);
  const [isDirty, setIsDirty] = useState(false);

  const { data: serverSettings } = useQuery<SiteSettingsPayload>({
    queryKey: ['/api/settings'],
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (serverSettings?.themeSettings) {
      try {
        const themeData =
          typeof serverSettings.themeSettings === 'string'
            ? JSON.parse(serverSettings.themeSettings)
            : serverSettings.themeSettings;
        if (themeData && typeof themeData === 'object') {
          setThemeState((prev) => ({ ...prev, ...themeData }));
        }
      } catch (e) {
        console.error('Failed to parse theme settings:', e);
      }
    }
  }, [serverSettings]);

  const setTheme = useCallback((newTheme: Partial<ThemeSettings>) => {
    setThemeState((prev) => {
      const updated = { ...prev, ...newTheme };

      if ('colorScheme' in newTheme) {
        const scheme = colorSchemes.find((s) => s.id === newTheme.colorScheme);
        if (scheme) {
          updated.primaryColor = scheme.primary;
          updated.secondaryColor = scheme.secondary;
          updated.accentColor = scheme.accent;
          updated.customColors.primary = scheme.primary;
          updated.customColors.secondary = scheme.secondary;
          updated.customColors.accent = scheme.accent;
        }
      }

      setIsDirty(true);
      return updated;
    });
  }, []);

  const resetTheme = useCallback(() => {
    setThemeState(defaultTheme);
    setIsDirty(true);
  }, []);

  const applyThemeToDOM = useCallback(() => {
    const root = document.documentElement;

    const hexToHSL = (hex: string): string => {
      hex = hex.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16) / 255;
      const g = parseInt(hex.substring(2, 4), 16) / 255;
      const b = parseInt(hex.substring(4, 6), 16) / 255;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let h = 0,
        s = 0;
      const l = (max + min) / 2;

      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        switch (max) {
          case r:
            h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
            break;
          case g:
            h = ((b - r) / d + 2) / 6;
            break;
          case b:
            h = ((r - g) / d + 4) / 6;
            break;
        }
      }

      return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
    };

    root.style.setProperty('--primary', hexToHSL(theme.primaryColor));
    root.style.setProperty('--secondary', hexToHSL(theme.secondaryColor));
    root.style.setProperty('--accent', hexToHSL(theme.accentColor));
    root.style.setProperty('--background', hexToHSL(theme.backgroundColor));
    root.style.setProperty('--foreground', hexToHSL(theme.textColor));
    root.style.setProperty('--ring', hexToHSL(theme.primaryColor));

    const radiusMap = {
      none: '0rem',
      sm: '0.25rem',
      md: '0.375rem',
      lg: '0.5rem',
      xl: '0.75rem',
      full: '9999px',
    };
    const radiusValue = radiusMap[theme.borderRadius] || '0.5rem';
    root.style.setProperty('--radius', radiusValue);
    root.style.setProperty('--radius-lg', radiusValue);
    root.style.setProperty('--radius-md', radiusValue);
    root.style.setProperty('--radius-xl', radiusValue);
    root.style.setProperty('--radius-2xl', radiusValue);

    const quoteFamily = (name: string) => (name.includes(' ') ? `"${name}"` : name);
    root.dataset.themePreset = theme.preset || 'klasik';
    root.style.setProperty('--font-family', quoteFamily(theme.typography.fontFamily));
    const heading = quoteFamily(theme.typography.fontFamilyHeading);
    root.style.setProperty('--font-family-heading', heading);
    root.style.setProperty('--font-display', heading);
    root.style.setProperty('--font-size-base', `${theme.typography.fontSizeBase}px`);
    root.style.setProperty('--line-height', String(theme.typography.lineHeight));

    root.style.setProperty('--weight-normal', String(theme.typography.fontWeightNormal));
    root.style.setProperty('--weight-medium', String(theme.typography.fontWeightMedium));
    root.style.setProperty('--weight-bold', String(theme.typography.fontWeightBold));
  }, [theme]);

  useEffect(() => {
    applyThemeToDOM();
  }, [theme, applyThemeToDOM]);

  // Apply dark class to <html> based on theme.mode (light/dark/system)
  useEffect(() => {
    const root = document.documentElement;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const isDark = theme.mode === 'dark' || (theme.mode === 'system' && mql.matches);
      root.classList.toggle('dark', isDark);
    };

    apply();
    mql.addEventListener('change', apply);
    return () => mql.removeEventListener('change', apply);
  }, [theme.mode]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, resetTheme, applyThemeToDOM, isDirty }),
    [theme, setTheme, resetTheme, applyThemeToDOM, isDirty],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
