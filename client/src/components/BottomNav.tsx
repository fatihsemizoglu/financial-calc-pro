/**
 * Mobile Bottom Navigation Bar
 * Shows on mobile only (< 768px), hidden on admin pages.
 * Provides quick access to main sections: Home, Calculations, Blog, Contact.
 */
import { Link, useLocation } from 'wouter';
import { Home, Calculator, FileText, Mail, ArrowLeftRight } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Ana Sayfa', icon: Home },
  { href: '/hesaplamalar', label: 'Hesaplamalar', icon: Calculator },
  { href: '/birim-donusum', label: 'Dönüştür', icon: ArrowLeftRight },
  { href: '/blog', label: 'Blog', icon: FileText },
  { href: '/iletisim', label: 'İletişim', icon: Mail },
] as const;

export function BottomNav() {
  const isMobile = useIsMobile();
  const [location] = useLocation();

  // Don't render on desktop or admin pages
  if (!isMobile || location.startsWith('/admin')) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden" aria-label="Mobil navigasyon">
      <div
        className="bg-white/70 backdrop-blur-2xl border-t border-white/20 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] mx-2 mb-2 rounded-2xl"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 0.5rem)' }}
      >
        <div className="flex items-center justify-around px-1 py-2 gap-1 sm:gap-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = href === '/' ? location === '/' : location.startsWith(href);

            return (
              <Link key={href} href={href}>
                <button
                  className={cn(
                    'flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 min-w-[56px] min-h-[44px]',
                    isActive ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600',
                  )}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={`${label} sayfasına git`}
                >
                  <div
                    className={cn(
                      'p-2 rounded-lg transition-all duration-200',
                      isActive && 'bg-blue-100',
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={cn(
                      'text-[11px] font-medium leading-tight',
                      isActive ? 'text-blue-600' : 'text-slate-500',
                    )}
                  >
                    {label}
                  </span>
                </button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
