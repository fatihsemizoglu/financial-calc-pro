import React from 'react';
import { motion } from 'framer-motion';
import { cardVariants } from '@/lib/animations';

interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  hoverable?: boolean;
  onClick?: () => void;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.5,
  hoverable = true,
  onClick,
}) => {
  return (
    <motion.div
      className={`group ${className}`}
      variants={hoverable ? cardVariants : undefined}
      initial="rest"
      whileHover={hoverable ? 'hover' : undefined}
      whileTap={hoverable ? 'tap' : undefined}
      transition={{
        duration,
        delay,
        type: 'spring',
        damping: 12,
        stiffness: 100,
      }}
      onClick={onClick}
      style={{
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {children}
    </motion.div>
  );
};

interface FloatingCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  floatDuration?: number;
}

export const FloatingCard: React.FC<FloatingCardProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.5,
  floatDuration = 4,
}) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: 1,
        y: [0, -5, 5, -5, 0],
        transition: {
          opacity: { duration, delay },
          y: { duration: floatDuration, repeat: Infinity, ease: 'easeInOut', delay },
        },
      }}
    >
      {children}
    </motion.div>
  );
};

interface StaggeredCardProps {
  children: React.ReactNode;
  className?: string;
  index?: number;
  staggerDelay?: number;
}

export const StaggeredCard: React.FC<StaggeredCardProps> = ({
  children,
  className = '',
  index = 0,
  staggerDelay = 0.1,
}) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.5,
          delay: index * staggerDelay,
          type: 'spring',
          damping: 12,
          stiffness: 100,
        },
      }}
    >
      {children}
    </motion.div>
  );
};

interface PulseCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  pulseDuration?: number;
}

export const PulseCard: React.FC<PulseCardProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.5,
  pulseDuration = 2,
}) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{
        opacity: 1,
        scale: [1, 1.05, 1],
        transition: {
          opacity: { duration, delay },
          scale: { duration: pulseDuration, repeat: Infinity, ease: 'easeInOut', delay },
        },
      }}
    >
      {children}
    </motion.div>
  );
};

interface RevealCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}

export const RevealCard: React.FC<RevealCardProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.8,
}) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
      animate={{
        opacity: 1,
        clipPath: 'inset(0 0 0 0)',
        transition: {
          duration,
          delay,
          ease: 'easeOut',
        },
      }}
    >
      {children}
    </motion.div>
  );
};

interface ParallaxCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  parallaxIntensity?: number;
}

export const ParallaxCard: React.FC<ParallaxCardProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.5,
  parallaxIntensity = 10,
}) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: {
          duration,
          delay,
          type: 'spring',
          damping: 12,
          stiffness: 100,
        },
      }}
      variants={{
        rest: { y: 0 },
        hover: { y: -parallaxIntensity },
      }}
      whileHover="hover"
      whileTap="tap"
    >
      {children}
    </motion.div>
  );
};
