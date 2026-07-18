import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useState, useEffect } from 'react';
import type { SiteSettings, InsertSiteSettings } from '@shared/schema';
import {
  SettingsHeader,
  SettingsGeneral,
  SettingsContact,
  SettingsSocial,
  SettingsRegional,
  SettingsHero,
  SettingsMaintenance,
  Settings2FA,
} from './settings/index';

export default function Settings() {
  const { toast } = useToast();
  const [formData, setFormData] = useState<InsertSiteSettings>({
    siteName: '',
    siteSlogan: '',
    siteDescription: '',
    logo: '',
    favicon: '',
    language: '',
    region: '',
    currency: '',
    dateFormat: '',
    timeFormat: '',
    contactEmail: '',
    contactPhone: '',
    contactAddress: '',
    contactCity: '',
    contactCountry: '',
    workingHours: '',
    timezone: '',
    socialFacebook: '',
    socialTwitter: '',
    socialLinkedin: '',
    socialInstagram: '',
    socialYoutube: '',
    socialTiktok: '',
    socialGithub: '',
    socialTelegram: '',
    socialWhatsapp: '',
    aboutText: '',
    footerText: '',
    metaDescription: '',
    heroBadgeText: '',
    heroTitle1: '',
    heroTitle2: '',
    heroDescription: '',
  });

  const { data: settings, isLoading } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        siteName: settings.siteName || '',
        siteSlogan: settings.siteSlogan || '',
        siteDescription: settings.siteDescription || '',
        logo: settings.logo || '',
        favicon: settings.favicon || '',
        language: settings.language || '',
        region: settings.region || '',
        currency: settings.currency || '',
        dateFormat: settings.dateFormat || '',
        timeFormat: settings.timeFormat || '',
        contactEmail: settings.contactEmail || '',
        contactPhone: settings.contactPhone || '',
        contactAddress: settings.contactAddress || '',
        contactCity: settings.contactCity || '',
        contactCountry: settings.contactCountry || '',
        workingHours: settings.workingHours || '',
        timezone: settings.timezone || '',
        socialFacebook: settings.socialFacebook || '',
        socialTwitter: settings.socialTwitter || '',
        socialLinkedin: settings.socialLinkedin || '',
        socialInstagram: settings.socialInstagram || '',
        socialYoutube: settings.socialYoutube || '',
        socialTiktok: settings.socialTiktok || '',
        socialGithub: settings.socialGithub || '',
        socialTelegram: settings.socialTelegram || '',
        socialWhatsapp: settings.socialWhatsapp || '',
        aboutText: settings.aboutText || '',
        footerText: settings.footerText || '',
        metaDescription: settings.metaDescription || '',
        heroBadgeText: settings.heroBadgeText || '',
        heroTitle1: settings.heroTitle1 || '',
        heroTitle2: settings.heroTitle2 || '',
        heroDescription: settings.heroDescription || '',
      });
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<InsertSiteSettings>) => {
      return apiRequest('PATCH', '/api/settings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({
        title: 'Ayarlar Kaydedildi',
        description: 'Site ayarları başarıyla güncellendi.',
      });
    },
    onError: () => {
      toast({
        title: 'Hata',
        description: 'Ayarlar kaydedilemedi.',
        variant: 'destructive',
      });
    },
  });

  const purgeMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/admin/purge-cache', {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast({
        title: 'Önbellek Temizlendi',
        description: 'Sunucu ve tarayıcı önbelleği başarıyla temizlendi.',
      });
    },
    onError: () => {
      toast({
        title: 'Hata',
        description: 'Önbellek temizlenirken bir hata oluştu.',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="space-y-8 p-6">
        <div className="h-32 bg-slate-200 animate-pulse rounded-3xl" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-slate-100 animate-pulse rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <SettingsHeader
        formData={formData}
        isPending={updateMutation.isPending}
        onFormDataChange={setFormData}
        onSubmit={handleSubmit}
      />

      <div className="grid gap-6">
        <SettingsGeneral formData={formData} onFormDataChange={setFormData} />

        <SettingsHero formData={formData} onFormDataChange={setFormData} />

        <SettingsRegional formData={formData} onFormDataChange={setFormData} />

        <SettingsContact formData={formData} onFormDataChange={setFormData} />

        <SettingsSocial formData={formData} onFormDataChange={setFormData} />

        <SettingsMaintenance
          isPending={purgeMutation.isPending}
          onPurgeCache={() => purgeMutation.mutate()}
        />

        <Settings2FA />
      </div>
    </div>
  );
}
