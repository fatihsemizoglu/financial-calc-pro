import { Link, useLocation } from 'wouter';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Calculator,
  LayoutDashboard,
  FolderTree,
  FileText,
  LogOut,
  MessageSquare,
  Mail,
  BarChart3,
  Users,
  Palette,
  ChevronRight,
  Home,
  Shield,
  CalendarDays,
  Sparkles,
  KeyRound,
  Activity,
  Newspaper,
  HeartPulse,
  Bell,
  Trash2,
  Landmark,
  Scale,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/contexts/AuthContext';
import { ChangePasswordDialog } from '@/pages/admin/user-management/ChangePasswordDialog';

interface ModerationCounts {
  pendingComments: number;
  unreadFeedback: number;
}

interface AdminSidebarProps {
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
  onLogout?: () => void;
}

interface MenuItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  /** Minimum role level required to see this item (defaults to admin-only for sensitive pages) */
  minRole?: 'viewer' | 'moderator' | 'editor';
  colorScheme: {
    gradientFrom: string;
    gradientTo: string;
    iconBg: string;
    iconColor: string;
    textColor: string;
    borderColor: string;
    activeBg: string;
  };
}

/** Numeric role hierarchy — higher = more privileges */
const ROLE_LEVELS: Record<string, number> = {
  viewer: 0,
  moderator: 1,
  editor: 2,
  admin: 3,
};

