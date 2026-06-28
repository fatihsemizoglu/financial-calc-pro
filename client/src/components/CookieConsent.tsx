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
    <div
      className="fixed inset-x-0 bottom-0 z-[100] flex items-end justify-center"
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
        className={`relative w-full max-w-3xl mx-4 mb-4 bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-consent-title"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5">
          <div className="flex items-center gap-3 shrink-0">
            <div className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl text-white">
              <Cookie className="h-5 w-5" />
            </div>
            <div>
              <h2 id="cookie-consent-title" className="font-bold text-sm">
                Çerez Tercihleri
              </h2>
              <p className="text-xs text-slate-500">Gizliliğiniz bizim için önemli</p>
            </div>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed flex-1">
            Bu web sitesi, size daha iyi bir deneyim sunmak için çerezler kullanır.
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/kvkk"
              className="text-xs font-semibold text-amber-700 hover:text-amber-800 transition-colors whitespace-nowrap"
            >
              <Shield className="h-3 w-3 inline mr-0.5" />
              Gizlilik
            </a>
            <button
              onClick={rejectCookies}
              className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
            >
              Reddet
            </button>
            <button
              onClick={acceptCookies}
              className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-xl shadow-lg shadow-amber-500/20 transition-all whitespace-nowrap"
            >
              Kabul Et
            </button>
          </div>

          <button
            onClick={dismissOnly}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Kapat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
