import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Linkedin,
  Twitter,
  Instagram,
  Github,
  Mail,
  Globe,
  MessageCircle,
  Sparkles,
  Search,
} from 'lucide-react';
import { useTeamMembers } from '@/lib/apiQueries';
import type { TeamMember } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface TeamSectionProps {
  title?: string;
  subtitle?: string;
  showFilters?: boolean;
  selectedSpecialty?: string | null;
  onSelectSpecialty?: (specialty: string | null) => void;
  className?: string;
}

export function formatWhatsAppUrl(rawPhone: string, memberName?: string): string {
  // Sadece rakamlari al
  let digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '#';

  // Turkiye numarasi 0 ile basliyorsa 90 ile degistir
  if (digits.startsWith('0') && digits.length === 11) {
    digits = '9' + digits;
  } else if (!digits.startsWith('90') && digits.length === 10) {
    digits = '90' + digits;
  }

  const message = memberName
    ? `Merhaba ${memberName}, FinancialCalcPro üzerinden sizinle iletişime geçmek istiyorum.`
    : 'Merhaba, FinancialCalcPro üzerinden ekibinizle iletişime geçmek istiyorum.';

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function TeamSection({
  title = 'Uzman Ekibimiz',
  subtitle = 'Finansal hesaplamalar, vergi mevzuatı, bordro ve bankacılık alanlarında deneyimli uzman kadromuz.',
  showFilters = false,
  selectedSpecialty: externalSpecialty,
  onSelectSpecialty,
  className = '',
}: TeamSectionProps) {
  const { data: members, isLoading, isError } = useTeamMembers();
  const [internalSpecialty, setInternalSpecialty] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const activeSpecialty = externalSpecialty !== undefined ? externalSpecialty : internalSpecialty;
  const setActiveSpecialty = onSelectSpecialty || setInternalSpecialty;

  // Tum tekil uzmanlik alanlarini topla
  const allSpecialties = React.useMemo(() => {
    if (!members) return [];
    const set = new Set<string>();
    members.forEach((m) => {
      if (Array.isArray(m.specialties)) {
        m.specialties.forEach((s: string) => s && set.add(s.trim()));
      }
    });
    return Array.from(set);
  }, [members]);

  const filteredMembers = React.useMemo(() => {
    if (!members) return [];
    return members.filter((member) => {
      // Aktif kontrolu
      if (member.isActive === false) return false;

      // Uzmanlik filtresi
      if (activeSpecialty) {
        const matchesSpec = member.specialties?.some(
          (s: string) => s.toLowerCase() === activeSpecialty.toLowerCase(),
        );
        if (!matchesSpec) return false;
      }

      // Arama filtresi
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase().trim();
        const matchesName = member.name.toLowerCase().includes(term);
        const matchesTitle = member.title.toLowerCase().includes(term);
        const matchesBio = member.bio?.toLowerCase().includes(term);
        const matchesSpec = member.specialties?.some((s: string) => s.toLowerCase().includes(term));
        if (!matchesName && !matchesTitle && !matchesBio && !matchesSpec) {
          return false;
        }
      }

      return true;
    });
  }, [members, activeSpecialty, searchTerm]);

  return (
    <section className={`py-12 ${className}`}>
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 px-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-3 border border-blue-100">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Profesyonel & Güvenilir Kadro</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
          {title}
        </h2>
        {subtitle && (
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">{subtitle}</p>
        )}
      </div>

      {/* Optional Filters and Search */}
      {showFilters && (
        <div className="max-w-4xl mx-auto mb-10 px-4 space-y-4">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ekip üyesi veya uzmanlık ara..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
            />
          </div>

          {allSpecialties.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Button
                variant={activeSpecialty === null ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveSpecialty(null)}
                className="rounded-full text-xs h-8 px-4"
              >
                Tümü ({members?.length || 0})
              </Button>
              {allSpecialties.map((spec) => (
                <Button
                  key={spec}
                  variant={activeSpecialty === spec ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setActiveSpecialty(spec)}
                  className="rounded-full text-xs h-8 px-3.5"
                >
                  {spec}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto px-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4 text-center"
            >
              <Skeleton className="w-28 h-28 rounded-full mx-auto" />
              <Skeleton className="h-6 w-3/4 mx-auto" />
              <Skeleton className="h-4 w-1/2 mx-auto" />
              <div className="flex justify-center gap-1.5 pt-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="text-center py-12 px-4 max-w-md mx-auto">
          <p className="text-slate-600 mb-4">Ekip bilgileri şu an yüklenemedi.</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && filteredMembers.length === 0 && (
        <div className="text-center py-12 px-4 max-w-md mx-auto">
          <p className="text-slate-500 text-sm">Aranan kriterlere uygun ekip üyesi bulunamadı.</p>
          {(activeSpecialty !== null || searchTerm) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setActiveSpecialty(null);
                setSearchTerm('');
              }}
              className="mt-2 text-blue-600 hover:text-blue-700 underline"
            >
              Filtreleri Temizle
            </Button>
          )}
        </div>
      )}

      {/* Cards Grid */}
      {!isLoading && !isError && filteredMembers.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto px-4">
          {filteredMembers.map((member, index) => (
            <TeamMemberCard key={member.id} member={member} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}

interface TeamMemberCardProps {
  member: TeamMember;
  index: number;
}

export function TeamMemberCard({ member, index }: TeamMemberCardProps) {
  const [imageError, setImageError] = useState(false);

  // Baş harflerden initials oluştur
  const initials = member.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n: string) => n[0]?.toUpperCase())
    .join('');

  const social = member.socialLinks || {};
  const hasSocial =
    social.linkedin ||
    social.twitter ||
    social.instagram ||
    social.github ||
    social.email ||
    social.website;

  const whatsAppUrl = member.whatsapp ? formatWhatsAppUrl(member.whatsapp, member.name) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      className="group relative bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Member Photo */}
        <div className="relative mb-5 mx-auto w-32 h-32 sm:w-36 sm:h-36">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-cyan-500/20 rounded-full blur-md group-hover:blur-lg transition-all" />
          <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-white shadow-md bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
            {member.photoUrl && !imageError ? (
              <img
                src={member.photoUrl}
                alt={member.name}
                loading="lazy"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <span className="text-2xl font-bold bg-gradient-to-br from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                {initials || 'FC'}
              </span>
            )}
          </div>
        </div>

        {/* Name & Title */}
        <div className="text-center mb-3">
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight">
            {member.name}
          </h3>
          <p className="text-xs sm:text-sm font-medium text-blue-600/90 mt-0.5">{member.title}</p>
        </div>

        {/* Uzmanlık Alanları (Resmin ve Başlığın Altında) */}
        {member.specialties && member.specialties.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 mb-4">
            {member.specialties.slice(0, 4).map((spec: string, i: number) => (
              <Badge
                key={i}
                variant="secondary"
                className="text-[11px] font-medium bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/60 rounded-full px-2.5 py-0.5 transition-colors"
              >
                {spec}
              </Badge>
            ))}
            {member.specialties.length > 4 && (
              <Badge
                variant="outline"
                className="text-[10px] text-slate-500 rounded-full px-2 py-0.5"
              >
                +{member.specialties.length - 4}
              </Badge>
            )}
          </div>
        )}

        {/* Bio (Kısa Açıklama) */}
        {member.bio && (
          <p className="text-xs text-slate-600 line-clamp-3 text-center leading-relaxed mb-4 px-1">
            {member.bio}
          </p>
        )}
      </div>

      {/* Alt Kısım: Sosyal Medya ve WhatsApp İletişim Butonu */}
      <div className="pt-3 border-t border-slate-100 mt-2 space-y-3">
        {/* Sosyal Medya Hesapları */}
        {hasSocial && (
          <div className="flex items-center justify-center gap-1 text-slate-500">
            {social.linkedin && (
              <a
                href={social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} LinkedIn Profili`}
                className="p-1.5 rounded-lg hover:text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {social.twitter && (
              <a
                href={social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} X / Twitter Profili`}
                className="p-1.5 rounded-lg hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
            )}
            {social.instagram && (
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} Instagram Profili`}
                className="p-1.5 rounded-lg hover:text-pink-600 hover:bg-pink-50 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {social.github && (
              <a
                href={social.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} GitHub Profili`}
                className="p-1.5 rounded-lg hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
            )}
            {social.website && (
              <a
                href={social.website}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} Kişisel Web Sitesi`}
                className="p-1.5 rounded-lg hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
              >
                <Globe className="w-4 h-4" />
              </a>
            )}
            {social.email && (
              <a
                href={`mailto:${social.email}`}
                aria-label={`${member.name} E-posta Gönder`}
                className="p-1.5 rounded-lg hover:text-amber-600 hover:bg-amber-50 transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            )}
          </div>
        )}

        {/* WhatsApp İletişim Butonu (Resmin/Uzmanlığın Altında Talep Edilen Ana Aksiyon) */}
        {whatsAppUrl ? (
          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-semibold shadow-sm hover:shadow-md transition-all group/wa"
          >
            <MessageCircle className="w-4 h-4 fill-white/20 text-white group-hover/wa:scale-110 transition-transform" />
            <span>WhatsApp ile İletişim</span>
          </a>
        ) : (
          <a
            href="/iletisim"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>İletişime Geç</span>
          </a>
        )}
      </div>
    </motion.div>
  );
}
