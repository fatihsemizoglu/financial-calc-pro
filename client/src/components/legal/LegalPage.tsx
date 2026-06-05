import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Settings,
  Shield,
  Eye,
  Trash2,
  Mail,
  Phone,
  FileText,
  Users,
  Calendar,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import type { SiteSettings } from '@shared/schema';

interface TocItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface LegalPageProps {
  title: string;
  description?: string;
  gradientColors: string;
  icon: React.ComponentType<{ className?: string }>;
  lastUpdated?: string;
  tocItems: TocItem[];
  children: React.ReactNode;
}

export function LegalPage({
  title,
  description,
  gradientColors,
  icon: Icon,
  lastUpdated = '2026-04-27',
  tocItems,
  children,
}: LegalPageProps) {
  const { data: settings } = useQuery<SiteSettings>({
    queryKey: ['/api/settings'],
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <section className="relative py-16 lg:py-20 overflow-hidden mb-12">
        <div className="absolute inset-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className={`absolute -top-40 -right-40 w-[500px] h-[500px] bg-gradient-to-br ${gradientColors} opacity-10 rounded-full blur-3xl`}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, delay: 0.2, ease: 'easeOut' }}
            className={`absolute -bottom-40 -left-40 w-[400px] h-[400px] bg-gradient-to-tr ${gradientColors} opacity-10 rounded-full blur-3xl`}
          />
        </div>

        <div className="relative text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg mb-6">
              <div className={`p-3 bg-gradient-to-r ${gradientColors} rounded-xl`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-900">{title}</h1>
            </div>

            {description && <p className="text-lg text-slate-600 leading-relaxed">{description}</p>}

            <div className="flex items-center justify-center gap-2 mt-4 text-sm text-slate-500">
              <Calendar className="h-4 w-4" />
              <span>Son Güncelleme: {lastUpdated}</span>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Table of Contents */}
        <motion.aside
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-1"
        >
          <div className="sticky top-8 bg-white/90 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-slate-600" />
              İçindekiler
            </h3>
            <nav className="space-y-1">
              {tocItems.map((item, index) => (
                <motion.a
                  key={item.id}
                  href={`#${item.id}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
                >
                  <item.icon className="h-4 w-4" />
                  {item.title}
                </motion.a>
              ))}
            </nav>

            {/* Contact Section */}
            <div className="mt-6 pt-6 border-t border-slate-200">
              <h4 className="text-sm font-semibold text-slate-900 mb-3">İletişim</h4>
              <div className="space-y-2 text-sm text-slate-600">
                {settings?.contactEmail && (
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="flex items-center gap-2 hover:text-blue-600 transition-colors"
                  >
                    <Mail className="h-4 w-4" />
                    {settings.contactEmail}
                  </a>
                )}
                {settings?.contactPhone && (
                  <a
                    href={`tel:${settings.contactPhone.replace(/\s/g, '')}`}
                    className="flex items-center gap-2 hover:text-blue-600 transition-colors"
                  >
                    <Phone className="h-4 w-4" />
                    {settings.contactPhone}
                  </a>
                )}
              </div>
            </div>
          </div>
        </motion.aside>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="lg:col-span-3 space-y-6"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

export function LegalSection({
  id,
  title,
  icon: Icon,
  gradientColor,
  children,
}: {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  gradientColor: string;
  children: React.ReactNode;
}) {
  return (
    <Card
      id={id}
      className="bg-white/90 backdrop-blur-xl shadow-xl border-0 overflow-hidden scroll-mt-20"
    >
      <div className={`h-2 bg-gradient-to-r ${gradientColor}`} />
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-xl text-slate-900">
          <div className={`p-2 bg-gradient-to-r ${gradientColor} rounded-xl`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="prose max-w-none text-slate-600 prose-headings:text-slate-900 prose-a:text-blue-600">
        {children}
      </CardContent>
    </Card>
  );
}
