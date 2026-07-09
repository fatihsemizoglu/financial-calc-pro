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

  if (!isMobile || location.startsWith('/admin')) return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      aria-label="Mobil navigasyon"
    >
      <div className="bg-white/95 backdrop-blur-xl border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] safe-bottom">
        <div className="flex items-center justify-around px-1 py-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = href === '/' ? location === '/' : location.startsWith(href);

            return (
              <Link key={href} href={href} className="flex-1">
                <div
                  className={cn(
                    'relative flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-xl transition-all duration-150 active:scale-95',
                    'min-h-[52px] cursor-pointer select-none',
                    isActive ? 'text-blue-600' : 'text-slate-400 active:text-slate-600',
                  )}
                >
                  {isActive && (
                    <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-8 h-1 bg-blue-500 rounded-full" />
                  )}
                  <div
                    className={cn(
                      'relative flex items-center justify-center w-10 h-8 rounded-xl transition-colors duration-200',
                      isActive && 'bg-blue-50',
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={cn(
                      'text-[10px] font-semibold leading-none tracking-tight',
                      isActive ? 'text-blue-600' : 'text-slate-400',
                    )}
                  >
                    {label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
