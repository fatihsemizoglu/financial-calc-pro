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

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      <div
        className={`
          transform transition-transform duration-500 ease-out
          ${isVisible ? 'translate-y-0' : 'translate-y-full'}
        `}
      >
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-t border-slate-700/50">
          <div className="max-w-7xl mx-auto px-3 md:px-6 py-3 md:py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6">
              {/* Icon & Text */}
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

              {/* Buttons */}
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
                  onClick={() => {
                    setIsVisible(false);
                    setTimeout(() => setShowBanner(false), 400);
                  }}
                  className="p-2 text-slate-500 hover:text-slate-300 hover:bg-white/10 rounded-lg transition-all"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
