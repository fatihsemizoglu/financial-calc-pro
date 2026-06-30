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
    setTimeout(() => setShowBanner(false), 400);
  };

  const rejectCookies = () => {
    localStorage.setItem('cookieConsent', 'rejected');
    setIsVisible(false);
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
        className={`relative w-full bg-white border-t border-slate-200 shadow-[0_-8px_30px_-6px_rgba(0,0,0,0.12)] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full'
        }`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="cookie-consent-title"
      >
        {/* Üstte ince dekoratif çizgi */}
        <div className="h-1 w-full bg-gradient-to-r from-violet-600 via-indigo-500 to-amber-400" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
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
              Size daha iyi bir deneyim sunmak için çerezler kullanıyoruz. Devam ederek{' '}
              <a href="/kvkk" className="text-violet-600 hover:text-violet-700 font-medium underline underline-offset-2 transition-colors">
                Çerez Politikası
              </a>
              'nı kabul etmiş olursunuz.
            </p>

            {/* Sağ: Butonlar */}
            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
              <button
                onClick={rejectCookies}
                className="flex-1 sm:flex-none px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-xl transition-all whitespace-nowrap"
              >
                Reddet
              </button>
              <button
                onClick={acceptCookies}
                className="flex-1 sm:flex-none px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 active:from-violet-800 active:to-indigo-800 rounded-xl shadow-sm shadow-violet-500/20 hover:shadow-violet-500/30 transition-all whitespace-nowrap"
              >
                <span className="flex items-center justify-center gap-1.5">
                  Kabul Et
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
        </div>
      </div>
    </div>
  );
}