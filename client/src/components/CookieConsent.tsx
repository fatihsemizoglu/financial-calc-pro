import { useState, useEffect } from 'react';
import { X, Cookie, Sparkles, Settings2 } from 'lucide-react';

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
      className="fixed bottom-4 right-4 z-[100] max-w-sm w-[calc(100vw-2rem)] sm:w-96"
      style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
      aria-hidden={!isVisible}
    >
      {/* Card */}
      <div
        className={`relative bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-200/80 shadow-2xl shadow-black/10 transition-all duration-500 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'
        }`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="cookie-consent-title"
      >
        {/* Üst dekoratif çizgi */}
        <div className="h-1 w-full rounded-t-2xl bg-gradient-to-r from-violet-600 via-indigo-500 to-amber-400" />

        {!showDetails ? (
          <div className="p-4 space-y-3">
            {/* Başlık satırı */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="relative shrink-0">
                  <div className="p-2 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl text-white shadow-md shadow-violet-500/20">
                    <Cookie className="h-4 w-4" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full flex items-center justify-center shadow-sm">
                    <Sparkles className="h-1.5 w-1.5 text-white" />
                  </div>
                </div>
                <h2 id="cookie-consent-title" className="text-sm font-bold text-slate-900">
                  Çerez Tercihleri
                </h2>
              </div>
              <button
                onClick={dismissOnly}
                className="p-2 -m-0.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Açıklama */}
            <p className="text-xs text-slate-500 leading-relaxed">
              Sitemizde zorunlu çerezler, performans/analitik ve pazarlama çerezleri
              kullanılmaktadır.{' '}
              <a
                href="/cerez-politikasi"
                className="inline-block py-1.5 text-violet-600 hover:text-violet-700 font-medium underline underline-offset-2 transition-colors"
              >
                Detaylar →
              </a>
            </p>

            {/* Butonlar */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowDetails(true)}
                className="px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-xl transition-all flex items-center gap-1.5 shrink-0"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Ayarla
              </button>
              <button
                onClick={rejectAll}
                className="px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-xl transition-all shrink-0"
              >
                Reddet
              </button>
              <button
                onClick={acceptAll}
                className="flex-1 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 active:from-violet-800 active:to-indigo-800 rounded-xl shadow-sm shadow-violet-500/20 hover:shadow-violet-500/30 transition-all whitespace-nowrap"
              >
                Kabul Et
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {/* Başlık satırı */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl text-white shadow-md shadow-violet-500/20">
                  <Cookie className="h-4 w-4" />
                </div>
                <h2 id="cookie-consent-title" className="text-sm font-bold text-slate-900">
                  Çerez Tercihleri
                </h2>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Geri"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Çerez türlerini tek tek yönetebilirsiniz. Zorunlu çerezler kapatılamaz.
            </p>

            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900">Zorunlu</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Site işlevselliği için gereklidir.
                  </div>
                </div>
                <Toggle checked disabled label="Zorunlu" />
              </div>

              <div className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900">Analitik</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Sayfa görüntüleme ve hata takibi.
                  </div>
                </div>
                <Toggle
                  checked={preferences.analytics}
                  onChange={(v) => setPreferences((p) => ({ ...p, analytics: v }))}
                  label="Analitik"
                />
              </div>

              <div className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900">Pazarlama</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Reklam hedefleme için kullanılır.
                  </div>
                </div>
                <Toggle
                  checked={preferences.marketing}
                  onChange={(v) => setPreferences((p) => ({ ...p, marketing: v }))}
                  label="Pazarlama"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={rejectAll}
                className="px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors shrink-0"
              >
                Reddet
              </button>
              <button
                onClick={saveCustom}
                className="flex-1 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl shadow-sm shadow-violet-500/20 transition-colors"
              >
                Seçimi Kaydet
              </button>
            </div>
          </div>
        )}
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
