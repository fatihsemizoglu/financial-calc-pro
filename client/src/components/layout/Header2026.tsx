import { useState, useRef, useEffect, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import DOMPurify from 'dompurify';
import type { SiteSettings, Category } from '@shared/schema';
import {
  Calculator,
  Menu,
  X,
  FileText,
  Mail,
  ChevronDown,
  Tag,
  Wallet,
  Percent,
  TrendingUp,
  Shield,
  Building2,
  Landmark,
  Heart,
  Moon,
  Clock,
  Search,
  ArrowRight,
  Clock3,
  BookOpen,
  Home,
  CalendarDays,
  Mic,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useServiceWorker } from '@/hooks/useServiceWorker';
import { useEnhancedSearch } from '@/hooks/useEnhancedSearch';
import { useVoiceSearch } from '@/hooks/useVoiceSearch';
import { highlightMatches } from '@/lib/search/turkishNormalize';

interface HeaderProps {
  settings?: SiteSettings;
  categories?: Category[];
}

/** Renders text with matched query terms highlighted (safe HTML). */
function HighlightedText({ text, query }: { text: string; query: string }) {
  const html = DOMPurify.sanitize(highlightMatches(text, query), {
    ALLOWED_TAGS: ['mark'],
    ALLOWED_ATTR: ['class'],
    ALLOW_DATA_ATTR: false,
  });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

interface NavItem {
  href: string;
  label: string;
  icon?: LucideIcon;
  isDropdown?: boolean;
  isMegaMenu?: boolean;
  categorySlug?: string;
  menuAlign?: 'left' | 'center' | 'right';
  categories?: Category[];
  children?: Array<{
    href: string;
    label: string;
    icon?: LucideIcon;
  }>;
}

interface Calculation {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
}

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  featuredImage?: string;
  category?: string;
  createdAt?: string;
  views?: number;
}

function getCategoryIcon(slug: string): LucideIcon {
  const iconMap: Record<string, LucideIcon> = {
    yatirim: TrendingUp,
    yatırım: TrendingUp,
    borsa: TrendingUp,
    krediler: Wallet,
    kredi: Wallet,
    faiz: Percent,
    sigorta: Shield,
    vergi: Building2,
    muhasebe: Building2,
    emeklilik: Landmark,
    finans: Landmark,
    matematik: Calculator,
    'matematik-hesaplamalari': Calculator,
    saglik: Heart,
    sağlık: Heart,
    dini: Moon,
    'dini-kategori': Moon,
    zaman: Clock,
    tarih: Clock,
  };
  return iconMap[slug.toLowerCase()] || Tag;
}

function getCategoryColor(slug: string): string {
  const colorMap: Record<string, string> = {
    finans: 'from-blue-500 to-cyan-500',
    muhasebe: 'from-emerald-500 to-teal-500',
    matematik: 'from-purple-500 to-violet-500',
    saglik: 'from-rose-500 to-pink-500',
    dini: 'from-amber-500 to-orange-500',
    zaman: 'from-indigo-500 to-blue-500',
  };
  return colorMap[slug.toLowerCase()] || 'from-slate-500 to-gray-500';
}

const HIDDEN_CATEGORIES = [
  'diger-kategoriler',
  'diger kategoriler',
  'other-categories',
  'other',
  'genel',
];

function getVisibleCategories(categories: Category[] | undefined): Category[] {
  if (!categories || !Array.isArray(categories)) return [];
  return categories.filter(
    (cat) => cat && cat.slug && !HIDDEN_CATEGORIES.includes(cat.slug.toLowerCase()),
  );
}

// Category Mega Menu - shows calculations for a single category
function CategoryMegaMenu({
  category,
  align = 'center',
  style,
  onMouseEnter,
  onMouseLeave,
}: {
  category: Category;
  align?: 'left' | 'center' | 'right';
  style?: CSSProperties;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  const { data: calculations } = useQuery<Calculation[]>({
    queryKey: [`/api/calculations/category/${category.slug}`],
    enabled: !!category.slug,
  });

  const Icon = getCategoryIcon(category.slug);
  const gradient = getCategoryColor(category.slug);

  // Arrow position classes
  const arrowClasses = {
    left: 'left-8',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-8',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.2 }}
      className="fixed z-[9999] w-[500px]"
      style={style}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Arrow */}
      <div
        className={`absolute -top-2 ${arrowClasses[align]} w-4 h-4 bg-white/80 backdrop-blur-2xl rotate-45 border-l border-t border-white/20`}
      />

      <div className="relative bg-white/80 backdrop-blur-2xl rounded-2xl shadow-2xl shadow-black/5 border border-white/20 overflow-hidden">
        {/* Header with category color */}
        <div className={`bg-gradient-to-r ${gradient} p-4`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">{category.name}</h3>
              <p className="text-white/80 text-sm">Hesaplama araçları</p>
            </div>
          </div>
        </div>

        {/* Calculations Grid */}
        <div className="p-4 max-h-[350px] overflow-y-auto">
          {calculations && calculations.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {calculations.slice(0, 8).map((calc, index) => (
                <motion.div
                  key={calc.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <Link href={`/hesaplama/${calc.slug}`}>
                    <div className="group flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-all duration-200">
                      <div
                        className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform flex-shrink-0`}
                      >
                        <Calculator className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors line-clamp-2">
                        {calc.title}
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              <Calculator className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Bu kategoride henüz hesaplama yok</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {calculations && calculations.length > 0 && (
          <div className="border-t border-slate-100 p-3">
            <Link href={`/kategori/${category.slug}`}>
              <div
                className={`flex items-center justify-center gap-2 py-2 rounded-xl bg-gradient-to-r ${gradient} text-white font-medium text-sm hover:shadow-lg transition-shadow`}
              >
                <span>Tümünü Gör ({calculations.length})</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Modern Blog Mega Menu
function BlogMegaMenu({
  align = 'center',
  style,
  onMouseEnter,
  onMouseLeave,
}: {
  align?: 'left' | 'center' | 'right';
  style?: CSSProperties;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  const { data: blogPosts } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog'],
  });

  // Arrow position classes
  const arrowClasses = {
    left: 'left-8',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-8',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.2 }}
      className="fixed z-[9999] w-[600px]"
      style={style}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {/* Arrow */}
      <div
        className={`absolute -top-2 ${arrowClasses[align]} w-4 h-4 bg-white/80 backdrop-blur-2xl rotate-45 border-l border-t border-white/20`}
      />

      <div className="relative bg-white/80 backdrop-blur-2xl rounded-2xl shadow-2xl shadow-black/5 border border-white/20 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-500 to-purple-500 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">Blog</h3>
              <p className="text-white/80 text-sm">Finansal rehberler ve haberler</p>
            </div>
          </div>
        </div>

        {/* Blog Posts Grid */}
        <div className="p-4">
          {blogPosts && blogPosts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {blogPosts.slice(0, 4).map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link href={`/blog/${post.slug}`}>
                    <div className="group p-3 rounded-xl hover:bg-slate-50 transition-all duration-200">
                      <div className="flex gap-3">
                        <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-violet-100 to-purple-100 flex-shrink-0 overflow-hidden">
                          {post.featuredImage ? (
                            <img
                              src={post.featuredImage}
                              alt={post.title}
                              width={64}
                              height={64}
                              loading="lazy"
                              decoding="async"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <FileText className="w-6 h-6 text-violet-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm text-slate-800 line-clamp-2 group-hover:text-violet-600 transition-colors">
                            {post.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                            {post.createdAt && (
                              <span className="flex items-center gap-1">
                                <Clock3 className="w-3 h-3" />
                                {new Date(post.createdAt).toLocaleDateString('tr-TR', {
                                  day: 'numeric',
                                  month: 'short',
                                })}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Henüz blog yazısı yok</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 p-3">
          <Link href="/blog">
            <div className="flex items-center justify-center gap-2 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-500 text-white font-medium text-sm hover:shadow-lg transition-shadow">
              <span>Tüm Blog Yazılarını Gör</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

// Mobile Accordion Menu
function MobileAccordionMenu({ navItems, onClose }: { navItems: NavItem[]; onClose: () => void }) {
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  const toggleItem = (href: string) => {
    setExpandedItem(expandedItem === href ? null : href);
  };

  return (
    <div className="py-4 space-y-1">
      {navItems.map((item) => (
        <div key={item.href}>
          {item.isDropdown ? (
            <div>
              <button
                onClick={() => toggleItem(item.href)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {item.icon && <item.icon className="w-7 h-7" />}
                  <span>{item.label}</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${expandedItem === item.href ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence>
                {expandedItem === item.href && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="pl-4 py-2 space-y-1">
                      <Link href={item.href}>
                        <button
                          type="button"
                          onClick={onClose}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors w-full text-left"
                        >
                          <ArrowRight className="w-4 h-4" />
                          <span>Tüm {item.label}</span>
                        </button>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link href={item.href}>
              <button
                onClick={onClose}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                {item.icon && <item.icon className="w-7 h-7" />}
                <span>{item.label}</span>
              </button>
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}

export function Header2026({ settings, categories }: HeaderProps) {
  const sw = useServiceWorker();
  const { isUpdateAvailable } = sw;
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState<{
    href: string;
    rect: DOMRect;
  } | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMenu = (href: string, el: HTMLElement) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveAnchor({ href, rect: el.getBoundingClientRect() });
  };
  const scheduleMenuClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setActiveAnchor(null), 150);
  };
  const cancelMenuClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  // Dropdown menüleri scroll/resize sırasında kapat — sticky header üzerinde
  // hover kalırsa mouseleave tetiklenmediği için menü açık kalıp içerik
  // üstünde asılı kalıyordu.
  useEffect(() => {
    if (activeAnchor === null) return;
    const closeOnScroll = () => setActiveAnchor(null);
    window.addEventListener('scroll', closeOnScroll, { passive: true });
    window.addEventListener('resize', closeOnScroll);
    return () => {
      window.removeEventListener('scroll', closeOnScroll);
      window.removeEventListener('resize', closeOnScroll);
    };
  }, [activeAnchor]);
  const visibleCategories = getVisibleCategories(categories);
  const inputRef = useRef<HTMLInputElement>(null);

  const search = useEnhancedSearch({ maxResults: 6, debounceMs: 100 });

  const {
    isListening,
    startListening,
    stopListening,
    interimTranscript,
    isSupported: isVoiceSupported,
  } = useVoiceSearch({
    language: 'tr-TR',
    onResult: (transcript, isFinal) => {
      if (transcript) {
        search.setQuery(transcript);
        if (isFinal) {
          search.saveToHistory(transcript);
        }
      }
    },
    onError: (error) => {
      console.error('Voice search error:', error);
    },
  });

  useEffect(() => {
    if (search.isSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [search.isSearchOpen]);

  // Update input when voice transcript changes
  useEffect(() => {
    if (isListening && interimTranscript) {
      search.setQuery(interimTranscript);
    }
  }, [interimTranscript, isListening, search]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        search.openSearch();
      }
      // "/" opens search unless typing in an input/textarea/contenteditable.
      if (e.key === '/' && !search.isSearchOpen) {
        const target = e.target as HTMLElement;
        const tag = target?.tagName;
        const isEditable =
          tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable === true;
        if (!isEditable) {
          e.preventDefault();
          search.openSearch();
        }
      }
      if (e.key === 'Escape') {
        search.closeSearch();
        // Açık mega menüyü de Escape ile kapat (klavye erişilebilirliği)
        setActiveAnchor(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [search]);

  // Build nav items with categories in header
  const navItems: NavItem[] = [
    { href: '/', label: '', icon: Home },
    // Add categories as menu items with mega menu
    ...visibleCategories.map((cat, index) => ({
      href: `/kategori/${cat.slug}`,
      label: cat.name,
      icon: getCategoryIcon(cat.slug),
      isDropdown: true,
      isMegaMenu: true,
      categorySlug: cat.slug,
      // First 3 categories center, rest align right
      menuAlign: index < 3 ? 'center' : ('right' as 'left' | 'center' | 'right'),
    })),
    {
      href: '/blog',
      label: 'Blog',
      icon: FileText,
      isDropdown: true,
      isMegaMenu: true,
      menuAlign: 'right' as 'left' | 'center' | 'right',
    },
    { href: '/iletisim', label: 'İletişim', icon: Mail },
  ];

  return (
    <>
      {isUpdateAvailable && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 60 }}>
          <div
            className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-2 text-sm flex items-center justify-between gap-4"
            role="status"
          >
            <span className="font-medium">Yeni bir güncelleme mevcut.</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const key = 'reload_guard_header';
                const reloadCount = parseInt(sessionStorage.getItem(key + '_count') || '0');
                if (reloadCount < 3) {
                  sessionStorage.setItem(key + '_count', String(reloadCount + 1));
                  sw.updateServiceWorker?.();
                  setTimeout(() => window.location.reload(), 800);
                } else {
                  sessionStorage.removeItem(key + '_count');
                }
              }}
              className="border-white/30 text-white hover:bg-white/20"
            >
              Şimdi Güncelle
            </Button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-50">
        <motion.div
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="site-header-bar bg-white/70 backdrop-blur-2xl border-b border-white/20 shadow-lg shadow-black/[0.03]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-14 lg:h-16">
              {/* Logo */}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link href="/" className="group flex items-center gap-3">
                  {settings?.logo ? (
                    <motion.img
                      whileHover={{ scale: 1.1 }}
                      src={settings.logo}
                      alt={settings.siteName || 'Logo'}
                      className="w-10 h-10 lg:w-12 lg:h-12 object-contain rounded-xl shadow-lg"
                      onError={(e) => {
                        // Fallback to default icon if logo fails to load
                        (e.target as HTMLImageElement).style.display = 'none';
                        const fallback = (
                          e.target as HTMLImageElement
                        ).parentElement?.querySelector('.logo-fallback');
                        if (fallback) (fallback as HTMLElement).style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                    className={`w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 ${settings?.logo ? 'hidden logo-fallback' : ''}`}
                  >
                    <Calculator className="h-5 w-5 lg:h-6 lg:w-6 text-white" />
                  </motion.div>
                  <div className="hidden sm:block">
                    <span className="font-bold text-xl lg:text-2xl text-slate-900">
                      {settings?.siteName || 'FinancialCalcPro'}
                    </span>
                    {settings?.siteSlogan && (
                      <p className="text-xs text-slate-500">{settings.siteSlogan}</p>
                    )}
                  </div>
                </Link>
              </motion.div>

              {/* Desktop navigation */}
              <nav
                className="hidden lg:flex items-center gap-1 overflow-x-auto flex-shrink min-w-0"
                style={{ scrollbarWidth: 'none' }}
              >
                {navItems.map((item, index) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileTap={{ scale: 0.98 }}
                    className="relative flex-shrink-0"
                    onMouseEnter={(e) => item.isDropdown && openMenu(item.href, e.currentTarget)}
                    onMouseLeave={() => item.isDropdown && scheduleMenuClose()}
                  >
                    {item.isDropdown ? (
                      <div
                        className="relative"
                        onMouseEnter={(e) => openMenu(item.href, e.currentTarget)}
                        onMouseLeave={() => scheduleMenuClose()}
                      >
                        <Link href={item.href}>
                          <button
                            aria-haspopup="true"
                            aria-expanded={activeAnchor?.href === item.href}
                            className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                              location === item.href
                                ? 'text-blue-600 bg-blue-50'
                                : 'text-slate-700 hover:text-blue-600 hover:bg-slate-100'
                            }`}
                          >
                            {item.icon && (
                              <span className="flex-shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 text-blue-600 transition-all group-hover:bg-blue-50 group-hover:scale-110">
                                <item.icon className="h-3.5 w-3.5" />
                              </span>
                            )}
                            <span className="text-xs font-semibold">{item.label}</span>
                          </button>
                        </Link>
                      </div>
                    ) : (
                      <Link href={item.href}>
                        <button
                          className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                            location === item.href
                              ? 'text-blue-600 bg-blue-50'
                              : 'text-slate-700 hover:text-blue-600 hover:bg-slate-100'
                          }`}
                        >
                          {item.icon && (
                            <span className="flex-shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 text-blue-600 transition-all group-hover:bg-blue-50 group-hover:scale-110">
                              <item.icon className="h-3.5 w-3.5" />
                            </span>
                          )}
                          {item.label && (
                            <span className="text-xs font-semibold">{item.label}</span>
                          )}
                        </button>
                      </Link>
                    )}
                  </motion.div>
                ))}
              </nav>

              {/* Mega menüler — portal ile body seviyesinde, fixed konumlu.
                  Böylece header'ın veya herhangi bir sayfa bölümünün stacking
                  context'ine bağımlı olmadan HER ZAMAN en üstte render olur. */}
              {createPortal(
                <AnimatePresence>
                  {activeAnchor &&
                    navItems
                      .filter((i) => i.href === activeAnchor.href && i.isDropdown)
                      .map((item) => {
                        const width = item.categorySlug ? 500 : 600;
                        const r = activeAnchor.rect;
                        let left =
                          item.menuAlign === 'left'
                            ? r.left
                            : item.menuAlign === 'right'
                              ? r.right - width
                              : r.left + r.width / 2 - width / 2;
                        // Panel ekran dışına taşmasın
                        left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
                        const style: CSSProperties = { top: r.bottom + 12, left };
                        const hoverHandlers = {
                          onMouseEnter: cancelMenuClose,
                          onMouseLeave: scheduleMenuClose,
                        };
                        return item.categorySlug ? (
                          <CategoryMegaMenu
                            key={item.href}
                            category={visibleCategories.find((c) => c.slug === item.categorySlug)!}
                            align={item.menuAlign || 'center'}
                            style={style}
                            {...hoverHandlers}
                          />
                        ) : item.label === 'Blog' ? (
                          <BlogMegaMenu
                            key={item.href}
                            align={item.menuAlign || 'center'}
                            style={style}
                            {...hoverHandlers}
                          />
                        ) : null;
                      })}
                </AnimatePresence>,
                document.body,
              )}

              {/* Actions */}
              <div className="flex items-center gap-2">
                {/* Search Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={search.openSearch}
                  aria-label="Arama"
                  className="relative p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800"
                >
                  <Search className="h-5 w-5" />
                </motion.button>

                {/* Mobile Menu Toggle */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="lg:hidden p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </motion.button>
              </div>
            </div>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden border-t border-white/20 bg-white/70 backdrop-blur-2xl"
              >
                <div className="max-w-7xl mx-auto px-4">
                  <MobileAccordionMenu
                    navItems={navItems}
                    onClose={() => setMobileMenuOpen(false)}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Search Overlay */}
        <AnimatePresence>
          {search.isSearchOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm overflow-y-auto"
              onClick={search.closeSearch}
              role="dialog"
              aria-modal="true"
              aria-label="Arama"
            >
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="max-w-2xl mx-auto mt-20 p-4 bg-white/80 backdrop-blur-2xl rounded-2xl shadow-2xl shadow-black/5 border border-white/20"
              >
                <div className="relative flex items-center">
                  <Search
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    ref={inputRef}
                    type="search"
                    placeholder="Ara... (Ctrl+K)"
                    value={search.query}
                    onChange={(e) => search.setQuery(e.target.value)}
                    onKeyDown={search.handleKeyDown as any}
                    autoFocus
                    className="w-full pl-12 pr-14 py-4 bg-slate-100 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                  {/* Voice Search Button */}
                  {isVoiceSupported && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isListening) {
                          stopListening();
                        } else {
                          startListening();
                        }
                      }}
                      className={`absolute right-2 p-2 rounded-lg transition-all ${
                        isListening
                          ? 'bg-red-500 text-white shadow-lg animate-pulse'
                          : 'text-slate-400 hover:text-violet-600 hover:bg-slate-100'
                      }`}
                      title={isListening ? 'Dinlemeyi durdur' : 'Sesli arama'}
                    >
                      <Mic className={`h-5 w-5 ${isListening ? 'animate-pulse' : ''}`} />
                    </motion.button>
                  )}
                </div>

                {search.query && search.hasResults && (
                  <div className="mt-4 max-h-96 overflow-y-auto space-y-4">
                    {search.calcResults.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">
                          Hesaplamalar
                        </p>
                        <div className="space-y-1">
                          {search.calcResults.map((result) => (
                            <button
                              key={result.item.id}
                              onClick={() => search.navigateToCalc(result)}
                              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors text-left"
                            >
                              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center flex-shrink-0">
                                <Calculator className="h-4 w-4 text-blue-500" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="text-sm font-medium text-slate-900">
                                  <HighlightedText text={result.item.title} query={search.query} />
                                </span>
                                {result.item.description && (
                                  <p className="text-xs text-slate-500 truncate">
                                    <HighlightedText
                                      text={result.item.description}
                                      query={search.query}
                                    />
                                  </p>
                                )}
                              </div>
                              <ArrowRight className="h-4 w-4 text-slate-400 flex-shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {search.blogResults.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">
                          Blog
                        </p>
                        <div className="space-y-1">
                          {search.blogResults.map((result) => (
                            <button
                              key={result.item.id}
                              onClick={() => search.navigateToBlog(result)}
                              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors text-left"
                            >
                              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                                <FileText className="h-4 w-4 text-violet-500" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="text-sm font-medium text-slate-900">
                                  <HighlightedText text={result.item.title} query={search.query} />
                                </span>
                                {result.item.excerpt && (
                                  <p className="text-xs text-slate-500 truncate">
                                    <HighlightedText
                                      text={result.item.excerpt}
                                      query={search.query}
                                    />
                                  </p>
                                )}
                              </div>
                              <ArrowRight className="h-4 w-4 text-slate-400 flex-shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {search.query && !search.hasResults && (
                  <div className="mt-4 text-center py-8 text-slate-500">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Sonuç bulunamadı</p>
                    {search.didYouMeanSuggestions && search.didYouMeanSuggestions.length > 0 && (
                      <div className="mt-3 flex flex-col items-center gap-1.5">
                        <p className="text-xs text-slate-400">Bunu mu demek istediniz?</p>
                        <div className="flex flex-wrap justify-center gap-1.5">
                          {search.didYouMeanSuggestions.map((term) => (
                            <button
                              key={term}
                              onClick={() => search.setQuery(term)}
                              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-xs text-slate-600 transition-colors"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {!search.query && (
                  <div className="mt-4">
                    <p className="text-xs text-slate-400 mb-2">Hızlı Erişim</p>
                    <div className="flex flex-col gap-1">
                      <Link href="/vergi-takvimi">
                        <button
                          onClick={search.closeSearch}
                          className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 text-left text-sm text-slate-600"
                        >
                          <CalendarDays className="h-3.5 w-3.5 text-amber-500" />
                          Vergi Takvimi
                        </button>
                      </Link>
                    </div>
                  </div>
                )}

                {!search.query && search.history.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs text-slate-400 mb-2">Son aramalar</p>
                    {search.history.slice(0, 5).map((h, i) => (
                      <button
                        key={i}
                        onClick={() => search.setQuery(h.query)}
                        className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 text-left text-sm text-slate-600"
                      >
                        <Clock3 className="h-3 w-3 text-slate-400" />
                        {h.query}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>Enter ile ara</span>
                  <button
                    onClick={search.closeSearch}
                    className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    Kapat (ESC)
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
