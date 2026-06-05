import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { SiteSettings, Category } from "@shared/schema";
import { Calculator, Menu, X, FileText, Mail, ChevronDown, Tag, Wallet, Percent, TrendingUp, Shield, Building2, Landmark, Heart, Moon, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion } from "framer-motion";
import { useServiceWorker } from "@/hooks/useServiceWorker";

interface HeaderProps {
  settings?: SiteSettings;
  categories?: Category[];
}

function getCategoryIcon(slug: string) {
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    'yatirim': TrendingUp,
    'yatırım': TrendingUp,
    'borsa': TrendingUp,
    'krediler': Wallet,
    'kredi': Wallet,
    'faiz': Percent,
    'sigorta': Shield,
    'vergi': Building2,
    'muhasebe': Building2,
    'emeklilik': Landmark,
    'finans': Landmark,
    'matematik': Calculator,
    'matematik-hesaplamalari': Calculator,
    'saglik': Heart,
    'sağlık': Heart,
    'dini': Moon,
    'dini-kategori': Moon,
    'zaman': Clock,
    'tarih': Clock,
  };
  return iconMap[slug.toLowerCase()] || Tag;
}

const HIDDEN_CATEGORIES = ['diger-kategoriler', 'diger kategoriler', 'other-categories', 'other', 'genel'];

function getVisibleCategories(categories: Category[] | undefined): Category[] {
  if (!categories) return [];
  return categories.filter(cat => 
    !HIDDEN_CATEGORIES.includes(cat.slug.toLowerCase())
  );
}

export function Header({ settings, categories }: HeaderProps) {
  const sw = useServiceWorker();
  const { isUpdateAvailable } = sw;
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const visibleCategories = getVisibleCategories(categories);

  const navItems = [
    { href: "/", label: "Ana Sayfa", icon: null },
    ...visibleCategories.map((cat) => ({
      href: `/kategori/${cat.slug}`,
      label: cat.name,
      icon: getCategoryIcon(cat.slug),
    })),
    { href: "/blog", label: "Blog", icon: FileText },
    { href: "/iletisim", label: "İletişim", icon: Mail },
  ];

  return (
    <>
      {isUpdateAvailable && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 60 }}>
          <div className="bg-yellow-400 text-black p-2 text-sm flex items-center justify-between gap-4" role="status">
            <span>Yeni bir güncelleme mevcut. En iyi deneyim için sayfayı güncelleyin.</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // Guard against rapid repeated reloads to avoid reload storms
                const key = 'reload_guard_header';
                const reloadCount = parseInt(sessionStorage.getItem(key + '_count') || '0');
                
                if (reloadCount < 3) {
                  sessionStorage.setItem(key + '_count', String(reloadCount + 1));
                  sw.updateServiceWorker?.();
                  setTimeout(() => window.location.reload(), 800);
                } else {
                  // Too many reloads, clear the counter and show error
                  console.error('Too many reload attempts, stopping reload cycle');
                  sessionStorage.removeItem(key + '_count');
                }
              }}
            >
              Şimdi Güncelle
            </Button>
          </div>
        </div>
      )}
      
      <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur-xl shadow-lg border-slate-200/50">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-50/80 via-purple-50/50 to-indigo-50/80 animate-pulse" />
        <div className="absolute inset-0 bg-gradient-to-l from-blue-100/20 via-transparent to-purple-100/20" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link href="/" className="group flex items-center gap-3 hover:opacity-90 transition-all">
                <motion.div 
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className="w-12 h-12 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30"
                >
                  <Calculator className="h-6 w-6 text-white" />
                </motion.div>
                <div>
                  <span className="font-black text-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    FinancialCalc<span className="text-indigo-600">Pro</span>
                  </span>
                  <p className="text-xs text-slate-500">Finansal Hesaplamalar</p>
                </div>
              </Link>
            </motion.div>

            <nav className="hidden xl:flex items-center gap-1">
              {navItems.map((item, index) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link href={item.href}>
                    <Button
                      variant="ghost"
                      className={`font-semibold nav-link-underline px-4 ${location === item.href ? "text-violet-600 bg-violet-50" : "text-slate-700 hover:text-violet-600 hover:bg-violet-50/50"}`}
                    >
                      {item.icon && <item.icon className="h-4 w-4 mr-2" />}
                      {item.label}
                    </Button>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
                  className="lg:hidden"
                >
                  {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </Button>
              </motion.div>
            </div>
          </div>

          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden py-4 border-t border-slate-200 space-y-2"
            >
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button variant="ghost" className="w-full justify-start">
                    {item.label}
                  </Button>
                </Link>
              ))}
            </motion.div>
          )}
        </div>
      </header>
    </>
  );
}