export function AdminSidebar({ sidebarOpen, onCloseSidebar, onLogout }: AdminSidebarProps) {
  const [location] = useLocation();
  const [selfPasswordOpen, setSelfPasswordOpen] = useState(false);
  const { user } = useAuth();

  // Current admin role — unknown roles fall back to 'admin' for backward compatibility
  const currentRole = user?.role && user.role in ROLE_LEVELS ? user.role : 'admin';
  const currentLevel = ROLE_LEVELS[currentRole] ?? ROLE_LEVELS.admin;

  // Pending moderation counts for sidebar badges (comments + feedback)
  const { data: moderation } = useQuery<ModerationCounts>({
    queryKey: ['/api/admin/moderation-counts'],
    queryFn: () => apiRequest('GET', '/api/admin/moderation-counts'),
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  const badgeByHref: Partial<Record<string, number>> = {
    '/admin/yorumlar': moderation?.pendingComments ?? 0,
    '/admin/mesajlar': moderation?.unreadFeedback ?? 0,
  };

  const menuItems: MenuItem[] = [
    {
      title: 'Dashboard',
      href: '/admin/dashboard',
      icon: LayoutDashboard,
      description: 'Genel bakış',
      colorScheme: {
        gradientFrom: 'from-blue-600',
        gradientTo: 'to-indigo-600',
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        textColor: 'text-blue-600',
        borderColor: 'border-blue-200',
        activeBg: 'bg-blue-50',
      },
    },
    {
      title: 'Kategoriler',
      href: '/admin/kategoriler',
      icon: FolderTree,
      description: 'Hesaplama kategorileri',
      colorScheme: {
        gradientFrom: 'from-emerald-600',
        gradientTo: 'to-teal-600',
        iconBg: 'bg-emerald-100',
        iconColor: 'text-emerald-600',
        textColor: 'text-emerald-600',
        borderColor: 'border-emerald-200',
        activeBg: 'bg-emerald-50',
      },
    },
    {
      title: 'Hesaplamalar',
      href: '/admin/hesaplamalar',
      icon: Calculator,
      description: 'Finansal hesaplamalar',
      colorScheme: {
        gradientFrom: 'from-violet-600',
        gradientTo: 'to-purple-600',
        iconBg: 'bg-violet-100',
        iconColor: 'text-violet-600',
        textColor: 'text-violet-600',
        borderColor: 'border-violet-200',
        activeBg: 'bg-violet-50',
      },
    },
    {
      title: 'Blog',
      href: '/admin/blog',
      icon: FileText,
      description: 'Blog yazıları',
      colorScheme: {
        gradientFrom: 'from-indigo-600',
        gradientTo: 'to-blue-600',
        iconBg: 'bg-indigo-100',
        iconColor: 'text-indigo-600',
        textColor: 'text-indigo-600',
        borderColor: 'border-indigo-200',
        activeBg: 'bg-indigo-50',
      },
    },
    {
      title: 'Yorumlar',
      href: '/admin/yorumlar',
      icon: MessageSquare,
      description: 'Kullanıcı yorumları',
      minRole: 'moderator',
      colorScheme: {
        gradientFrom: 'from-amber-600',
        gradientTo: 'to-orange-600',
        iconBg: 'bg-amber-100',
        iconColor: 'text-amber-600',
        textColor: 'text-amber-600',
        borderColor: 'border-amber-200',
        activeBg: 'bg-amber-50',
      },
    },
    {
      title: 'Mesajlar',
      href: '/admin/mesajlar',
      icon: Mail,
      description: 'İletişim mesajları',
      minRole: 'moderator',
      colorScheme: {
        gradientFrom: 'from-rose-600',
        gradientTo: 'to-pink-600',
        iconBg: 'bg-rose-100',
        iconColor: 'text-rose-600',
        textColor: 'text-rose-600',
        borderColor: 'border-rose-200',
        activeBg: 'bg-rose-50',
      },
    },
    {
      title: 'İstatistikler',
      href: '/admin/trafik',
      icon: BarChart3,
      description: 'Site istatistikleri',
      colorScheme: {
        gradientFrom: 'from-emerald-600',
        gradientTo: 'to-green-600',
        iconBg: 'bg-emerald-100',
        iconColor: 'text-emerald-600',
        textColor: 'text-emerald-600',
        borderColor: 'border-emerald-200',
        activeBg: 'bg-emerald-50',
      },
    },
    {
      title: 'Kullanıcılar',
      href: '/admin/kullanicilar',
      icon: Users,
      description: 'Kullanıcı yönetimi',
      colorScheme: {
        gradientFrom: 'from-blue-600',
        gradientTo: 'to-cyan-600',
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        textColor: 'text-blue-600',
        borderColor: 'border-blue-200',
        activeBg: 'bg-blue-50',
      },
    },
    {
      title: 'İçerik Planlama',
      href: '/admin/icerik-planlama',
      icon: CalendarDays,
      description: 'Planlanmış yayın takvimi',
      minRole: 'editor',
      colorScheme: {
        gradientFrom: 'from-indigo-600',
        gradientTo: 'to-purple-600',
        iconBg: 'bg-indigo-100',
        iconColor: 'text-indigo-600',
        textColor: 'text-indigo-600',
        borderColor: 'border-indigo-200',
        activeBg: 'bg-indigo-50',
      },
    },

    {
      title: 'Hikayeler',
      href: '/admin/hikayeler',
      icon: Sparkles,
      description: 'Anasayfa hikayeleri',
      minRole: 'editor',
      colorScheme: {
        gradientFrom: 'from-rose-600',
        gradientTo: 'to-pink-600',
        iconBg: 'bg-rose-100',
        iconColor: 'text-rose-600',
        textColor: 'text-rose-600',
        borderColor: 'border-rose-200',
        activeBg: 'bg-rose-50',
      },
    },

    {
      title: 'Aktivite Logu',
      href: '/admin/aktivite-logu',
      icon: Activity,
      description: 'Kullanıcı hareketleri',
      colorScheme: {
        gradientFrom: 'from-orange-600',
        gradientTo: 'to-amber-600',
        iconBg: 'bg-orange-100',
        iconColor: 'text-orange-600',
        textColor: 'text-orange-600',
        borderColor: 'border-orange-200',
        activeBg: 'bg-orange-50',
      },
    },

    {
      title: 'Sistem Durumu',
      href: '/admin/sistem-durumu',
      icon: HeartPulse,
      description: 'Sunucu sağlığı ve performans',
      colorScheme: {
        gradientFrom: 'from-cyan-600',
        gradientTo: 'to-teal-600',
        iconBg: 'bg-cyan-100',
        iconColor: 'text-cyan-600',
        textColor: 'text-cyan-600',
        borderColor: 'border-cyan-200',
        activeBg: 'bg-cyan-50',
      },
    },
    {
      title: 'Bildirim Gönder',
      href: '/admin/bildirim-gonder',
      icon: Bell,
      description: 'Push bildirimi oluştur',
      colorScheme: {
        gradientFrom: 'from-blue-600',
        gradientTo: 'to-indigo-600',
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        textColor: 'text-blue-600',
        borderColor: 'border-blue-200',
        activeBg: 'bg-blue-50',
      },
    },
    {
      title: 'Banka Teklifleri',
      href: '/admin/banka-teklifleri',
      icon: Landmark,
      description: 'Güncel oranlar ve başvuru linkleri',
      minRole: 'editor',
      colorScheme: {
        gradientFrom: 'from-sky-600',
        gradientTo: 'to-cyan-600',
        iconBg: 'bg-sky-100',
        iconColor: 'text-sky-600',
        textColor: 'text-sky-600',
        borderColor: 'border-sky-200',
        activeBg: 'bg-sky-50',
      },
    },
    {
      title: 'Yasal Güncellemeler',
      href: '/admin/yasal-guncellemeler',
      icon: Scale,
      description: 'Yasal parametre duyuruları',
      minRole: 'editor',
      colorScheme: {
        gradientFrom: 'from-blue-600',
        gradientTo: 'to-indigo-600',
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        textColor: 'text-blue-600',
        borderColor: 'border-blue-200',
        activeBg: 'bg-blue-50',
      },
    },
    {
      title: 'API Anahtarları',
      href: '/admin/api-anahtarlari',
      icon: KeyRound,
      description: 'Kamuya açık API erişimi',
      colorScheme: {
        gradientFrom: 'from-amber-600',
        gradientTo: 'to-yellow-600',
        iconBg: 'bg-amber-100',
        iconColor: 'text-amber-600',
        textColor: 'text-amber-600',
        borderColor: 'border-amber-200',
        activeBg: 'bg-amber-50',
      },
    },
    {
      title: 'Çöp Kutusu',
      href: '/admin/cop-kutusu',
      icon: Trash2,
      description: 'Silinen öğeleri yönet',
      colorScheme: {
        gradientFrom: 'from-red-600',
        gradientTo: 'to-rose-600',
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        textColor: 'text-red-600',
        borderColor: 'border-red-200',
        activeBg: 'bg-red-50',
      },
    },
    {
      title: 'Bülten',
      href: '/admin/bulten',
      icon: Newspaper,
      description: 'E-posta aboneleri ve kampanyalar',
      minRole: 'editor',
      colorScheme: {
        gradientFrom: 'from-rose-600',
        gradientTo: 'to-pink-600',
        iconBg: 'bg-rose-100',
        iconColor: 'text-rose-600',
        textColor: 'text-rose-600',
        borderColor: 'border-rose-200',
        activeBg: 'bg-rose-50',
      },
    },
    {
      title: 'Ayarlar',
      href: '/admin/tema',
      icon: Palette,
      description: 'Tema, SEO ve site ayarları',
      colorScheme: {
        gradientFrom: 'from-violet-600',
        gradientTo: 'to-indigo-600',
        iconBg: 'bg-violet-100',
        iconColor: 'text-violet-600',
        textColor: 'text-violet-600',
        borderColor: 'border-violet-200',
        activeBg: 'bg-violet-50',
      },
    },
  ];

  return (
    <aside
      className={cn(
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        'fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(18rem,86vw)] flex-col bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 shadow-2xl transition-transform duration-300 ease-in-out lg:static lg:h-screen lg:w-72 lg:translate-x-0 lg:border-r lg:border-slate-700 lg:shadow-none',
      )}
      role="navigation"
      aria-label="Ana yönetim menüsü"
    >
      {/* Logo Header */}
      <div className="relative border-b border-slate-700/50 bg-gradient-to-r from-slate-800/50 to-transparent px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20">
            <Calculator className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="block text-base font-bold text-white sm:text-lg">
              FinancialCalcPro
            </span>
            <span className="text-xs text-blue-400 font-medium flex items-center gap-1">
              <Shield className="h-3 w-3" />
              Yönetim Paneli
            </span>
          </div>
        </div>
        {/* Decorative gradient line */}
        <div className="absolute bottom-0 left-6 right-6 h-0.5 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
      </div>

      {/* Navigation */}
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 py-3 sm:px-3 sm:py-4">
        <div className="mb-4 px-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Menü
          </span>
        </div>
        {menuItems
          .filter(
            (item) =>
              currentLevel !== undefined &&
              (ROLE_LEVELS[item.minRole ?? 'admin'] ?? 3) <= currentLevel,
          )
          .map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            const scheme = item.colorScheme;

            return (
              <Link key={item.href} href={item.href} onClick={onCloseSidebar}>
                <div
                  className={cn(
                    'group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 cursor-pointer sm:px-4 sm:py-3',
                    isActive
                      ? `bg-gradient-to-r ${scheme.gradientFrom} ${scheme.gradientTo} text-white shadow-lg`
                      : 'hover:bg-slate-700/50 text-slate-300 hover:text-white hover:translate-x-1',
                  )}
                  role="link"
                  aria-current={isActive ? 'page' : undefined}
                >
                  <div
                    className={cn(
                      'p-2 rounded-lg transition-colors',
                      isActive
                        ? 'bg-white/20 text-white'
                        : `${scheme.iconBg} ${scheme.iconColor} group-hover:bg-white/10`,
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <span
                      className={cn(
                        'font-medium block transition-all',
                        isActive ? 'text-white' : '',
                      )}
                    >
                      {item.title}
                    </span>
                    <span
                      className={cn(
                        'text-xs transition-colors',
                        isActive ? 'text-white/70' : 'text-slate-500 group-hover:text-slate-400',
                      )}
                    >
                      {item.description}
                    </span>
                  </div>
                  {(() => {
                    const count = badgeByHref[item.href] ?? 0;
                    return (
                      <>
                        <ChevronRight
                          className={cn(
                            'h-4 w-4 transition-all duration-200',
                            isActive
                              ? 'text-white opacity-100'
                              : 'opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0',
                          )}
                        />
                        {count > 0 && (
                          <span
                            className={cn(
                              'ml-1 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
                              isActive
                                ? 'bg-white text-slate-900'
                                : 'bg-red-500 text-white shadow-sm',
                            )}
                            aria-label={`${count} bekleyen`}
                          >
                            {count > 99 ? '99+' : count}
                          </span>
                        )}
                      </>
                    );
                  })()}
                </div>
              </Link>
            );
          })}
      </nav>

      {/* Footer - Fixed at bottom */}
      <div className="shrink-0 space-y-2 border-t border-slate-700/50 bg-gradient-to-t from-slate-900 via-slate-900 to-slate-800/98 px-2 py-3 backdrop-blur-sm sm:px-3 sm:py-4">
        <Link href="/">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all cursor-pointer group">
            <div className="p-2 rounded-lg bg-slate-700/50 group-hover:bg-slate-700 transition-colors">
              <Home className="h-4 w-4" />
            </div>
            <span className="font-medium">Siteye Git</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSelfPasswordOpen(true)}
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all cursor-pointer group w-full"
          aria-label="Şifremi değiştir"
        >
          <div className="p-2 rounded-lg bg-slate-700/50 group-hover:bg-slate-700 transition-colors">
            <KeyRound className="h-4 w-4" />
          </div>
          <span className="font-medium">Şifremi Değiştir</span>
        </button>
        {onLogout && (
          <button
            type="button"
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all cursor-pointer group w-full"
            onClick={onLogout}
            aria-label="Çıkış yap"
          >
            <div className="p-2 rounded-lg bg-red-500/10 group-hover:bg-red-500/20 transition-colors">
              <LogOut className="h-4 w-4" />
            </div>
            <span className="font-medium">Çıkış Yap</span>
          </button>
        )}
      </div>

      <ChangePasswordDialog
        open={selfPasswordOpen}
        onOpenChange={setSelfPasswordOpen}
        mode="self"
      />
    </aside>
  );
}
