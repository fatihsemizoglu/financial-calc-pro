import type { LucideIcon } from 'lucide-react';

interface SectionHeaderProps {
  badge: string;
  badgeIcon?: LucideIcon;
  title: string;
  description: string;
}

export function SectionHeader({ badge, badgeIcon: Icon, title, description }: SectionHeaderProps) {
  return (
    <div className="text-center mb-12 sm:mb-14">
      <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 border border-neutral-200 dark:border-neutral-800 rounded-full">
        {Icon && <Icon className="h-3.5 w-3.5 text-neutral-400" />}
        <span className="text-xs font-medium text-neutral-500 tracking-wide">{badge}</span>
      </div>
      <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-neutral-900 dark:text-white mb-3 tracking-tight">
        {title}
      </h2>
      <p className="text-base sm:text-lg text-neutral-500 dark:text-neutral-400 max-w-2xl mx-auto leading-relaxed">
        {description}
      </p>
    </div>
  );
}
