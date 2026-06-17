import { Variants } from 'framer-motion';

export const heroFadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

export const heroStaggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

export const heroStaggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

export const searchBarVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

export const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: -10, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.2, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.95,
    transition: { duration: 0.15, ease: 'easeIn' },
  },
};

export const floatingIconVariants: Variants = {
  rest: { y: 0, scale: 1 },
  hover: {
    y: -10,
    scale: 1.1,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

export const pulseRingVariants: Variants = {
  pulse: {
    scale: [1, 1.2, 1],
    opacity: [0.3, 0.1, 0.3],
    transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
  },
};

export const voiceWaveformVariants: Variants = {
  idle: { height: 8 },
  listening: (i: number) => ({
    height: [8, 32, 12, 28, 8],
    transition: {
      duration: 0.5,
      repeat: Infinity,
      delay: i * 0.07,
      ease: 'easeInOut',
    },
  }),
};

export const meshGradientVariants: Variants = {
  animate: {
    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
    transition: {
      duration: 25,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

export const parallaxRingVariants: (x: number, y: number) => Variants = (factor) => ({
  animate: {
    x: [0, factor, -factor, 0],
    y: [0, -factor, factor, 0],
    transition: {
      duration: 20,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
});

export const cardHoverVariants: Variants = {
  rest: {
    y: 0,
    scale: 1,
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  },
  hover: {
    y: -5,
    scale: 1.02,
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

export const resultItemVariants: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.05, duration: 0.3 },
  }),
};

export const shimmerVariants: Variants = {
  animate: {
    backgroundPosition: ['200% 0', '-200% 0'],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};
