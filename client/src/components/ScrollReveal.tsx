import { motion, useReducedMotion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * ScrollReveal
 *
 * Bölümler viewport'a girdiğinde yumuşak animasyonlarla görünür.
 * Framer Motion `whileInView` + `viewport={{ once: true }}` kullanır —
 * her bölüm ekrana geldiğinde bir kez animasyon alır.
 *
 * Desteklenen animasyon tipleri:
 * - fade-up (varsayılan): opacity + yukarı kayma
 * - fade-in: sadece opacity
 * - slide-left: soldan kayma
 * - slide-right: sağdan kayma
 * - scale: ölçek + fade
 * - blur: blur + fade
 *
 * prefers-reduced-motion: animasyon atlanır, içerik direkt görünür.
 */

type RevealType = 'fade-up' | 'fade-in' | 'slide-left' | 'slide-right' | 'scale' | 'blur';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  /** Animasyon tipi */
  type?: RevealType;
  /** Gecikme (saniye) */
  delay?: number;
  /** Animasyon süresi (saniye) */
  duration?: number;
  /** Stagger children (alt elemanlar sırayla) */
  stagger?: boolean;
  /** Stagger aralığı (saniye) */
  staggerDelay?: number;
  /** Viewport margin (IntersectionObserver rootMargin) */
  margin?: string;
}

export function ScrollReveal({
  children,
  className = '',
  type = 'fade-up',
  delay = 0,
  duration = 0.5,
  stagger = false,
  staggerDelay = 0.1,
  margin = '-50px 0px',
}: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  // Reduced motion: hiç animasyon yok, direkt görünür
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const getVariants = (): Variants => {
    const transitionBase = {
      staggerChildren: stagger ? staggerDelay : 0,
      delayChildren: delay,
    };

    switch (type) {
      case 'fade-in':
        return {
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { ...transitionBase, duration, delay },
          },
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: 40 },
          visible: {
            opacity: 1,
            x: 0,
            transition: { ...transitionBase, duration, delay, ease: [0.22, 1, 0.36, 1] },
          },
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: -40 },
          visible: {
            opacity: 1,
            x: 0,
            transition: { ...transitionBase, duration, delay, ease: [0.22, 1, 0.36, 1] },
          },
        };
      case 'scale':
        return {
          hidden: { opacity: 0, scale: 0.92 },
          visible: {
            opacity: 1,
            scale: 1,
            transition: { ...transitionBase, duration, delay, ease: [0.22, 1, 0.36, 1] },
          },
        };
      case 'blur':
        return {
          hidden: { opacity: 0, filter: 'blur(8px)' },
          visible: {
            opacity: 1,
            filter: 'blur(0px)',
            transition: { ...transitionBase, duration, delay, ease: 'easeOut' },
          },
        };
      case 'fade-up':
      default:
        return {
          hidden: { opacity: 0, y: 24 },
          visible: {
            opacity: 1,
            y: 0,
            transition: { ...transitionBase, duration, delay, ease: [0.22, 1, 0.36, 1] },
          },
        };
    }
  };

  return (
    <motion.div
      className={className}
      variants={getVariants()}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin }}
    >
      {children}
    </motion.div>
  );
}

/**
 * ScrollRevealItem
 *
 * ScrollReveal ile stagger children kullanıldığında her alt eleman
 * için wrapper. `variants` ile parent'dan gelen stagger'i miras alır.
 */
interface ScrollRevealItemProps {
  children: ReactNode;
  className?: string;
  type?: RevealType;
}

export function ScrollRevealItem({
  children,
  className = '',
  type = 'fade-up',
}: ScrollRevealItemProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const getItemVariants = (): Variants => {
    switch (type) {
      case 'fade-in':
        return {
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 0.4 } },
        };
      case 'slide-left':
        return {
          hidden: { opacity: 0, x: 40 },
          visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
        };
      case 'slide-right':
        return {
          hidden: { opacity: 0, x: -40 },
          visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
        };
      case 'scale':
        return {
          hidden: { opacity: 0, scale: 0.92 },
          visible: {
            opacity: 1,
            scale: 1,
            transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
          },
        };
      case 'blur':
        return {
          hidden: { opacity: 0, filter: 'blur(8px)' },
          visible: {
            opacity: 1,
            filter: 'blur(0px)',
            transition: { duration: 0.5, ease: 'easeOut' },
          },
        };
      case 'fade-up':
      default:
        return {
          hidden: { opacity: 0, y: 24 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
        };
    }
  };

  return (
    <motion.div className={className} variants={getItemVariants()}>
      {children}
    </motion.div>
  );
}
