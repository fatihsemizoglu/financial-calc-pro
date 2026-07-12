import { useState, useEffect, useCallback } from 'react';

export interface ReportSettings {
  companyName: string;
  logoUrl: string;
  brandColor: string;
  showWatermark: boolean;
}

const STORAGE_KEY = 'fc_report_settings';

const DEFAULTS: ReportSettings = {
  companyName: '',
  logoUrl: '',
  brandColor: '#10b981',
  showWatermark: true,
};

function loadSettings(): ReportSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

function saveSettings(settings: ReportSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

export function useReportSettings() {
  const [settings, setSettings] = useState<ReportSettings>(loadSettings);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const updateSetting = useCallback(
    <K extends keyof ReportSettings>(key: K, value: ReportSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULTS });
  }, []);

  const hasCustomBrand = settings.companyName.length > 0 || settings.logoUrl.length > 0;

  return {
    settings,
    updateSetting,
    resetSettings,
    hasCustomBrand,
  };
}
