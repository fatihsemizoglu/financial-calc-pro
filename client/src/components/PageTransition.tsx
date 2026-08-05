import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * PageTransition
 *
 * Route değişiminde içerik yumuşak bir fade + slide animasyonu ile
 * belirir. wouter `Route` component'leriyle kullanılır.
 *
 * - prefers-reduced-motion: sadece opacity (fade) kullanır, slide yok
 * - Animasyon süresi: 0.4s (sade ve profesyonel)
 * - Easing: custom cubic-bezier [0.22, 1, 0.36, 1] (easeOutExpo benzeri)
 */
interface PageTransitionProps {
  children: ReactNode;
  /** Sayfa değişim key'i (genellikle location path) */
  pageKey?: string;
}

export function PageTransition({ children, pageKey }: PageTransitionProps) {
  const prefersReducedMotion = useReducedMotion();

  const variants = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
      };

  return (
    <motion.div
      key={pageKey}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={variants}
      transition={{
        duration: prefersReducedMotion ? 0.2 : 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
