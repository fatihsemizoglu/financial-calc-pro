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
import {
  Component,
  ReactNode,
  useState,
  useEffect,
  memo,
  useCallback,
  Suspense,
  lazy,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings, Category } from '@shared/schema';
import { Header2026 } from './layout/Header2026';
import { Footer2026 } from './layout/Footer2026';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { BottomNav } from './BottomNav';
import { useCalculationNotifications } from '@/hooks/useCalculationNotifications';

// Post-paint, lazy-loaded UI — kept out of the critical first-load bundle.
const CookieConsent = lazy(() =>
  import('@/components/CookieConsent').then((m) => ({ default: m.CookieConsent })),
);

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
          className="fixed bottom-20 right-4 z-50 p-3 bg-gray-800 hover:bg-gray-700 text-white rounded-full shadow-lg transition-colors md:bottom-6 md:right-6"
          aria-label="Yukarı çık"
        >
          <ArrowUp className="h-5 w-5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

// Minimal error boundary: if a post-paint lazy chunk fails to load (e.g.
// transient network error), silently drop the non-critical UI instead of
// bubbling to the global ErrorBoundary and blanking the whole app.
class PostPaintBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

function PostPaint({ show, children }: { show: boolean; children: ReactNode }) {
  if (!show) return null;
  return (
    <PostPaintBoundary>
      <Suspense fallback={null}>{children}</Suspense>
    </PostPaintBoundary>
  );
}

const LayoutInner = ({ children }: LayoutProps) => {
  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
    staleTime: 1000 * 60 * 5,
  });
  useCalculationNotifications();

  // Mount post-paint components only after the main thread is idle (or ~1.2s
  // as a fallback), so their chunks never block the initial render.
  const [postPaint, setPostPaint] = useState(false);
  useEffect(() => {
    const schedule = () => setPostPaint(true);
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(schedule, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(schedule, 1200);
    return () => window.clearTimeout(id);
  }, []);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
    staleTime: 1000 * 60 * 5,
  });

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg"
      >
        Ana içeriğe atla
      </a>
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Header2026 settings={settings} categories={categories} />
        {/* pb-24 for mobile nav, safe-area padding for iOS notch support */}
        <main
          id="main-content"
          className="flex-1 pb-[calc(6rem+max(env(safe-area-inset-bottom),0.75rem))] md:pb-0"
          role="main"
        >
          {children}
        </main>
        <Footer2026 categories={categories} />
        <PostPaint show={postPaint}>
          <CookieConsent />
        </PostPaint>
        <ScrollToTopButton />
        <BottomNav />
      </div>
    </>
  );
};

export const Layout = memo(LayoutInner);
