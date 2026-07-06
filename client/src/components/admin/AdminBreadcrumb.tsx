import { useLocation } from 'wouter';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

/**
 * Admin page breadcrumb navigation
 * Shows current location in the admin panel hierarchy
 */
export function AdminBreadcrumb() {
  const [location] = useLocation();

  // Map URL paths to breadcrumb labels
  const breadcrumbMap: Record<string, BreadcrumbItem[]> = {
    '/admin/dashboard': [{ label: 'Yönetim Paneli' }],
    '/admin/kategoriler': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Kategoriler' },
    ],
    '/admin/hesaplamalar': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Hesaplamalar' },
    ],
    '/admin/blog': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Blog Yazıları' },
    ],
    '/admin/yorumlar': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Yorumlar' },
    ],
    '/admin/mesajlar': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Mesajlar' },
    ],
    '/admin/medya': [{ label: 'Yönetim Paneli', href: '/admin/dashboard' }, { label: 'Medya' }],
    '/admin/trafik': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'İstatistikler' },
    ],
    '/admin/kullanicilar': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Kullanıcılar' },
    ],
    '/admin/aktivite-logu': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Aktivite Logu' },
    ],
    '/admin/kurlar': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Kur Yönetimi' },
    ],
    '/admin/sistem-durumu': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Sistem Durumu' },
    ],
    '/admin/bildirim-gonder': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Bildirim Gönder' },
    ],
    '/admin/cop-kutusu': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Çöp Kutusu' },
    ],
    '/admin/bulten': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'Bülten Yönetimi' },
    ],
    '/admin/icerik-planlama': [
      { label: 'Yönetim Paneli', href: '/admin/dashboard' },
      { label: 'İçerik Planlama' },
    ],
    '/admin/ayarlar': [{ label: 'Yönetim Paneli', href: '/admin/dashboard' }, { label: 'Ayarlar' }],
    '/admin/tema': [{ label: 'Yönetim Paneli', href: '/admin/dashboard' }, { label: 'Tema & SEO' }],
  };

  const breadcrumbs = breadcrumbMap[location] || [
    { label: 'Yönetim Paneli', href: '/admin/dashboard' },
  ];

  return (
    <nav aria-label="Sayfa konumu" className="flex items-center gap-2 mb-6 px-1">
      <a
        href="/admin/dashboard"
        className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors"
        title="Ana sayfaya git"
        aria-label="Yönetim paneli ana sayfası"
      >
        <Home className="h-4 w-4" />
      </a>

      {breadcrumbs.length > 1 && (
        <div className="flex items-center gap-2 flex-wrap">
          {breadcrumbs.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {item.href ? (
                <a
                  href={item.href}
                  className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
                  aria-current={index === breadcrumbs.length - 1 ? 'page' : undefined}
                >
                  {item.label}
                </a>
              ) : (
                <span
                  className="text-sm font-medium text-slate-900 dark:text-slate-100"
                  aria-current="page"
                >
                  {item.label}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </nav>
  );
}
