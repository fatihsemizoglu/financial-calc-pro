/**
 * Centralized category colors utility
 * Reduces code duplication across components
 */

// Category color mappings
export const CATEGORY_COLORS: Record<string, string> = {
  Kredi: 'from-blue-500 to-cyan-500',
  Faiz: 'from-green-500 to-emerald-500',
  Yatırım: 'from-amber-500 to-orange-500',
  Borsa: 'from-violet-500 to-purple-500',
  Sigorta: 'from-rose-500 to-pink-500',
  Vergi: 'from-red-500 to-orange-500',
  Maaş: 'from-indigo-500 to-blue-500',
  KDV: 'from-purple-500 to-pink-500',
  default: 'from-violet-500 to-purple-500',
} as const;

// Ensure default is always available
const ensureDefaultColor = (): string => {
  return CATEGORY_COLORS.default || 'from-violet-500 to-purple-500';
};

// Get color class for a category
export function getCategoryColor(category: string | undefined): string {
  // Handle undefined, null, or empty category
  if (!category) {
    return ensureDefaultColor();
  }

  // Get color for the category, with fallback to default
  const colorClass = CATEGORY_COLORS[category];

  // Return the specific color if found, otherwise return default
  if (colorClass) {
    return colorClass;
  }

  // Extra safety: ensure default exists
  return ensureDefaultColor();
}

// Get color class with gradient prefix
export function getCategoryGradient(category: string | undefined): string {
  const colorClass = getCategoryColor(category);
  return `bg-gradient-to-r ${colorClass}`;
}

// Dashboard specific gradient cards configuration
export const DASHBOARD_GRADIENT_CARDS = [
  {
    name: 'Toplam Hesaplama',
    icon: 'Calculator',
    color: 'from-violet-500 via-purple-500 to-indigo-600',
    bgColor: 'bg-violet-500',
    lightColor: 'text-violet-100',
    accentColor: 'bg-violet-200',
  },
  {
    name: 'Blog Yazıları',
    icon: 'FileText',
    color: 'from-blue-500 via-cyan-500 to-sky-600',
    bgColor: 'bg-blue-500',
    lightColor: 'text-blue-100',
    accentColor: 'bg-blue-200',
  },
  {
    name: 'Mesajlar',
    icon: 'Mail',
    color: 'from-emerald-500 via-teal-500 to-green-600',
    bgColor: 'bg-emerald-500',
    lightColor: 'text-emerald-100',
    accentColor: 'bg-emerald-200',
  },
  {
    name: 'Yorumlar',
    icon: 'MessageSquare',
    color: 'from-orange-500 via-red-500 to-pink-600',
    bgColor: 'bg-orange-500',
    lightColor: 'text-orange-100',
    accentColor: 'bg-orange-200',
  },
] as const;

// Quick actions configuration for admin dashboard
export const ADMIN_QUICK_ACTIONS = [
  {
    href: '/admin/mesajlar',
    label: 'Mesajları Yönet',
    desc: 'Gelen kutusu ve geri bildirimler',
    icon: 'Mail',
    color: 'blue',
    badgeField: 'unreadMessages',
  },
  {
    href: '/admin/yorumlar',
    label: 'Yorumları Yönet',
    desc: 'Blog yorumları ve onaylar',
    icon: 'MessageSquare',
    color: 'green',
    badgeField: 'pendingComments',
  },
  {
    href: '/admin/kullanicilar',
    label: 'Kullanıcı Yönetimi',
    desc: 'Sistem kullanıcılarını yönet',
    icon: 'Users',
    color: 'purple',
    badgeField: null,
  },
  {
    href: '/admin/hesaplamalar',
    label: 'Hesaplama Ekle',
    desc: 'Yeni finansal hesaplama aracı',
    icon: 'Calculator',
    color: 'indigo',
    badgeField: null,
  },
  {
    href: '/admin/blog',
    label: 'Blog Yazısı Ekle',
    desc: 'Yeni içerik yayınla',
    icon: 'FileText',
    color: 'pink',
    badgeField: null,
  },
] as const;

export type DashboardGradientCard = (typeof DASHBOARD_GRADIENT_CARDS)[number];
export type AdminQuickAction = (typeof ADMIN_QUICK_ACTIONS)[number];

// Badge variant mapping based on badge type
export const BADGE_CONFIG = {
  new: {
    variant: 'secondary' as const,
    className: 'bg-emerald-100 text-emerald-700',
    icon: '✨',
    label: 'Yeni',
  },
  popular: {
    variant: 'secondary' as const,
    className: 'bg-orange-100 text-orange-700',
    icon: '🔥',
    label: 'Popüler',
  },
  editor_pick: {
    variant: 'secondary' as const,
    className: 'bg-violet-100 text-violet-700',
    icon: '⭐',
    label: 'Editörün Seçimi',
  },
} as const;

export type BadgeType = keyof typeof BADGE_CONFIG;
