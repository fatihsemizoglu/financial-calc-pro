import { useState, useEffect } from 'react';
import { X, Cookie, Shield, ChevronRight } from 'lucide-react';

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      setTimeout(() => {
        setShowBanner(true);
        setTimeout(() => setIsVisible(true), 100);
      }, 2000);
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
    <>
      {/* Mobile: centered modal popup with backdrop */}
      <div
        className="md:hidden fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-3"
        style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
        aria-hidden={!isVisible}
      >
        {/* Backdrop */}
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={dismissOnly}
        />
        {/* Popup */}
        <div
          className={`relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 ${
            isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-consent-title"
        >
          {/* Header */}
          <div className="relative bg-gradient-to-br from-amber-500 to-orange-500 px-5 py-4 text-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 backdrop-blur rounded-xl">
                  <Cookie className="h-6 w-6" />
                </div>
                <div>
                  <h2 id="cookie-consent-title" className="font-bold text-lg">
                    Çerez Tercihleri
                  </h2>
                  <p className="text-xs text-amber-50/90">Gizliliğiniz bizim için önemli</p>
                </div>
              </div>
              <button
                onClick={dismissOnly}
                className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-5">
            <p className="text-sm text-slate-700 leading-relaxed mb-4">
              Bu web sitesi, size daha iyi bir deneyim sunmak için çerezler kullanır.
              Devam ederek çerez kullanımını kabul etmiş olursunuz.
            </p>

            <a
              href="/kvkk"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 mb-4 transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              Gizlilik Politikası
              <ChevronRight className="h-3.5 w-3.5" />
            </a>

            <div className="flex flex-col-reverse sm:flex-row gap-2">
              <button
                onClick={rejectCookies}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Reddet
              </button>
              <button
                onClick={acceptCookies}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-xl shadow-lg shadow-amber-500/20 transition-all"
              >
                Kabul Et
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop: bottom bar */}
      <div className="hidden md:block fixed bottom-0 left-0 right-0 z-50">
        <div
          className={`
            transform transition-transform duration-500 ease-out
            ${isVisible ? 'translate-y-0' : 'translate-y-full'}
          `}
        >
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-t border-slate-700/50">
            <div className="max-w-7xl mx-auto px-3 md:px-6 py-3 md:py-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm flex-shrink-0 mt-0.5">
                    <Cookie className="h-4 w-4 text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-slate-200 leading-relaxed">
                      Bu web sitesi, size daha iyi bir deneyim sunmak için çerezler kullanır.
                      <span className="hidden md:inline">
                        {' '}
                        Devam ederek çerez kullanımını kabul etmiş olursunuz.
                      </span>
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <a
                        href="/kvkk"
                        className="text-xs text-slate-400 hover:text-amber-400 transition-colors flex items-center gap-1"
                      >
                        <Shield className="h-3 w-3" />
                        Gizlilik Politikası
                        <ChevronRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:flex-shrink-0 ml-11 sm:ml-0">
                  <button
                    onClick={rejectCookies}
                    className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                  >
                    Reddet
                  </button>
                  <button
                    onClick={acceptCookies}
                    className="px-5 py-2 text-sm font-semibold text-slate-900 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 rounded-lg shadow-lg shadow-amber-500/20 transition-all hover:scale-105"
                  >
                    Kabul Et
                  </button>
                  <button
                    onClick={dismissOnly}
                    className="p-2 text-slate-500 hover:text-slate-300 hover:bg-white/10 rounded-lg transition-all"
                    aria-label="Kapat"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
