import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface SectionHeaderProps {
  badge: string;
  badgeIcon?: LucideIcon;
  title: string;
  description: string;
  badgeColorClass: string;
  iconColorClass: string;
  titleGradientClass: string;
}

export function SectionHeader({
  badge,
  badgeIcon: Icon,
  title,
  description,
  badgeColorClass,
  iconColorClass,
  titleGradientClass,
}: SectionHeaderProps) {
  return (
    <motion.div
      className="text-center mb-10 sm:mb-12"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true, margin: '-100px' }}
    >
      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        viewport={{ once: true }}
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 mb-4 rounded-full border ${badgeColorClass}`}
      >
        {Icon && <Icon className={`h-3.5 w-3.5 ${iconColorClass}`} />}
        <span className="text-xs font-semibold tracking-wide">{badge}</span>
      </motion.div>

      {/* Title */}
      <motion.h2
        className={`text-3xl sm:text-4xl md:text-5xl font-extrabold mb-3 ${titleGradientClass}`}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        viewport={{ once: true }}
      >
        {title}
      </motion.h2>

      {/* Description */}
      <motion.p
        className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        viewport={{ once: true }}
      >
        {description}
      </motion.p>
    </motion.div>
  );
}
