import { useState, useEffect } from 'react';
import { X, Cookie, ChevronRight, Sparkles, Settings2 } from 'lucide-react';

type ConsentValue = 'accepted' | 'rejected' | 'custom';
type CookiePreferences = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
};

const STORAGE_KEY = 'cookieConsent';

function readPreferences(): CookiePreferences | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && 'value' in parsed) {
      return {
        necessary: true,
        analytics: !!parsed.analytics,
        marketing: !!parsed.marketing,
      };
    }
    if (parsed === 'accepted') return { necessary: true, analytics: true, marketing: true };
    if (parsed === 'rejected') return { necessary: true, analytics: false, marketing: false };
  } catch {
    return null;
  }
  return null;
}

function writePreferences(value: ConsentValue, prefs: CookiePreferences) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        value,
        analytics: prefs.analytics,
        marketing: prefs.marketing,
        timestamp: new Date().toISOString(),
      }),
    );
  } catch {
    // ignore (private mode, quota, etc.)
  }
}

function applyCookiePreferences(prefs: CookiePreferences) {
  // Analytics (örn. GA4) burada load edilebilir / devre dışı bırakılabilir
  if (typeof window !== 'undefined') {
    (window as unknown as { dataLayer?: unknown[] }).dataLayer =
      (window as unknown as { dataLayer?: unknown[] }).dataLayer || [];
    (window as unknown as { cookieConsentApplied?: CookiePreferences }).cookieConsentApplied =
      prefs;
  }
}

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const existing = readPreferences();
    if (existing) {
      applyCookiePreferences(existing);
      return;
    }

    const timer = setTimeout(() => {
      setShowBanner(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsVisible(true));
      });
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const acceptAll = () => {
    const all: CookiePreferences = { necessary: true, analytics: true, marketing: true };
    setPreferences(all);
    writePreferences('accepted', all);
    applyCookiePreferences(all);
    setIsVisible(false);
    setShowDetails(false);
    setTimeout(() => setShowBanner(false), 400);
  };

  const rejectAll = () => {
    const none: CookiePreferences = { necessary: true, analytics: false, marketing: false };
    setPreferences(none);
    writePreferences('rejected', none);
    applyCookiePreferences(none);
    setIsVisible(false);
    setShowDetails(false);
    setTimeout(() => setShowBanner(false), 400);
  };

  const saveCustom = () => {
    writePreferences('custom', preferences);
    applyCookiePreferences(preferences);
    setIsVisible(false);
    setShowDetails(false);
    setTimeout(() => setShowBanner(false), 400);
  };

  const dismissOnly = () => {
    setIsVisible(false);
    setTimeout(() => setShowBanner(false), 400);
  };

  if (!showBanner) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[100]"
      style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
      aria-hidden={!isVisible}
    >
      {/* Backdrop - sadece mobilde hafif karartma */}
      <div
        className={`absolute inset-0 bg-gradient-to-t from-black/30 to-transparent transition-opacity duration-400 sm:hidden ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={dismissOnly}
      />

      {/* Banner */}
      <div
        className={`relative w-full bg-white border-t border-slate-200 shadow-[0_-8px_30px_-6px_rgba(0,0,0,0.12)] transition-all duration-400 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full'
        }`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="cookie-consent-title"
      >
        {/* Üstte ince dekoratif çizgi */}
        <div className="h-1 w-full bg-gradient-to-r from-violet-600 via-indigo-500 to-amber-400" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          {!showDetails ? (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-5">
              {/* Sol: İkon + Metin */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="relative">
                  <div className="p-2 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl text-white shadow-sm">
                    <Cookie className="h-4.5 w-4.5" />
                  </div>
                  <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-amber-400 rounded-full flex items-center justify-center shadow-xs">
                    <Sparkles className="h-1.5 w-1.5 text-white" />
                  </div>
                </div>
                <div>
                  <h2 id="cookie-consent-title" className="text-sm font-bold text-slate-900">
                    Çerez Tercihleri
                  </h2>
                </div>
              </div>

              {/* Orta: Açıklama metni */}
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex-1">
                Sitemizde zorunlu çerezler, performans/analitik çerezleri ve pazarlama çerezleri
                kullanılmaktadır. Çerez türlerini ayrı ayrı yönetebilirsiniz. Detaylar için{' '}
                <a
                  href="/cerez-politikasi"
                  className="text-violet-600 hover:text-violet-700 font-medium underline underline-offset-2 transition-colors"
                >
                  Çerez Politikamızı
                </a>{' '}
                inceleyin.
              </p>

              {/* Sağ: Butonlar */}
              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <button
                  onClick={() => setShowDetails(true)}
                  className="flex-1 sm:flex-none px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:bg-slate-100 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-1.5"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  Ayarla
                </button>
                <button
                  onClick={rejectAll}
                  className="flex-1 sm:flex-none px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-xl transition-all whitespace-nowrap"
                >
                  Reddet
                </button>
                <button
                  onClick={acceptAll}
                  className="flex-1 sm:flex-none px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 active:from-violet-800 active:to-indigo-800 rounded-xl shadow-sm shadow-violet-500/20 hover:shadow-violet-500/30 transition-all whitespace-nowrap"
                >
                  <span className="flex items-center justify-center gap-1.5">
                    Tümünü Kabul Et
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </button>
                <button
                  onClick={dismissOnly}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0 hidden sm:block"
                  aria-label="Kapat"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl text-white shadow-sm">
                    <Cookie className="h-4.5 w-4.5" />
                  </div>
                  <h2 id="cookie-consent-title" className="text-sm font-bold text-slate-900">
                    Çerez Tercihleri
                  </h2>
                </div>
                <button
                  onClick={() => setShowDetails(false)}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  aria-label="Geri"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Aşağıdan çerez türlerini tek tek yönetebilirsiniz. Zorunlu çerezler site
                işlevselliği için gereklidir ve kapatılamaz.
              </p>

              <div className="grid gap-3">
                <div className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">Zorunlu Çerezler</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Oturum açma, güvenlik ve temel site işlevselliği için gereklidir.
                    </div>
                  </div>
                  <Toggle checked disabled label="Zorunlu" />
                </div>

                <div className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Performans / Analitik Çerezler
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Site kullanımını anonim olarak ölçer (ör. sayfa görüntüleme, hata takibi).
                    </div>
                  </div>
                  <Toggle
                    checked={preferences.analytics}
                    onChange={(v) => setPreferences((p) => ({ ...p, analytics: v }))}
                    label="Analitik"
                  />
                </div>

                <div className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      Pazarlama / Reklam Çerezleri
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Reklam performansı ölçümü ve hedefleme için kullanılır.
                    </div>
                  </div>
                  <Toggle
                    checked={preferences.marketing}
                    onChange={(v) => setPreferences((p) => ({ ...p, marketing: v }))}
                    label="Pazarlama"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
                <button
                  onClick={rejectAll}
                  className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Tümünü Reddet
                </button>
                <button
                  onClick={saveCustom}
                  className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl shadow-sm transition-colors"
                >
                  Seçimi Kaydet
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 ${
        checked ? 'bg-violet-600' : 'bg-slate-300'
      } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}
