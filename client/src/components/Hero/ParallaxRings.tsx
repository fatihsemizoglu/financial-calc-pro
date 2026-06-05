import { motion } from "framer-motion";
import { useMouseMove } from "@/hooks/useMouseMove";

export function ParallaxRings() {
  const { x, y } = useMouseMove(20);
  
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Outer ring - slow movement */}
      <motion.div
        className="absolute top-1/2 left-1/2 w-[900px] h-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-400/10"
        style={{
          transform: `translate(-50%, -50%) translate(${x * -8}px, ${y * -8}px)`,
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
      />
      
      {/* Second ring */}
      <motion.div
        className="absolute top-1/2 left-1/2 w-[750px] h-[750px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/12"
        style={{
          transform: `translate(-50%, -50%) translate(${x * -12}px, ${y * -12}px)`,
        }}
        animate={{ rotate: -360 }}
        transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
      />
      
      {/* Middle ring - medium speed */}
      <motion.div
        className="absolute top-1/2 left-1/2 w-[600px] h-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-sky-400/15"
        style={{
          transform: `translate(-50%, -50%) translate(${x * -15}px, ${y * -15}px)`,
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
      />
      
      {/* Inner ring - fast movement */}
      <motion.div
        className="absolute top-1/2 left-1/2 w-[450px] h-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-400/20"
        style={{
          transform: `translate(-50%, -50%) translate(${x * -25}px, ${y * -25}px)`,
        }}
        animate={{ rotate: -360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      />
      
      {/* Center ring - very fast */}
      <motion.div
        className="absolute top-1/2 left-1/2 w-[280px] h-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-indigo-400/25"
        style={{
          transform: `translate(-50%, -50%) translate(${x * -40}px, ${y * -40}px)`,
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      />
      
      {/* Decorative dots with blue theme */}
      {[...Array(12)].map((_, i) => {
        const colors = ['bg-blue-400/40', 'bg-cyan-400/40', 'bg-sky-400/40'];
        
        return (
          <motion.div
            key={i}
            className={`absolute w-2 h-2 ${colors[i % 3]} rounded-full`}
            style={{
              top: '50%',
              left: '50%',
              marginLeft: -4,
              marginTop: -4,
            }}
            animate={{
              rotate: [0, 360],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 15 + i * 2,
              repeat: Infinity,
              ease: "linear",
              delay: i * 0.3,
            }}
          />
        );
      })}

      {/* Floating currency symbols */}
      {['$', '₺', '€', '£'].map((symbol, i) => (
        <motion.div
          key={symbol}
          className="absolute text-4xl font-bold text-blue-400/10 select-none"
          style={{
            top: `${20 + i * 20}%`,
            left: `${15 + i * 20}%`,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.05, 0.15, 0.05],
          }}
          transition={{
            duration: 4 + i,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.5,
          }}
        >
          {symbol}
        </motion.div>
      ))}
    </div>
  );
}
