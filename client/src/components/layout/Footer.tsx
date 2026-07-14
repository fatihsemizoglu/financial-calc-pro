import { Link } from 'wouter';
import { useState, useEffect } from 'react';
import type { SiteSettings, Category } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';
import {
  Calculator,
  Mail,
  Phone,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Globe,
  Shield,
  Clock,
  Zap,
  Info,
} from 'lucide-react';
import {
  FaFacebook,
  FaXTwitter,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
  FaTiktok,
} from 'react-icons/fa6';
import { motion, AnimatePresence } from 'framer-motion';

interface FooterProps {
  settings?: SiteSettings;
  categories?: Category[];
}

// Quick Links - Popular Calculators
const POPULAR_CALCULATORS = [
  { href: '/hesaplayici/kredi-hesaplama', label: 'Kredi Hesaplama', badge: 'Popüler' },
  { href: '/hesaplayici/faiz-hesaplama', label: 'Faiz Hesaplama', badge: null },
  { href: '/hesaplayici/yatirim-getirisi', label: 'Yatırım Getirisi', badge: 'Yeni' },
  { href: '/hesaplayici/emeklilik', label: 'Emeklilik', badge: null },
  { href: '/hesaplayici/vergi', label: 'Vergi Hesaplama', badge: null },
  { href: '/hesaplayici/doviz', label: 'Döviz Çevirici', badge: null },
];

// Company Links
const COMPANY_LINKS = [
  { href: '/hakkimizda', label: 'Hakkımızda' },
  { href: '/blog', label: 'Blog' },
  { href: '/iletisim', label: 'İletişim' },
  { href: '/hakkimizda#ekibimiz', label: 'Ekibimiz' },
  { href: '/hakkimizda#misyonumuz', label: 'Misyonumuz' },
];

// Legal Links
const LEGAL_LINKS = [
  { href: '/gizlilik', label: 'Gizlilik Politikası' },
  { href: '/kullanim', label: 'Kullanım Şartları' },
  { href: '/kvkk', label: 'KVKK' },
  { href: '/cerez', label: 'Çerez Politikası' },
];

// Support Links
const SUPPORT_LINKS = [
  { href: '/iletisim', label: 'İletişim' },
  { href: '/SSS', label: 'SSS', description: 'Sıkça Sorulan Sorular' },
  { href: '/yardim', label: 'Yardım Merkezi', description: 'Detaylı rehberler' },
  { href: '/geri-bildirim', label: 'Geri Bildirim', description: 'Görüşleriniz bizim için önemli' },
];

// Social Icons
const SOCIAL_ICONS = [
  {
    key: 'socialFacebook',
    Icon: FaFacebook,
    color: 'text-blue-500',
    bg: 'hover:bg-blue-500/20',
    label: 'Facebook',
  },
  {
    key: 'socialTwitter',
    Icon: FaXTwitter,
    color: 'text-white',
    bg: 'hover:bg-white/10',
    label: 'X (Twitter)',
  },
  {
    key: 'socialInstagram',
    Icon: FaInstagram,
    color: 'text-pink-500',
    bg: 'hover:bg-pink-500/20',
    label: 'Instagram',
  },
  {
    key: 'socialLinkedin',
    Icon: FaLinkedin,
    color: 'text-blue-400',
    bg: 'hover:bg-blue-400/20',
    label: 'LinkedIn',
  },
  {
    key: 'socialYoutube',
    Icon: FaYoutube,
    color: 'text-red-500',
    bg: 'hover:bg-red-500/20',
    label: 'YouTube',
  },
  {
    key: 'socialTiktok',
    Icon: FaTiktok,
    color: 'text-white',
    bg: 'hover:bg-white/10',
    label: 'TikTok',
  },
];

// Hidden categories to exclude
const HIDDEN_CATEGORIES = [
  'diger-kategoriler',
  'diger kategoriler',
  'other-categories',
  'other',
  'genel',
];

