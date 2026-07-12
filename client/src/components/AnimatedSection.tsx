import React from 'react';
import { motion } from 'framer-motion';
import {
  containerVariants,
  fadeInVariants,
  slideInVariants,
  scaleInVariants,
} from '@/lib/animations';

interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  animationType?: 'fade' | 'slide' | 'scale' | 'container';
  direction?: 'up' | 'down' | 'left' | 'right';
  delay?: number;
  duration?: number;
  staggerChildren?: boolean;
  staggerDelay?: number;
}

export const AnimatedSection: React.FC<AnimatedSectionProps> = ({
  children,
  className = '',
  animationType = 'fade',
  direction = 'up',
  delay = 0,
  duration = 0.5,
  staggerChildren = false,
  staggerDelay = 0.1,
}) => {
  const getVariants = () => {
    switch (animationType) {
      case 'container':
        return {
          ...containerVariants,
          visible: {
            ...containerVariants.visible,
            transition: {
              ...containerVariants.visible.transition,
              delayChildren: delay,
              staggerChildren: staggerChildren ? staggerDelay : 0,
            },
          },
        };
      case 'slide':
        return {
          ...slideInVariants,
          hidden: {
            ...slideInVariants.hidden,
            x: direction === 'left' ? -20 : direction === 'right' ? 20 : 0,
            y: direction === 'up' ? 20 : direction === 'down' ? -20 : 0,
          },
          visible: {
            ...slideInVariants.visible,
            x: direction === 'left' ? -20 : direction === 'right' ? 20 : 0,
            y: direction === 'up' ? 20 : direction === 'down' ? -20 : 0,
            transition: {
              ...slideInVariants.visible.transition,
              duration,
              delay,
            },
          },
        };
      case 'scale':
        return {
          ...scaleInVariants,
          hidden: {
            ...scaleInVariants.hidden,
            scale: 0.95,
          },
          visible: {
            ...scaleInVariants.visible,
            scale: 1,
            transition: {
              ...scaleInVariants.visible.transition,
              duration,
              delay,
            },
          },
        };
      case 'fade':
      default:
        return {
          ...fadeInVariants,
          hidden: {
            ...fadeInVariants.hidden,
            y: direction === 'up' ? 20 : direction === 'down' ? -20 : 0,
          },
          visible: {
            ...fadeInVariants.visible,
            y: direction === 'up' ? 20 : direction === 'down' ? -20 : 0,
            transition: {
              ...fadeInVariants.visible.transition,
              duration,
              delay,
            },
          },
        };
    }
  };

  return (
    <motion.div
      className={className}
      variants={getVariants()}
      initial="hidden"
      animate="visible"
      transition={{
        duration,
        delay,
        type: 'spring',
        damping: 12,
        stiffness: 100,
      }}
    >
      {children}
    </motion.div>
  );
};

interface StaggeredListProps {
  children: React.ReactNode[];
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right';
  delay?: number;
  duration?: number;
  staggerDelay?: number;
  itemClassName?: string;
}

export const StaggeredList: React.FC<StaggeredListProps> = ({
  children,
  className = '',
  direction = 'up',
  delay = 0,
  duration = 0.5,
  staggerDelay = 0.1,
  itemClassName = '',
}) => {
  const itemVariants = {
    hidden: {
      opacity: 0,
      y: direction === 'up' ? 20 : direction === 'down' ? -20 : 0,
      x: direction === 'left' ? 20 : direction === 'right' ? -20 : 0,
    },
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      transition: {
        type: 'spring',
        damping: 12,
        stiffness: 100,
        duration,
      },
    },
  };

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: delay,
          },
        },
      }}
      initial="hidden"
      animate="visible"
    >
      {children.map((child, index) => (
        <motion.div
          key={index}
          className={itemClassName}
          variants={itemVariants}
          transition={{
            delay: delay + index * staggerDelay,
            type: 'spring',
            damping: 12,
            stiffness: 100,
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};

interface AnimatedGridProps {
  children: React.ReactNode[];
  className?: string;
  columns?: number;
  gap?: string;
  direction?: 'up' | 'down' | 'left' | 'right';
  delay?: number;
  duration?: number;
  staggerDelay?: number;
  itemClassName?: string;
}

export const AnimatedGrid: React.FC<AnimatedGridProps> = ({
  children,
  className = '',
  columns = 3,
  gap = 'gap-6',
  direction = 'up',
  delay = 0,
  duration = 0.5,
  staggerDelay = 0.1,
  itemClassName = '',
}) => {
  const gridClasses = `grid ${gap} ${
    columns === 1
      ? 'grid-cols-1'
      : columns === 2
        ? 'grid-cols-1 md:grid-cols-2'
        : columns === 3
          ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          : columns === 4
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
  }`;

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: direction === 'up' ? 20 : direction === 'down' ? -20 : 0,
      x: direction === 'left' ? 20 : direction === 'right' ? -20 : 0,
    },
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      transition: {
        type: 'spring',
        damping: 12,
        stiffness: 100,
        duration,
      },
    },
  };

  return (
    <motion.div
      className={`${gridClasses} ${className}`}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: delay,
          },
        },
      }}
      initial="hidden"
      animate="visible"
    >
      {children.map((child, index) => (
        <motion.div
          key={index}
          className={itemClassName}
          variants={itemVariants}
          transition={{
            delay: delay + index * staggerDelay,
            type: 'spring',
            damping: 12,
            stiffness: 100,
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};

interface ParallaxSectionProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  delay?: number;
  duration?: number;
}

export const ParallaxSection: React.FC<ParallaxSectionProps> = ({
  children,
  className = '',
  intensity = 10,
  direction = 'up',
  delay = 0,
  duration = 0.5,
}) => {
  const parallaxVariants = {
    rest: {
      y: 0,
      x: 0,
    },
    hover: {
      y: direction === 'up' ? -intensity : direction === 'down' ? intensity : 0,
      x: direction === 'left' ? -intensity : direction === 'right' ? intensity : 0,
    },
  };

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
      variants={parallaxVariants}
      whileHover="hover"
      whileTap="tap"
    >
      {children}
    </motion.div>
  );
};

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'left' | 'right' | 'top' | 'bottom';
  delay?: number;
  duration?: number;
}

export const RevealSection: React.FC<RevealSectionProps> = ({
  children,
  className = '',
  direction = 'left',
  delay = 0,
  duration = 0.8,
}) => {
  const getClipPath = () => {
    switch (direction) {
      case 'left':
        return 'inset(0 100% 0 0)';
      case 'right':
        return 'inset(0 0 0 100%)';
      case 'top':
        return 'inset(100% 0 0 0)';
      case 'bottom':
        return 'inset(0 0 100% 0)';
      default:
        return 'inset(0 100% 0 0)';
    }
  };

  const getRevealClipPath = () => {
    return 'inset(0 0 0 0)';
  };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, clipPath: getClipPath() }}
      animate={{
        opacity: 1,
        clipPath: getRevealClipPath(),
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
