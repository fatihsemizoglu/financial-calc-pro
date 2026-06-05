import { motion, useMotionValue, animate } from "framer-motion";
import { useEffect } from "react";

interface AnimatedCounterProps {
  value: number;
  currency?: "TRY" | "USD" | "EUR" | "GBP";
  decimals?: number;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
  showSign?: boolean;
}

/**
 * Animasyonlu sayı gösterici - hesaplama sonuçları için
 * Para birimi formatı ve animasyon ile sayıları gösterir
 */
export function AnimatedCounter({
  value,
  currency = "TRY",
  decimals = 2,
  duration = 1,
  className = "",
  prefix = "",
  suffix = "",
  showSign = false,
}: AnimatedCounterProps) {
  const motionValue = useMotionValue(0);
  
  const currencySymbol = currency === "TRY" ? "₺" : currency === "USD" ? "$" : currency === "EUR" ? "€" : "£";

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration: duration,
      ease: "easeOut",
    });

    return () => controls.stop();
  }, [value, duration, motionValue]);

  // Format the displayed value
  const formatValue = (val: number): string => {
    const formatted = new Intl.NumberFormat("tr-TR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(val);
    
    let result = "";
    if (showSign && val > 0) {
      result = "+";
    }
    result += formatted;
    return result;
  };

  return (
    <motion.span className={className}>
      {prefix}
      {currency === "TRY" && <span className="text-sm">{currencySymbol}</span>}
      <motion.span>
        {formatValue(value)}
      </motion.span>
      {currency !== "TRY" && <span className="text-sm ml-0.5">{currencySymbol}</span>}
      {suffix}
    </motion.span>
  );
}

/**
 * Basit animasyonlu number - animasyon olmadan
 */
export function Counter({
  value,
  currency = "TRY",
  decimals = 2,
  className = "",
  prefix = "",
  suffix = "",
  showSign = false,
}: Omit<AnimatedCounterProps, "duration">) {
  const currencySymbol = currency === "TRY" ? "₺" : currency === "USD" ? "$" : currency === "EUR" ? "€" : "£";

  const formatValue = (val: number): string => {
    const formatted = new Intl.NumberFormat("tr-TR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(val);
    
    let result = "";
    if (showSign && val > 0) {
      result = "+";
    }
    result += formatted;
    return result;
  };

  return (
    <span className={className}>
      {prefix}
      {currency === "TRY" && <span className="text-sm">{currencySymbol}</span>}
      {formatValue(value)}
      {currency !== "TRY" && <span className="text-sm ml-0.5">{currencySymbol}</span>}
      {suffix}
    </span>
  );
}
