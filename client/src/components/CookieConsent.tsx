import { useState, useEffect } from 'react';
import { X, Cookie, Shield, ChevronRight, Sparkles } from 'lucide-react';

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      const timer = setTimeout(() => {
        setShowBanner(true);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => setIsVisible(true));
        });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    setIsVisible(false);
    setTimeout(() => setShowBanner(false), 500);
  };

  const rejectCookies = () => {
    localStorage.setItem('cookieConsent', 'rejected');
    setIsVisible(false);
    setTimeout(() => setShowBanner(false), 500);
  };

  const dismissOnly = () => {
    setIsVisible(false);
    setTimeout(() => setShowBanner(false), 500);
  };

  if (!showBanner) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6"
      style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
      aria-hidden={!isVisible}
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-black/70 backdrop-blur-md transition-all duration-500 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={dismissOnly}
      />

      {/* Popup */}
      <div
        className={`relative w-full max-w-md sm:max-w-lg bg-white rounded-none sm:rounded-3xl shadow-[0_20px_60px_-12px_rgba(0,0,0,0.4)] overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-12 scale-[0.96]'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-consent-title"
      >
        {/* Top decorative gradient bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-violet-600 via-indigo-500 to-amber-400" />

        <div className="p-6 sm:p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-5">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="p-3 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl text-white shadow-lg shadow-violet-500/25">
                  <Cookie className="h-6 w-6" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center shadow-sm">
                  <Sparkles className="h-2.5 w-2.5 text-white" />
                </div>
              </div>
              <div>
                <h2
                  id="cookie-consent-title"
                  className="text-lg font-bold text-slate-900 tracking-tight"
                >
                  Çerez Tercihleri
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">Gizliliğiniz bizim için önemli</p>
              </div>
            </div>
            <button
              onClick={dismissOnly}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0 -mr-1 -mt-1"
              aria-label="Kapat"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Content */}
          <div className="space-y-4 mb-6">
            <p className="text-sm text-slate-600 leading-relaxed">
              Size ve tercihlerinize uygun bir deneyim sunmak, site trafiğini analiz etmek ve
              içeriklerimizi iyileştirmek için çerezler kullanıyoruz.
            </p>

            {/* Info cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="p-1.5 bg-emerald-100 rounded-lg shrink-0 mt-0.5">
                  <Shield className="h-3.5 w-3.5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Güvenli Veri</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                    Verileriniz şifrelenir ve asla üçüncü taraflarla paylaşılmaz
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="p-1.5 bg-amber-100 rounded-lg shrink-0 mt-0.5">
                  <Cookie className="h-3.5 w-3.5 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Kişiselleştirme</p>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
                    Tercihlerinize göre optimize edilmiş bir deneyim
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <a
              href="/kvkk"
              className="group flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-500 hover:text-slate-700 bg-transparent hover:bg-slate-50 rounded-xl transition-all whitespace-nowrap order-3 sm:order-1"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Gizlilik Politikası</span>
              <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </a>
            <button
              onClick={rejectCookies}
              className="flex-1 sm:flex-none px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-xl transition-all whitespace-nowrap order-2"
            >
              Reddet
            </button>
            <button
              onClick={acceptCookies}
              className="flex-1 sm:flex-none px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 active:from-violet-800 active:to-indigo-800 rounded-xl shadow-lg shadow-violet-500/25 hover:shadow-violet-500/35 transition-all whitespace-nowrap order-1 sm:order-3"
            >
              <span className="flex items-center justify-center gap-2">
                Kabul Et
                <ChevronRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}