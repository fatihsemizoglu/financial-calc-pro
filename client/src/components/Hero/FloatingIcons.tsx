import { motion, useSpring, useTransform } from 'framer-motion';
import {
  Calculator,
  TrendingUp,
  Percent,
  DollarSign,
  PiggyBank,
  BarChart3,
  CreditCard,
  Coins,
} from 'lucide-react';

interface FloatingIconProps {
  icon: React.ComponentType<any>;
  x: number;
  y: number;
  delay: number;
  size: number;
  gradient: string;
  shadowColor: string;
}

const icons: FloatingIconProps[] = [
  {
    icon: Calculator,
    x: 5,
    y: 12,
    delay: 0,
    size: 72,
    gradient: 'from-blue-400 to-indigo-500',
    shadowColor: 'shadow-blue-500/40',
  },
  {
    icon: TrendingUp,
    x: 88,
    y: 18,
    delay: 0.2,
    size: 64,
    gradient: 'from-cyan-400 to-sky-500',
    shadowColor: 'shadow-cyan-500/40',
  },
  {
    icon: Percent,
    x: 12,
    y: 75,
    delay: 0.4,
    size: 68,
    gradient: 'from-violet-400 to-purple-500',
    shadowColor: 'shadow-violet-500/40',
  },
  {
    icon: DollarSign,
    x: 82,
    y: 70,
    delay: 0.6,
    size: 56,
    gradient: 'from-sky-400 to-blue-500',
    shadowColor: 'shadow-sky-500/40',
  },
  {
    icon: PiggyBank,
    x: 3,
    y: 42,
    delay: 0.8,
    size: 60,
    gradient: 'from-indigo-400 to-violet-500',
    shadowColor: 'shadow-indigo-500/40',
  },
  {
    icon: BarChart3,
    x: 90,
    y: 45,
    delay: 1,
    size: 52,
    gradient: 'from-blue-400 to-cyan-500',
    shadowColor: 'shadow-blue-500/40',
  },
  {
    icon: CreditCard,
    x: 20,
    y: 55,
    delay: 1.2,
    size: 48,
    gradient: 'from-sky-400 to-indigo-500',
    shadowColor: 'shadow-sky-500/40',
  },
  {
    icon: Coins,
    x: 75,
    y: 35,
    delay: 1.4,
    size: 54,
    gradient: 'from-cyan-400 to-blue-500',
    shadowColor: 'shadow-cyan-500/40',
  },
];

export function FloatingIcons() {
  return (
    <div className="absolute inset-0 pointer-events-none hidden lg:block">
      {icons.map((item, index) => (
        <FloatingIcon key={index} {...item} />
      ))}
    </div>
  );
}

function FloatingIcon({ icon: Icon, x, y, delay, size, gradient, shadowColor }: FloatingIconProps) {
  const springConfig = { damping: 50, stiffness: 100 };
  const xSpring = useSpring(0, springConfig);
  const ySpring = useSpring(0, springConfig);

  const rotateX = useTransform(ySpring, [-100, 100], [15, -15]);
  const rotateY = useTransform(xSpring, [-100, 100], [-15, 15]);
  const scale = useTransform(xSpring, [-100, 100], [0.9, 1.1]);

  return (
    <motion.div
      className={`absolute rounded-2xl flex items-center justify-center cursor-pointer bg-gradient-to-br ${gradient} ${shadowColor} shadow-xl`}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        rotateX,
        rotateY,
        scale,
        x: xSpring,
        y: ySpring,
        transformStyle: 'preserve-3d',
        perspective: 1000,
      }}
      initial={{ opacity: 0, scale: 0, rotate: -20 }}
      animate={{
        opacity: 0.9,
        scale: 1,
        y: [0, -15, 0],
      }}
      transition={{
        duration: 0.6,
        delay,
        y: {
          duration: 4 + delay,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: delay,
        },
      }}
      whileHover={{
        opacity: 1,
        scale: 1.2,
        zIndex: 10,
        boxShadow: `0 25px 50px -12px rgba(0, 0, 0, 0.5)`,
      }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        xSpring.set(e.clientX - centerX);
        ySpring.set(e.clientY - centerY);
      }}
      onMouseLeave={() => {
        xSpring.set(0);
        ySpring.set(0);
      }}
    >
      {/* Inner glow */}
      <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-50" />

      {/* Icon */}
      <Icon className="h-1/2 w-1/2 text-white relative z-10" />

      {/* Shine effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/30 via-transparent to-transparent" />
    </motion.div>
  );
}
