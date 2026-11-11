// Context barrel file - re-export all contexts for easier imports

// Export providers
export { AuthProvider } from './AuthContext';
export { RealtimeProvider } from './RealtimeContext';
export { ThemeProvider, useTheme } from './ThemeContext';
export type { ThemeSettings, ThemeColor, ColorScheme, TypographySettings } from './ThemeContext';
export {
  colorSchemes,
  darkColorSchemes,
  fontFamilies,
  getBorderRadius,
  themePresets,
} from './ThemeContext';
export type { ThemePresetId } from './ThemeContext';

export { SocialProvider, useSocial } from './SocialContext';
export type { SocialLinks } from './SocialContext';

export { ContactProvider, useContact } from './ContactContext';
export type { ContactSettings } from './ContactContext';

export { SEOProvider, useSEO } from './SEOSettingsContext';
export type { SEOSettings } from './SEOSettingsContext';

export { SettingsProvider, useSettings } from './SettingsContext';
export type { SiteSettings, HeroSettings, FooterSettings, UISettings } from './SettingsContext';
