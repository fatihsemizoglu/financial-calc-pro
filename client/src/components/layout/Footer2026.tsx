import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings, Category } from '@shared/schema';
import { Calculator, Mail, Phone, MapPin, ArrowRight, Heart } from 'lucide-react';
import {
  FaFacebook,
  FaXTwitter,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
  FaTiktok,
} from 'react-icons/fa6';
import { motion } from 'framer-motion';
import { useSettings } from '@/contexts/SettingsContext';

interface FooterProps {
  categories?: Category[];
}

const SOCIAL_ICONS = [
  { key: 'socialFacebook', Icon: FaFacebook, gradient: 'from-blue-600 to-blue-700' },
  { key: 'socialTwitter', Icon: FaXTwitter, gradient: 'from-slate-600 to-slate-700' },
  {
    key: 'socialInstagram',
    Icon: FaInstagram,
    gradient: 'from-pink-500 via-rose-500 to-orange-400',
  },
  { key: 'socialLinkedin', Icon: FaLinkedin, gradient: 'from-blue-500 to-blue-700' },
  { key: 'socialYoutube', Icon: FaYoutube, gradient: 'from-red-500 to-red-600' },
  { key: 'socialTiktok', Icon: FaTiktok, gradient: 'from-slate-800 to-slate-900' },
];

const HIDDEN_CATEGORIES = [
  'diger-kategoriler',
  'diger kategoriler',
  'other-categories',
  'other',
  'genel',
];

const COMPANY_LINKS = [
  { href: '/hakkimizda', label: 'Hakkımızda' },
  { href: '/hesaplamalar', label: 'Hesaplamalar' },
  { href: '/vergi-takvimi', label: 'Vergi Takvimi' },
  { href: '/isveren-maliyeti', label: 'İşveren Maliyeti' },
  { href: '/bes-simulasyon', label: 'BES Simülasyonu' },
  { href: '/monte-carlo', label: 'Monte Carlo Simülasyonu' },
  { href: '/bordro-simulasyon', label: 'Brütten Nete Maaş' },
  { href: '/karsilastir', label: 'Hesaplama Karşılaştır' },
  { href: '/blog', label: 'Blog' },
  { href: '/iletisim', label: 'İletişim' },
  { href: '/gizlilik', label: 'Gizlilik Politikası' },
  { href: '/kullanim', label: 'Kullanım Şartları' },
  { href: '/kvkk', label: 'KVKK' },
  { href: '/cerez', label: 'Çerez Politikası' },
  { href: '/bildirim-ayarlari', label: 'Bildirim Ayarları' },
];

