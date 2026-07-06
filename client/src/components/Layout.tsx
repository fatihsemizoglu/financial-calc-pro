/**
 * Main Layout Component (2026 Redesign)
 *
 * Provides the core page structure with:
 * - Glassmorphism 2.0 header with category menu
 * - Animated gradient mesh background
 * - Mobile menu support
 * - Modern footer with company info and links
 * - Service worker update notifications
 * - Cookie consent banner
 * - Scroll to top button
 * - Offline detection banner
 * - Push notification permission prompt
 *
 */
import { ReactNode, useState, useEffect, memo, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings, Category } from '@shared/schema';
import { Header2026 } from './layout/Header2026';
import { Footer2026 } from './layout/Footer2026';
import { UpdateBanner } from './UpdateBanner';
import { CookieConsent } from '@/components/CookieConsent';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { CalculatorWidget } from './CalculatorWidget';
import { BottomNav } from './BottomNav';
import { RateWidget } from '@/components/RateWidget';
import { useCalculationNotifications } from '@/hooks/useCalculationNotifications';
import { OfflineBanner } from '@/components/OfflineBanner';
import { NotificationPermissionPrompt } from '@/components/NotificationPermissionPrompt';
import { SyncStatusBadge } from '@/components/SyncStatusBadge';
import { FloatingBasket } from '@/components/FloatingBasket';
import { usePushNotifications } from '@/hooks/usePushNotifications';

interface LayoutProps {
  children: ReactNode;
}

function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    const toggleVisibility = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setIsVisible(window.scrollY > 300);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-50 p-3 bg-gray-800 hover:bg-gray-700 text-white rounded-full shadow-lg transition-colors"
          aria-label="Yukarı çık"
        >
          <ArrowUp className="h-5 w-5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

const LayoutInner = ({ children }: LayoutProps) => {
  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
    staleTime: 1000 * 60 * 5,
  });
  useCalculationNotifications();
  const { subscribe } = usePushNotifications();

  const handleNotificationAllow = useCallback(() => {
    subscribe();
  }, [subscribe]);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 1000 * 60 * 5,
  });

  return (
    <>
      <OfflineBanner />
      <UpdateBanner />
      <NotificationPermissionPrompt onAllow={handleNotificationAllow} onDismiss={() => {}} />
      <SyncStatusBadge />
      <FloatingBasket />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg"
      >
        Ana içeriğe atla
      </a>
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Header2026 settings={settings} categories={categories} />
        <div className="sticky top-0 z-40 bg-gradient-to-b from-white to-white/95 backdrop-blur-sm border-b border-slate-200/60">
          <div className="container mx-auto px-4 py-1.5">
            <RateWidget />
          </div>
        </div>
        <main id="main-content" className="flex-1 pb-20 md:pb-0" role="main">
          {children}
        </main>
        <Footer2026 categories={categories} />
        <CookieConsent />
        <ScrollToTopButton />
        <CalculatorWidget />
        <BottomNav />
      </div>
    </>
  );
};

export const Layout = memo(LayoutInner);
