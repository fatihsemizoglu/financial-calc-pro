import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language?.startsWith('en') ? 'en' : 'tr';

  const toggleLanguage = () => {
    const nextLang = currentLang === 'tr' ? 'en' : 'tr';
    i18n.changeLanguage(nextLang);
    document.documentElement.lang = nextLang === 'tr' ? 'tr-TR' : 'en-US';
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="flex items-center gap-1.5 text-sm"
      aria-label={currentLang === 'tr' ? 'Switch to English' : 'Türkçeye geç'}
    >
      <Globe className="h-4 w-4" />
      <span className="font-medium">{currentLang === 'tr' ? 'EN' : 'TR'}</span>
    </Button>
  );
}
