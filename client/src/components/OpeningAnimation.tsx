import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

/**
 * OpeningAnimation
 *
 * Sayfa ilk yüklendiğinde kısa bir giriş animasyonu oynatır.
 * Logo + başlık yumuşak bir şekilde belirir (0.8s).
 * sessionStorage ile tek oturumda bir kez gösterilir — kullanıcı
 * siteye tekrar girdiğinde (navigate) animasyon tekrar oynamaz.
 *
 * prefers-reduced-motion aktifse animasyon atlanır.
 */
export function OpeningAnimation({ children }: { children: React.ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    // Reduced motion: animasyonu tamamen atla
    if (prefersReducedMotion) {
      setShowIntro(false);
      return;
    }

    // sessionStorage: aynı oturumda bir kez göster
    const seen = sessionStorage.getItem('fcp_intro_seen');
    if (seen) {
      setShowIntro(false);
      return;
    }

    setShowIntro(true);
    sessionStorage.setItem('fcp_intro_seen', '1');

    // Animasyon zinciri senkronizasyonu:
    //   logo fadein  →  0–300ms  (delay 0.15, duration 0.5)
    //   bar opacity  →  300–600ms (delay 0.3, duration 0.3)
    //   bar fill     →  300–1000ms (delay 0.3, duration 0.7)
    // Overlay 850ms'de kapanır: bar ~%80 doluyken exit başlar,
    // "tamamlanma" hissi verir; önceki 350ms değer animasyonu keserdi.
    const timer = setTimeout(() => setShowIntro(false), 850);
    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);

  return (
    <>
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="intro-overlay"
            className="fixed inset-0 z-[9999] pointer-events-none flex items-center justify-center bg-background"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
          >
            <motion.div
              className="flex flex-col items-center gap-4"
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Logo / Başlık */}
              <motion.div
                className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.5, ease: 'easeOut' }}
              >
                <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                  FinancialCalcPro
                </span>
              </motion.div>

              {/* Alt çizgi / progress bar */}
              <motion.div
                className="h-1 w-32 overflow-hidden rounded-full bg-muted"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.3 }}
              >
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ delay: 0.3, duration: 0.7, ease: 'easeInOut' }}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </>
  );
}
