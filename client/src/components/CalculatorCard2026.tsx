import { motion } from "framer-motion";
import { LucideIcon, ArrowRight } from "lucide-react";

interface CalculatorCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  category: string;
  onClick?: () => void;
  index: number;
}

export function CalculatorCard2026({
  icon: Icon,
  title,
  description,
  category,
  onClick,
  index,
}: CalculatorCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{
        y: -8,
        boxShadow: "0 25px 50px -12px rgba(255, 107, 107, 0.25)",
      }}
      onClick={onClick}
      className="group relative glass-medium rounded-2xl p-6 cursor-pointer overflow-hidden"
    >
      {/* Ambient Glow Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div
          className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl"
          style={{
            background: "linear-gradient(135deg, hsl(0 100% 67% / 0.3), hsl(238 60% 50% / 0.3))",
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Icon Container */}
        <motion.div
          whileHover={{ scale: 1.1, rotate: 5 }}
          className="inline-flex p-3 rounded-xl bg-gradient-coral-fire/20 mb-4 group-hover:bg-gradient-coral-fire/30 transition-colors"
        >
          <Icon className="w-6 h-6 text-coral" />
        </motion.div>

        {/* Category Badge */}
        <div className="inline-flex items-center px-2 py-1 rounded-full bg-white/5 text-xs text-muted-foreground mb-3">
          {category}
        </div>

        {/* Title */}
        <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-coral-soft transition-colors">
          {title}
        </h3>

        {/* Description */}
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {description}
        </p>

        {/* Arrow Indicator */}
        <motion.div
          initial={{ x: 0 }}
          whileHover={{ x: 5 }}
          className="flex items-center text-coral text-sm font-medium"
        >
          Use Calculator
          <ArrowRight className="w-4 h-4 ml-1" />
        </motion.div>
      </div>

      {/* Border Gradient on Hover */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
        <div
          className="absolute inset-0 rounded-2xl border-2 border-transparent"
          style={{
            background: "linear-gradient(135deg, hsl(0 100% 67%), hsl(238 60% 50%)) border-box",
            mask: "linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)",
            maskComposite: "exclude",
            WebkitMaskComposite: "xor",
          }}
        />
      </div>
    </motion.div>
  );
}

// Featured Calculator Card with Bento Grid Style
interface FeaturedCardProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  stats: { label: string; value: string; trend?: "up" | "down" | "neutral" };
  onClick?: () => void;
  className?: string;
}

export function FeaturedCalculatorCard({
  icon: Icon,
  title,
  subtitle,
  stats,
  onClick,
  className = "",
}: FeaturedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{
        scale: 1.02,
        boxShadow: "0 25px 50px -12px rgba(255, 107, 107, 0.35)",
      }}
      onClick={onClick}
      className={`group relative glass-strong rounded-3xl p-8 cursor-pointer overflow-hidden ${className}`}
    >
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-hero opacity-50" />

      {/* Floating Shapes */}
      <motion.div
        animate={{
          rotate: [0, 360],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -top-10 -right-10 w-32 h-32 rounded-full border border-slate-200"
      />

      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-6">
          <motion.div
            whileHover={{ scale: 1.1, rotate: -5 }}
            className="p-4 rounded-2xl bg-gradient-coral-fire/30"
          >
            <Icon className="w-8 h-8 text-coral" />
          </motion.div>
          <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-success/20 text-success text-xs font-medium">
            <TrendingUpIcon className="w-3 h-3" />
            Popular
          </div>
        </div>

        <h3 className="text-2xl font-bold text-foreground mb-1">{title}</h3>
        <p className="text-muted-foreground mb-6">{subtitle}</p>

        {/* Stats */}
        <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              {stats.label}
            </p>
            <p className="text-xl font-bold text-foreground">{stats.value}</p>
          </div>
          {stats.trend && (
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-sm font-medium ${
                stats.trend === "up"
                  ? "bg-success/20 text-success"
                  : stats.trend === "down"
                  ? "bg-error/20 text-error"
                  : "bg-muted/20 text-muted-foreground"
              }`}
            >
              {stats.trend === "up" && "↑"}
              {stats.trend === "down" && "↓"}
              {stats.trend === "neutral" && "→"}
            </div>
          )}
        </div>

        {/* CTA */}
        <motion.button
          whileHover={{ x: 5 }}
          className="flex items-center gap-2 mt-6 text-coral font-medium group/cta"
        >
          Calculate Now
          <ArrowRight className="w-4 h-4 group-hover/cta:translate-x-1 transition-transform" />
        </motion.button>
      </div>
    </motion.div>
  );
}

function TrendingUpIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
      />
    </svg>
  );
}