export function Footer({ settings, categories }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribeStatus, setSubscribeStatus] = useState<
    'idle' | 'loading' | 'success' | 'error' | 'exists'
  >('idle');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  useEffect(() => {
    if (subscribeStatus === 'error') {
      toast({
        title: 'Hata',
        description: 'Bir hata oluştu. Lütfen tekrar deneyin.',
        variant: 'destructive',
        duration: 3000,
      });
      setTimeout(() => setSubscribeStatus('idle'), 3000);
    } else if (subscribeStatus === 'exists') {
      setTimeout(() => setSubscribeStatus('idle'), 3000);
    }
  }, [subscribeStatus, toast]);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setSubscribeStatus('loading');
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.alreadySubscribed) {
          toast({
            title: 'Zaten Abonesiniz!',
            description: data.message || 'Bu e-posta adresi zaten bültene abone.',
            duration: 5000,
          });
          setSubscribeStatus('exists');
        } else {
          toast({
            title: 'Başarılı!',
            description: data.message || 'Bültene başarıyla abone oldunuz.',
          });
          setSubscribeStatus('success');
        }
        setEmail('');
      } else {
        toast({
          title: 'Hata',
          description: data.error || data.message || 'Bir hata oluştu',
          variant: 'destructive',
        });
        setSubscribeStatus('error');
      }
    } catch (error) {
      console.error('Newsletter error:', error);
      setSubscribeStatus('error');
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <footer className="bg-void relative overflow-hidden mt-0">
      {/* Animated Background Elements */}
      <BackgroundEffects />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 lg:gap-8 mb-12">
          {/* Brand Column */}
          <FooterBrand />

          {/* Quick Links - Calculators */}
          <FooterQuickLinks
            title="Popüler Hesaplayıcılar"
            icon={<Zap className="w-4 h-4 text-coral" />}
            items={POPULAR_CALCULATORS}
          />

          {/* Categories */}
          <FooterCategories categories={categories} />

          {/* Support */}
          <FooterSupport />

          {/* Newsletter */}
          <FooterNewsletter
            email={email}
            setEmail={setEmail}
            status={subscribeStatus}
            onSubmit={handleNewsletterSubmit}
          />
        </div>

        {/* Mobile Collapsible Sections */}
        <MobileCollapsibleSections
          categories={categories}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />

        {/* Bottom Bar */}
        <BottomBar
          settings={settings}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
        />
      </div>
    </footer>
  );
}

