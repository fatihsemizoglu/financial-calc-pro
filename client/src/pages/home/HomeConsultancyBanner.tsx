import { motion } from 'framer-motion';
import {
  Building2,
  ShieldCheck,
  Clock,
  Users,
  ArrowUpRight,
  Briefcase,
  Calculator,
  Landmark,
  GitMerge,
  ShoppingBag,
  Receipt,
} from 'lucide-react';
import { ConsultancyRequestDialog } from '@/components/Contact';

const SERVICES = [
  {
    label: 'Şirket Kuruluşu',
    desc: 'Şahıs, Limited ve A.Ş.',
    icon: Briefcase,
  },
  {
    label: 'Mali Müşavirlik',
    desc: 'Aylık muhasebe & bordro',
    icon: Calculator,
  },
  {
    label: 'Vergi & Finans',
    desc: 'Planlama ve danışmanlık',
    icon: Landmark,
  },
  {
    label: 'Birleşme & Satın Alma',
    desc: 'Şirket devir ve bölünme',
    icon: GitMerge,
  },
  {
    label: 'E-Ticaret & BT Hukuku',
    desc: 'Teknokent ve bilişim',
    icon: ShoppingBag,
  },
  {
    label: 'SGK & Bordro',
    desc: 'Teşvik ve bildirim',
    icon: Receipt,
  },
];

export function HomeConsultancyBanner() {
  return (
    <ConsultancyRequestDialog
      trigger={
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          whileHover={{ y: -3 }}
          className="group relative w-full h-full cursor-pointer overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 shadow-xl shadow-emerald-900/25 ring-1 ring-white/10"
        >
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)',
              backgroundSize: '16px 16px',
            }}
          />

          <div
            aria-hidden
            className="absolute -top-20 -left-12 h-44 w-44 rounded-full bg-amber-400/20 blur-3xl"
          />
          <div
            aria-hidden
            className="absolute -bottom-20 -right-12 h-44 w-44 rounded-full bg-teal-400/25 blur-3xl"
          />

          <div className="relative z-10 flex h-full flex-col p-5">
            {/* Top row: seal + heading + CTA */}
            <div className="flex items-center gap-4">
              <div className="relative h-12 w-12 shrink-0 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 shadow-[0_6px_18px_-6px_rgba(251,191,36,0.6),inset_0_-3px_6px_rgba(146,64,14,0.35),inset_0_2px_3px_rgba(254,243,199,0.6)] flex items-center justify-center transition-transform duration-500 group-hover:rotate-[8deg] group-hover:scale-105">
                <div className="absolute inset-1 rounded-full border border-amber-200/40" />
                <Building2 className="relative h-5 w-5 text-amber-950" strokeWidth={2.25} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase text-amber-200/90">
                  <span className="inline-block h-1 w-1 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]" />
                  Kurumsal Hizmet
                </div>
                <h3 className="mt-0.5 font-serif text-[18px] md:text-[20px] leading-[1.15] tracking-tight text-emerald-50">
                  Mali müşavirliğin <span className="italic text-amber-200">üst katmanı</span>
                </h3>
                <p className="mt-0.5 text-[12px] leading-relaxed text-emerald-100/70">
                  Şirketinizin ölçeğine göre şekillenen uzman eşleşmesi; kuruluştan vergi
                  planlamasına tek bir ekiple.
                </p>
              </div>

              <span className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-300 px-3.5 py-2 text-[13px] font-semibold text-emerald-950 shadow-[0_6px_16px_-6px_rgba(251,191,36,0.7)] transition-all duration-300 group-hover:bg-amber-200">
                Talep Oluştur
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>

            {/* Services grid — 2 columns, descriptions included */}
            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-emerald-200/10 bg-emerald-950/30 p-2.5 flex-1">
              {SERVICES.map(({ label, desc, icon: Icon }) => (
                <div
                  key={label}
                  className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors duration-300 hover:bg-amber-300/10"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-300/15 ring-1 ring-amber-300/25 text-amber-200">
                    <Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12px] font-semibold leading-tight text-emerald-50/95">
                      {label}
                    </span>
                    <span className="block text-[10.5px] leading-tight text-emerald-100/55">
                      {desc}
                    </span>
                  </span>
                </div>
              ))}
            </div>

            {/* Bottom row: benefits + mobile CTA */}
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-emerald-200/10 pt-3">
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] leading-tight">
                <li className="inline-flex items-center gap-1.5 text-emerald-100/80">
                  <Clock className="h-3.5 w-3.5 text-amber-200/80" strokeWidth={2.25} />
                  Öncelikli yanıt
                </li>
                <li className="inline-flex items-center gap-1.5 text-emerald-100/80">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-200/80" strokeWidth={2.25} />
                  KVKK uyumlu
                </li>
                <li className="inline-flex items-center gap-1.5 text-emerald-100/80">
                  <Users className="h-3.5 w-3.5 text-amber-200/80" strokeWidth={2.25} />
                  Uzman ekip
                </li>
              </ul>
              <span className="sm:hidden inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-300 px-2.5 py-1 text-[11px] font-semibold text-emerald-950">
                Talep Oluştur
                <ArrowUpRight className="h-3 w-3" />
              </span>
            </div>
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-amber-200/0 transition duration-500 group-hover:ring-amber-200/20"
          />
        </motion.div>
      }
    />
  );
}