export function Footer2026({ categories }: FooterProps) {
  const { siteSettings, social, contact } = useSettings();

  const { data: latestSettings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  const settings = { ...siteSettings, ...latestSettings };
  const socialLinks = { ...social, ...latestSettings };
  const contactInfo = { ...contact, ...latestSettings };

  return (
    <footer className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 mt-0 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-gradient-to-br from-blue-500/20 to-transparent rounded-full blur-[100px]"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{ duration: 12, repeat: Infinity }}
          className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-purple-500/20 to-transparent rounded-full blur-[100px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.05, 0.1, 0.05],
          }}
          transition={{ duration: 15, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-full blur-[120px]"
        />

        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {/* Brand Column */}
            <FooterBrand settings={settings} />

            {/* Categories Column */}
            <FooterCategories categories={categories} />

            {/* Company Links Column */}
            <FooterLinks title="Şirket" links={COMPANY_LINKS} />

            {/* Contact Column */}
            <FooterContact settings={settings} social={socialLinks} contact={contactInfo} />
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Copyright */}
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-gray-500 text-sm text-center md:text-left flex items-center gap-1"
            >
              © {new Date().getFullYear()} {settings?.siteName || 'FinancialCalcPro'}. Tüm hakları
              saklıdır.
              <Heart className="w-4 h-4 text-rose-500 inline mx-1 animate-pulse" />
              ile yapıldı.
            </motion.p>

            {/* Social Icons */}
            <div className="flex items-center gap-3">
              {SOCIAL_ICONS.map(({ key, Icon, gradient }) => {
                const socialUrl = (socialLinks as any)?.[key] || (settings as any)?.[key];
                if (!socialUrl) return null;

                return (
                  <motion.a
                    key={key}
                    href={socialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative"
                    whileHover={{ scale: 1.1, y: -3 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${gradient} rounded-xl opacity-0 group-hover:opacity-100 blur-lg transition-opacity duration-300`}
                    />
                    <div className="relative p-2.5 bg-white/5 border border-white/10 rounded-xl group-hover:border-white/20 transition-all">
                      <Icon className="h-5 w-5 text-gray-400 group-hover:text-white transition-colors" />
                    </div>
                  </motion.a>
                );
              })}
            </div>

            {/* Status Badge */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              <span className="text-green-400 text-sm font-medium">7/24 Aktif</span>
            </motion.div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterBrand({ settings }: { settings?: Partial<SiteSettings> }) {
  const siteName = settings?.siteName || 'FinancialCalcPro';
  const aboutText =
    settings?.aboutText ||
    'Profesyonel finansal hesaplama platformu ile doğru ve hızlı hesaplamalar yapın.';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
    >
      <div className="flex items-center gap-3 mb-5">
        <motion.div
          whileHover={{ rotate: 360, scale: 1.1 }}
          transition={{ duration: 0.6 }}
          className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25"
        >
          <Calculator className="h-6 w-6 text-white" />
        </motion.div>
        <span className="font-bold text-white text-xl">{siteName}</span>
      </div>

      <p className="text-gray-400 text-sm leading-relaxed mb-5">{aboutText}</p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 bg-white/5 rounded-xl border border-white/10">
          <div className="text-2xl font-bold text-white">50+</div>
          <div className="text-xs text-gray-500">Hesaplama Aracı</div>
        </div>
        <div className="p-3 bg-white/5 rounded-xl border border-white/10">
          <div className="text-2xl font-bold text-white">10K+</div>
          <div className="text-xs text-gray-500">Günlük Hesaplama</div>
        </div>
      </div>
    </motion.div>
  );
}

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      viewport={{ once: true }}
    >
      <h3 className="font-bold text-white text-lg mb-5 flex items-center gap-2">
        <span className="w-8 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" />
        {title}
      </h3>
      <ul className="space-y-3">
        {links.map((link, index) => (
          <motion.li
            key={link.href}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            viewport={{ once: true }}
          >
            <Link
              href={link.href}
              className="group flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm"
            >
              <ArrowRight className="w-3 h-3 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
              {link.label}
            </Link>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}

function FooterContact({
  settings,
  contact,
}: {
  settings?: Partial<SiteSettings>;
  social?: any;
  contact?: any;
}) {
  const email = contact?.email || settings?.contactEmail || 'info@financialcalcpro.com';
  const phone = contact?.phone || settings?.contactPhone || '';
  const address = contact?.address || settings?.contactAddress || 'İstanbul, Türkiye';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      viewport={{ once: true }}
    >
      <h3 className="font-bold text-white text-lg mb-5 flex items-center gap-2">
        <span className="w-8 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" />
        İletişim
      </h3>

      <div className="space-y-4">
        {email && (
          <motion.a
            href={`mailto:${email}`}
            className="group flex items-center gap-3 text-gray-400 hover:text-white transition-colors"
            whileHover={{ x: 3 }}
          >
            <div className="p-2.5 bg-white/5 rounded-lg group-hover:bg-blue-500/20 transition-colors">
              <Mail className="h-4 w-4" />
            </div>
            <span className="text-sm">{email}</span>
          </motion.a>
        )}

        {phone && (
          <motion.a
            href={`tel:${phone}`}
            className="group flex items-center gap-3 text-gray-400 hover:text-white transition-colors"
            whileHover={{ x: 3 }}
          >
            <div className="p-2.5 bg-white/5 rounded-lg group-hover:bg-green-500/20 transition-colors">
              <Phone className="h-4 w-4" />
            </div>
            <span className="text-sm">{phone}</span>
          </motion.a>
        )}

        {address && (
          <motion.div className="group flex items-start gap-3 text-gray-400" whileHover={{ x: 3 }}>
            <div className="p-2.5 bg-white/5 rounded-lg group-hover:bg-purple-500/20 transition-colors shrink-0">
              <MapPin className="h-4 w-4" />
            </div>
            <span className="text-sm leading-relaxed">{address}</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function FooterCategories({ categories }: { categories?: Category[] }) {
  const visibleCategories = Array.isArray(categories)
    ? categories.filter(
        (cat) => cat && cat.slug && !HIDDEN_CATEGORIES.includes(cat.slug.toLowerCase()),
      )
    : [];

  const displayCategories = visibleCategories.slice(0, 6);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      viewport={{ once: true }}
    >
      <h3 className="font-bold text-white text-lg mb-5 flex items-center gap-2">
        <span className="w-8 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" />
        Kategoriler
      </h3>

      {displayCategories.length > 0 ? (
        <ul className="space-y-3">
          {displayCategories.map((category, index) => (
            <motion.li
              key={category.id}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              viewport={{ once: true }}
            >
              <Link
                href={`/kategori/${category.slug}`}
                className="group flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm"
              >
                <ArrowRight className="w-3 h-3 text-gray-600 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
                {category.name}
              </Link>
            </motion.li>
          ))}
        </ul>
      ) : (
        <div className="text-gray-500 text-sm">Kategoriler yükleniyor...</div>
      )}
    </motion.div>
  );
}
