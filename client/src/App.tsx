import * as React from 'react';
import { Suspense, useEffect, useMemo } from 'react';
import { Switch, Route, useLocation } from 'wouter';
import { AnimatePresence } from 'framer-motion';
import { queryClient } from './lib/queryClient';
import { QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { SocialProvider } from '@/contexts/SocialContext';
import { ContactProvider } from '@/contexts/ContactContext';
import { SEOProvider } from '@/contexts/SEOSettingsContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { ComparisonBasketProvider } from '@/contexts/ComparisonBasketContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Layout } from '@/components/Layout';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { PwaInstallBanner } from '@/components/PwaInstallBanner';
import { OpeningAnimation } from '@/components/OpeningAnimation';
import { PageTransition } from '@/components/PageTransition';

// Lazy loaded pages
const Home = React.lazy(() => import('@/pages/Home'));
const CategoryPage = React.lazy(() => import('@/pages/CategoryPage'));
const CalculationDetail = React.lazy(() => import('@/pages/CalculationDetail'));
const Blog = React.lazy(() => import('@/pages/Blog'));
const BlogDetail = React.lazy(() => import('@/pages/BlogDetail'));
const Calculations = React.lazy(() => import('@/pages/Calculations'));
const Compare = React.lazy(() => import('@/pages/Compare'));
const EditorPicks = React.lazy(() => import('@/pages/EditorPicks'));
const Contact = React.lazy(() => import('@/pages/Contact'));
const KVKK = React.lazy(() => import('@/pages/KVKK'));
const PrivacyPolicy = React.lazy(() => import('@/pages/PrivacyPolicy'));
const TermsOfUse = React.lazy(() => import('@/pages/TermsOfUse'));
const CookiePolicy = React.lazy(() => import('@/pages/CookiePolicy'));
const AboutUs = React.lazy(() => import('@/pages/AboutUs'));
const UnitConverter = React.lazy(() => import('@/pages/UnitConverter'));
const EmbedWidget = React.lazy(() => import('@/pages/EmbedWidget'));
const NotFound = React.lazy(() => import('@/pages/not-found'));

const NotificationSettingsPage = React.lazy(() => import('@/pages/NotificationSettingsPage'));
const TaxCalendarPage = React.lazy(() => import('@/pages/TaxCalendarPage'));
const MaliParametrelerPage = React.lazy(() => import('@/pages/MaliParametrelerPage'));
const YIFEndeksPage = React.lazy(() => import('@/pages/YIFEndeksPage'));
const TUFEEndeksPage = React.lazy(() => import('@/pages/TUFEEndeksPage'));
const TCMBKurlarPage = React.lazy(() => import('@/pages/TCMBKurlarPage'));
const TUIKIstatistikPage = React.lazy(() => import('@/pages/TUIKIstatistikPage'));
const BESSimulasyonPage = React.lazy(() => import('@/pages/BESSimulasyonPage'));
const MonteCarloPage = React.lazy(() => import('@/pages/MonteCarloPage'));
const BordroSimulasyonPage = React.lazy(() => import('@/pages/BordroSimulasyonPage'));
const AfterInstall = React.lazy(() => import('@/pages/AfterInstall'));

