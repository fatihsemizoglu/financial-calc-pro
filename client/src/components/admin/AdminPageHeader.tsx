import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export type AdminPageHeaderTheme =
  | 'teal'
  | 'violet'
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'purple'
  | 'cyan';

interface ThemeTokens {
  gradient: string;
  titleText: string;
  glow1: string;
  glow2: string;
  chipIcon: string;
  buttonHover: string;
  buttonText: string;
}

const THEMES: Record<AdminPageHeaderTheme, ThemeTokens> = {
  teal: {
    gradient: 'from-emerald-900 via-teal-900 to-cyan-900',
    titleText: 'from-white via-teal-200 to-cyan-200',
    glow1: 'from-emerald-500/30',
    glow2: 'from-teal-500/20',
    chipIcon: 'text-green-400',
    buttonHover: 'hover:bg-emerald-50',
    buttonText: 'text-emerald-900',
  },
  violet: {
    gradient: 'from-indigo-900 via-purple-900 to-violet-900',
    titleText: 'from-white via-purple-200 to-indigo-200',
    glow1: 'from-purple-500/30',
    glow2: 'from-indigo-500/20',
    chipIcon: 'text-purple-300',
    buttonHover: 'hover:bg-purple-50',
    buttonText: 'text-purple-900',
  },
  blue: {
    gradient: 'from-slate-900 via-blue-950 to-indigo-900',
    titleText: 'from-white via-blue-200 to-cyan-200',
    glow1: 'from-blue-500/30',
    glow2: 'from-cyan-500/20',
    chipIcon: 'text-blue-300',
    buttonHover: 'hover:bg-blue-50',
    buttonText: 'text-blue-900',
  },
  emerald: {
    gradient: 'from-emerald-900 via-green-900 to-teal-900',
    titleText: 'from-white via-emerald-200 to-green-200',
    glow1: 'from-emerald-500/30',
    glow2: 'from-green-500/20',
    chipIcon: 'text-emerald-300',
    buttonHover: 'hover:bg-emerald-50',
    buttonText: 'text-emerald-900',
  },
  amber: {
    gradient: 'from-amber-950 via-orange-900 to-stone-900',
    titleText: 'from-white via-amber-200 to-orange-200',
    glow1: 'from-amber-500/30',
    glow2: 'from-orange-500/20',
    chipIcon: 'text-amber-300',
    buttonHover: 'hover:bg-amber-50',
    buttonText: 'text-amber-900',
  },
  rose: {
    gradient: 'from-rose-950 via-red-950 to-slate-900',
    titleText: 'from-white via-rose-200 to-red-200',
    glow1: 'from-rose-500/30',
    glow2: 'from-red-500/20',
    chipIcon: 'text-rose-300',
    buttonHover: 'hover:bg-rose-50',
    buttonText: 'text-rose-900',
  },
  purple: {
    gradient: 'from-slate-900 via-purple-950 to-slate-900',
    titleText: 'from-white via-purple-200 to-blue-200',
    glow1: 'from-purple-500/30',
    glow2: 'from-blue-500/20',
    chipIcon: 'text-purple-300',
    buttonHover: 'hover:bg-purple-50',
    buttonText: 'text-purple-900',
  },
  cyan: {
    gradient: 'from-cyan-950 via-sky-900 to-blue-950',
    titleText: 'from-white via-cyan-200 to-sky-200',
    glow1: 'from-cyan-500/30',
    glow2: 'from-sky-500/20',
    chipIcon: 'text-cyan-300',
    buttonHover: 'hover:bg-cyan-50',
    buttonText: 'text-cyan-900',
  },
};

export interface AdminPageHeaderChip {
  icon?: LucideIcon;
  label: ReactNode;
}

interface AdminPageHeaderProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  badge?: ReactNode;
  theme?: AdminPageHeaderTheme;
  chips?: AdminPageHeaderChip[];
  actions?: ReactNode;
}

/**
 * Admin sayfaları için ortak hero başlık bileşeni.
 * Dashboard / Kategoriler sayfalarındaki koyu gradyan tasarım dilini yansıtır.
 */
export function AdminPageHeader({
  icon: Icon,
  title,
  description,
  badge,
  theme = 'violet',
  chips = [],
  actions,
}: AdminPageHeaderProps) {
  const t = THEMES[theme];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${t.gradient} p-4 text-white sm:rounded-3xl sm:p-8`}
    >
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NiwwLjA1KSIvPjwvc3ZnPg==')] opacity-50"></div>
      <div
        className={`absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-br ${t.glow1} to-transparent rounded-full blur-3xl animate-pulse sm:w-[400px] sm:h-[400px]`}
      ></div>
      <div
        className={`absolute bottom-0 left-0 w-[200px] h-[200px] bg-gradient-to-tr ${t.glow2} to-transparent rounded-full blur-3xl sm:w-[300px] sm:h-[300px]`}
      ></div>

      <div className="relative">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center md:gap-6">
          <div className="flex items-start gap-3 sm:items-center sm:gap-5">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-xl sm:p-4"
            >
              <Icon className="h-7 w-7 text-white sm:h-9 sm:w-9" />
            </motion.div>
            <div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <h1
                  className={`bg-gradient-to-r ${t.titleText} bg-clip-text text-2xl font-bold leading-tight text-transparent sm:text-3xl`}
                >
                  {title}
                </h1>
                {badge}
              </div>
              {description && (
                <p className="mt-1 text-sm text-white/70 sm:text-base">{description}</p>
              )}
            </div>
          </div>

          {(chips.length > 0 || actions) && (
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              {chips.map((chip, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 backdrop-blur-xl sm:px-4"
                >
                  {chip.icon && <chip.icon className={`h-4 w-4 ${t.chipIcon}`} />}
                  <span className="text-sm font-medium text-white/90">{chip.label}</span>
                </div>
              ))}
              {actions}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Hero header içindeki beyaz aksiyon butonu için yardımcı sınıflar.
 */
export function adminHeaderButtonClass(theme: AdminPageHeaderTheme): string {
  const t = THEMES[theme];
  return `bg-white shadow-lg ${t.buttonText} ${t.buttonHover}`;
}