// Animated Background Effects
function BackgroundEffects() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Gradient Mesh */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-gradient-to-br from-coral/15 to-transparent rounded-full blur-3xl"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
        className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-nebula/20 to-transparent rounded-full blur-3xl"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.4 }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-gradient-to-r from-coral-glow/10 to-coral/10 rounded-full blur-3xl"
      />

      {/* Subtle Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px]" />
    </div>
  );
}

// Brand Column
function FooterBrand() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="xl:col-span-1"
    >
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-coral/30 transition-all duration-300 hover:bg-white/10">
        <motion.div className="flex items-center gap-2 mb-4" whileHover={{ scale: 1.02 }}>
          <motion.div
            className="w-10 h-10 bg-gradient-to-br from-coral to-coral-soft rounded-xl flex items-center justify-center shadow-lg shadow-coral/25"
            whileHover={{ rotate: 5, scale: 1.05 }}
          >
            <Calculator className="h-5 w-5 text-white" />
          </motion.div>
          <span className="font-bold text-white text-lg">FinancialCalcPro</span>
        </motion.div>

        <p className="text-slate-400 text-sm mb-4 leading-relaxed">
          Profesyonel finansal hesaplama platformu ile doğru ve hızlı hesaplamalar yapın.
        </p>

        {/* Trust Badges */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-slate-400">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span>7/24 Destek</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Shield className="w-3.5 h-3.5 text-coral" />
            <span>SSL Güvenli</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Clock className="w-3.5 h-3.5 text-nebula" />
            <span>Anlık Sonuçlar</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Quick Links with Badges
function FooterQuickLinks({
  title,
  icon,
  items,
}: {
  title: string;
  icon: React.ReactNode;
  items: { href: string; label: string; badge?: string | null }[];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      viewport={{ once: true }}
    >
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-coral/30 transition-all duration-300 hover:bg-white/10">
        <motion.h3
          className="font-semibold text-white text-lg mb-4 relative flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
        >
          {icon}
          {title}
          <div className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gradient-to-r from-coral to-coral-glow rounded-full" />
        </motion.h3>

        <ul className="space-y-2">
          {items.map((item, index) => (
            <motion.li
              key={item.href}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + index * 0.05 }}
              viewport={{ once: true }}
            >
              <Link
                href={item.href}
                className="text-slate-400 hover:text-coral text-sm transition-all flex items-center gap-2 group"
              >
                <span className="w-1 h-1 bg-coral/50 rounded-full group-hover:bg-coral group-hover:w-2 transition-all" />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="text-[10px] px-1.5 py-0.5 bg-coral/20 text-coral rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

// Categories Section
function FooterCategories({ categories }: { categories?: Category[] }) {
  const visibleCategories =
    categories?.filter((cat) => !HIDDEN_CATEGORIES.includes(cat.slug.toLowerCase())).slice(0, 6) ||
    [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      viewport={{ once: true }}
    >
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-coral/30 transition-all duration-300 hover:bg-white/10">
        <motion.h3
          className="font-semibold text-white text-lg mb-4 relative"
          whileHover={{ scale: 1.02 }}
        >
          Kategoriler
          <div className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gradient-to-r from-coral to-coral-glow rounded-full" />
        </motion.h3>

        <ul className="space-y-2">
          {visibleCategories.map((category, index) => (
            <motion.li
              key={category.slug}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 + index * 0.05 }}
              viewport={{ once: true }}
            >
              <Link
                href={`/kategori/${category.slug}`}
                className="text-slate-400 hover:text-coral text-sm transition-all flex items-center gap-2 group"
              >
                <span className="w-1 h-1 bg-coral/50 rounded-full group-hover:bg-coral group-hover:w-2 transition-all" />
                {category.name}
              </Link>
            </motion.li>
          ))}
        </ul>

        <Link
          href="/hesaplayicilar"
          className="inline-flex items-center gap-1 text-coral text-sm mt-4 hover:text-coral-soft transition-colors"
        >
          Tüm Hesaplayıcılar
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </motion.div>
  );
}

// Support Section
function FooterSupport() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      viewport={{ once: true }}
    >
      <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-coral/30 transition-all duration-300 hover:bg-white/10">
        <motion.h3
          className="font-semibold text-white text-lg mb-4 relative"
          whileHover={{ scale: 1.02 }}
        >
          Destek
          <div className="absolute -bottom-2 left-0 w-12 h-0.5 bg-gradient-to-r from-coral to-coral-glow rounded-full" />
        </motion.h3>

        <ul className="space-y-3">
          {SUPPORT_LINKS.map((link, index) => (
            <motion.li
              key={link.href}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 + index * 0.05 }}
              viewport={{ once: true }}
            >
              <Link
                href={link.href}
                className="text-slate-400 hover:text-coral text-sm transition-colors flex items-center gap-2 group"
              >
                <span className="w-1 h-1 bg-nebula rounded-full group-hover:bg-coral transition-all" />
                <span>{link.label}</span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

// Newsletter Section
function FooterNewsletter({
  email,
  setEmail,
  status,
  onSubmit,
}: {
  email: string;
  setEmail: (email: string) => void;
  status: 'idle' | 'loading' | 'success' | 'error' | 'exists';
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      viewport={{ once: true }}
    >
      <div className="bg-gradient-to-br from-coral/10 to-nebula/20 backdrop-blur-sm rounded-2xl p-6 border border-coral/20 hover:border-coral/40 transition-all duration-300">
        <motion.h3 className="font-semibold text-white text-lg mb-2" whileHover={{ scale: 1.02 }}>
          Bültene Abone Olun
        </motion.h3>
        <p className="text-slate-400 text-sm mb-4">
          Yeni hesaplayıcılar ve güncellemelerden haberdar olun.
        </p>

        <form onSubmit={onSubmit} className="space-y-3">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-posta adresiniz"
              className="w-full bg-white/5 border border-white/10 rounded-lg px-10 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-coral/50 focus:bg-white/10 transition-all"
              disabled={status === 'loading' || status === 'success' || status === 'exists'}
            />
          </div>

          <motion.button
            type="submit"
            disabled={status === 'loading' || status === 'success' || status === 'exists'}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`w-full py-2.5 rounded-lg font-medium text-sm transition-all ${
              status === 'success'
                ? 'bg-green-500/20 text-green-400'
                : status === 'exists'
                  ? 'bg-amber-500/20 text-amber-400'
                  : 'bg-gradient-to-r from-coral to-coral-soft text-white hover:shadow-lg hover:shadow-coral/25'
            }`}
          >
            {status === 'loading' ? (
              <span className="flex items-center justify-center gap-2">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Clock className="w-4 h-4" />
                </motion.span>
                Abone olunuyor...
              </span>
            ) : status === 'success' ? (
              <span className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Abone Oldunuz!
              </span>
            ) : status === 'exists' ? (
              <span className="flex items-center justify-center gap-2">
                <Info className="w-4 h-4" />
                Zaten Abonesiniz
              </span>
            ) : (
              'Abone Ol'
            )}
          </motion.button>
        </form>

        <p className="text-xs text-slate-500 mt-3">
          Spam göndermiyoruz. Gizliliğinize saygı duyuyoruz.
        </p>
      </div>
    </motion.div>
  );
}

// Mobile Collapsible Sections
function MobileCollapsibleSections({
  expandedSections,
  toggleSection,
}: {
  categories?: Category[];
  expandedSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
}) {
  return (
    <div className="hidden lg:hidden mb-8 space-y-4">
      {/* Company Links Mobile */}
      <CollapsibleSection
        title="Şirket"
        isOpen={expandedSections['company'] ?? false}
        onToggle={() => toggleSection('company')}
      >
        <ul className="space-y-2 pt-2">
          {COMPANY_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-slate-400 hover:text-coral text-sm">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </CollapsibleSection>

      {/* Legal Links Mobile */}
      <CollapsibleSection
        title="Yasal"
        isOpen={expandedSections['legal'] ?? false}
        onToggle={() => toggleSection('legal')}
      >
        <ul className="space-y-2 pt-2">
          {LEGAL_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-slate-400 hover:text-coral text-sm">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </CollapsibleSection>

      {/* Contact Mobile */}
      <CollapsibleSection
        title="İletişim"
        isOpen={expandedSections['contact'] ?? false}
        onToggle={() => toggleSection('contact')}
      >
        <div className="space-y-3 pt-2">
          <a
            href="mailto:info@financialcalcpro.com"
            className="flex items-center gap-2 text-slate-400 text-sm"
          >
            <Mail className="w-4 h-4 text-coral" />
            info@financialcalcpro.com
          </a>
          <Link
            href="/iletisim"
            className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors"
          >
            <Phone className="w-4 h-4 text-green-500" />
            İletişim formu
          </Link>
        </div>
      </CollapsibleSection>
    </div>
  );
}

// Collapsible Section Component
function CollapsibleSection({
  title,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white/5 rounded-xl border border-white/10">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between text-white font-medium"
      >
        {title}
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Bottom Bar
function BottomBar({
  settings,
}: {
  settings?: SiteSettings;
  expandedSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
}) {
  const availableSocials = SOCIAL_ICONS.filter(({ key }) => settings?.[key as keyof SiteSettings]);

  return (
    <div className="pt-8 border-t border-white/10">
      <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
        {/* Left Side - Copyright & Legal */}
        <div className="flex flex-wrap justify-center lg:justify-start items-center gap-4 text-sm">
          <p className="text-slate-400">
            © {new Date().getFullYear()} FinancialCalcPro. Tüm hakları saklıdır.
          </p>
          <div className="hidden sm:flex items-center gap-2 text-slate-500">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            7/24 Aktif
          </div>
        </div>

        {/* Mobile Legal Links */}
        <div className="hidden lg:flex items-center gap-4">
          {LEGAL_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-slate-500 hover:text-coral text-sm transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right Side - Social & Language */}
        <div className="flex items-center gap-4">
          {/* Social Links */}
          <div className="flex gap-2">
            {availableSocials.map(({ key, Icon, color, bg, label }) => {
              const href = settings?.[key as keyof SiteSettings] as string;
              return (
                <motion.a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  whileHover={{ scale: 1.1, y: -2 }}
                  className={`p-2 bg-white/5 rounded-lg cursor-pointer transition-colors ${bg}`}
                >
                  <Icon className={`w-4 h-4 ${color}`} />
                </motion.a>
              );
            })}
          </div>

          {/* Language Selector */}
          <div className="relative group">
            <button className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors">
              <Globe className="w-4 h-4" />
              <span className="text-sm">TR</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            {/* Dropdown */}
            <div className="absolute bottom-full right-0 mb-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg border border-white/10 p-2 min-w-[100px]">
                {['TR', 'EN', 'DE'].map((lang) => (
                  <button
                    key={lang}
                    className="block w-full text-left px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-white/10 rounded"
                  >
                    {lang === 'TR' ? 'Türkçe' : lang === 'EN' ? 'English' : 'Deutsch'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