// Admin pages
const AdminLayout = React.lazy(() =>
  import('@/components/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const AdminLogin = React.lazy(() => import('@/pages/admin/Login'));
const AdminDashboard = React.lazy(() => import('@/pages/admin/Dashboard'));
const AdminCategories = React.lazy(() => import('@/pages/admin/Categories'));
const AdminCalculations = React.lazy(() => import('@/pages/admin/Calculations'));
const AdminBlogManagement = React.lazy(() => import('@/pages/admin/BlogManagement'));
const AdminCommentManagement = React.lazy(() => import('@/pages/admin/CommentManagement'));
const AdminFeedbackManagement = React.lazy(() => import('@/pages/admin/FeedbackManagement'));
const AdminSettings = React.lazy(() => import('@/pages/admin/Settings'));
const AdminAdvancedSettings = React.lazy(() => import('@/pages/admin/AdvancedSettings'));
const AdminMedia = React.lazy(() => import('@/pages/admin/MediaGallery'));
const AdminTraffic = React.lazy(() => import('@/pages/admin/TrafficDashboard'));
const AdminUserManagement = React.lazy(() => import('@/pages/admin/UserManagement'));
const AdminContentSchedule = React.lazy(() => import('@/pages/admin/ContentSchedule'));
const AdminStoriesManagement = React.lazy(() => import('@/pages/admin/StoriesManagement'));
const AdminActivityLog = React.lazy(() => import('@/pages/admin/ActivityLog'));
const AdminNewsletterManagement = React.lazy(() => import('@/pages/admin/NewsletterManagement'));
const AdminSystemHealth = React.lazy(() => import('@/pages/admin/SystemHealth'));
const AdminPushNotifications = React.lazy(() => import('@/pages/admin/PushNotificationManagement'));
const AdminBankOffers = React.lazy(() => import('@/pages/admin/BankOffers'));
const AdminLegalUpdates = React.lazy(() => import('@/pages/admin/LegalUpdates'));
const AdminApiKeys = React.lazy(() => import('@/pages/admin/ApiKeys'));
const AdminDeletedItems = React.lazy(() => import('@/pages/admin/DeletedItemsManagement'));

// Simple loading component
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
}

// Analytics visit dedup storage: a single key instead of one localStorage key
// per route per day (which grew unbounded over time). Entries older than 7 days
// are pruned and the map is capped so it can never bloat the quota.
const TRACKED_VISITS_KEY = 'fc_tracked_visits';
const TRACKED_VISITS_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_TRACKED_VISITS = 500;

interface TrackedVisit {
  key: string;
  ts: number;
}

function loadTrackedVisits(): TrackedVisit[] {
  try {
    const raw = localStorage.getItem(TRACKED_VISITS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function markVisitTracked(key: string): boolean {
  try {
    const now = Date.now();
    // Prune expired entries FIRST so a stale entry for the same key can't block
    // re-tracking after the TTL has passed.
    const visits = loadTrackedVisits().filter((v) => now - v.ts < TRACKED_VISITS_TTL);
    if (visits.some((v) => v.key === key)) return false;

    const next: TrackedVisit[] = [{ key, ts: now }, ...visits].slice(0, MAX_TRACKED_VISITS);
    localStorage.setItem(TRACKED_VISITS_KEY, JSON.stringify(next));
    return true;
  } catch {
    // Best-effort: quota errors or storage unavailability must not break analytics
    return true;
  }
}

function AnalyticsTracker() {
  const [location] = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  useEffect(() => {
    if (import.meta.env.DEV) return;

    if (!location.startsWith('/admin')) {
      const dateStr = new Date().toISOString().split('T')[0];
      const isUnique = markVisitTracked(`${location}|${dateStr}`);

      const payload = JSON.stringify({ path: location, isUnique });
      const blob = new Blob([payload], { type: 'application/json' });

      // Use sendBeacon when available — non-blocking, survives page unload.
      // Fall back to fetch with keepalive for older browsers.
      if (navigator.sendBeacon) {
        try {
          const ok = navigator.sendBeacon('/api/analytics/track', blob);
          if (ok) return;
        } catch (err) {
          if (import.meta.env.DEV) console.warn('Analytics sendBeacon failed:', err);
        }
      }

      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch((err) => {
        if (import.meta.env.DEV) console.warn('Analytics track failed:', err);
      });
    }
  }, [location]);

  return null;
}

function AdminRouter() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<PageLoader />}>
        <AdminLayout>
          <Suspense fallback={<PageLoader />}>
            <Switch>
              <Route path="/admin/dashboard" component={AdminDashboard} />
              <Route path="/admin/kategoriler" component={AdminCategories} />
              <Route path="/admin/hesaplamalar" component={AdminCalculations} />
              <Route path="/admin/blog" component={AdminBlogManagement} />
              <Route path="/admin/yorumlar" component={AdminCommentManagement} />
              <Route path="/admin/mesajlar" component={AdminFeedbackManagement} />
              <Route path="/admin/ayarlar" component={AdminSettings} />
              <Route path="/admin/tema" component={AdminAdvancedSettings} />
              <Route path="/admin/medya" component={AdminMedia} />
              <Route path="/admin/trafik" component={AdminTraffic} />
              <Route path="/admin/kullanicilar" component={AdminUserManagement} />
              <Route path="/admin/icerik-planlama" component={AdminContentSchedule} />
              <Route path="/admin/hikayeler" component={AdminStoriesManagement} />
              <Route path="/admin/aktivite-logu" component={AdminActivityLog} />
              <Route path="/admin/bulten" component={AdminNewsletterManagement} />
              <Route path="/admin/sistem-durumu" component={AdminSystemHealth} />
              <Route path="/admin/bildirim-gonder" component={AdminPushNotifications} />
              <Route path="/admin/banka-teklifleri" component={AdminBankOffers} />
              <Route path="/admin/yasal-guncellemeler" component={AdminLegalUpdates} />
              <Route path="/admin/api-anahtarlari" component={AdminApiKeys} />
              <Route path="/admin/cop-kutusu" component={AdminDeletedItems} />
              <Route component={AdminDashboard} />
            </Switch>
          </Suspense>
        </AdminLayout>
      </Suspense>
    </ProtectedRoute>
  );
}

function PublicRouter() {
  const [location] = useLocation();

  return (
    <Layout>
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <AnimatePresence mode="wait">
            <PageTransition key={location}>
              <Switch location={location}>
                <Route path="/" component={Home} />
                <Route path="/kategori/:slug" component={CategoryPage} />
                <Route path="/hesaplama/:slug" component={CalculationDetail} />
                <Route path="/blog" component={Blog} />
                <Route path="/blog/:slug" component={BlogDetail} />
                <Route path="/hesaplamalar" component={Calculations} />
                <Route path="/karsilastir" component={Compare} />
                <Route path="/editor-picks" component={EditorPicks} />
                <Route path="/iletisim" component={Contact} />
                <Route path="/hakkimizda" component={AboutUs} />
                <Route path="/kvkk" component={KVKK} />
                <Route path="/gizlilik" component={PrivacyPolicy} />
                <Route path="/kullanim" component={TermsOfUse} />
                <Route path="/cerez" component={CookiePolicy} />
                <Route path="/birim-donusum" component={UnitConverter} />
                <Route path="/bildirim-ayarlari" component={NotificationSettingsPage} />
                <Route path="/vergi-takvimi" component={TaxCalendarPage} />
                <Route path="/mali-parametreler" component={MaliParametrelerPage} />
                <Route path="/yif-endeks" component={YIFEndeksPage} />
                <Route path="/tufe-endeks" component={TUFEEndeksPage} />
                <Route path="/tcmb-kurlar" component={TCMBKurlarPage} />
                <Route path="/tuik-istatistik" component={TUIKIstatistikPage} />
                <Route path="/bes-simulasyon" component={BESSimulasyonPage} />
                <Route path="/monte-carlo" component={MonteCarloPage} />
                <Route path="/bordro-simulasyon" component={BordroSimulasyonPage} />
                <Route path="/kurulum-basarili" component={AfterInstall} />
                <Route component={NotFound} />
              </Switch>
            </PageTransition>
          </AnimatePresence>
        </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}

function Router() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <AnalyticsTracker />
        <Switch>
          <Route path="/embed/:slug" component={EmbedWidget} />
          <Route path="/admin/giris" component={AdminLogin} />
          <Route path="/admin/:rest*" component={AdminRouter} />
          <Route component={PublicRouter} />
        </Switch>
      </Suspense>
    </ErrorBoundary>
  );
}

function App() {
  const routerElement = useMemo(() => <Router />, []);
  const pwaBannerElement = useMemo(() => <PwaInstallBanner />, []);

  return (
    <React.Fragment>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <AuthProvider>
              <ThemeProvider>
                <SocialProvider>
                  <ContactProvider>
                    <SEOProvider>
                      <SettingsProvider>
                        <ComparisonBasketProvider>
                          <OpeningAnimation>{routerElement}</OpeningAnimation>
                          {pwaBannerElement}
                        </ComparisonBasketProvider>
                      </SettingsProvider>
                    </SEOProvider>
                  </ContactProvider>
                </SocialProvider>
              </ThemeProvider>
            </AuthProvider>
          </TooltipProvider>
        </QueryClientProvider>
      </HelmetProvider>
    </React.Fragment>
  );
}

export default React.memo(App);
