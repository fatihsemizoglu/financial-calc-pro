import type { Config } from "tailwindcss";

export default {
  darkMode: ["class" as const],
  content: [
    "./client/src/**/*.{js,ts,jsx,tsx}",
    "./client/index.html",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // Editorial palette
        paper: "hsl(var(--color-paper) / <alpha-value>)",
        "paper-warm": "hsl(var(--color-paper-warm) / <alpha-value>)",
        "paper-deep": "hsl(var(--color-paper-deep) / <alpha-value>)",
        ink: "hsl(var(--color-ink) / <alpha-value>)",
        "ink-soft": "hsl(var(--color-ink-soft) / <alpha-value>)",
        "ink-muted": "hsl(var(--color-ink-muted) / <alpha-value>)",
        "ink-faint": "hsl(var(--color-ink-faint) / <alpha-value>)",
        oxblood: "hsl(var(--color-oxblood) / <alpha-value>)",
        "oxblood-deep": "hsl(var(--color-oxblood-deep) / <alpha-value>)",
        "oxblood-glow": "hsl(var(--color-oxblood-glow) / <alpha-value>)",
        auric: "hsl(var(--color-auric) / <alpha-value>)",
        "auric-soft": "hsl(var(--color-auric-soft) / <alpha-value>)",
        "auric-glow": "hsl(var(--color-auric-glow) / <alpha-value>)",
        verdigris: "hsl(var(--color-verdigris) / <alpha-value>)",
        "verdigris-soft": "hsl(var(--color-verdigris-soft) / <alpha-value>)",

        // Legacy palette (kept for backwards compatibility)
        void: "hsl(var(--color-void))",
        nebula: "hsl(var(--color-nebula))",
        "deep-indigo": "hsl(var(--color-deep-indigo))",
        cosmic: "hsl(var(--color-cosmic))",

        // Electric Coral Accents
        coral: {
          DEFAULT: "hsl(var(--color-coral))",
          soft: "hsl(var(--color-coral-soft))",
          glow: "hsl(var(--color-coral-glow))",
        },

        // Semantic Colors
        success: "hsl(var(--color-success))",
        warning: "hsl(var(--color-warning))",
        error: "hsl(var(--color-error))",
        info: "hsl(var(--color-info))",

        // Design System Colors
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
          border: "hsl(var(--card-border))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
          border: "hsl(var(--popover-border))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        ring: "hsl(var(--ring))",
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
      },
      fontFamily: {
        sans: ['"Manrope"', "system-ui", "-apple-system", "sans-serif"],
        display: ['"Fraunces"', "Georgia", "serif"],
        serif: ['"Fraunces"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "Menlo", "monospace"],
      },
      fontSize: {
        "display-xl": ["4.5rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "display-lg": ["3.75rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "display-md": ["3rem", { lineHeight: "1.15", letterSpacing: "-0.01em" }],
        "heading-xl": ["2.25rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        "heading-lg": ["1.875rem", { lineHeight: "1.25" }],
        "heading-md": ["1.5rem", { lineHeight: "1.3" }],
        "body-lg": ["1.125rem", { lineHeight: "1.6" }],
        "body-md": ["1rem", { lineHeight: "1.6" }],
        "body-sm": ["0.875rem", { lineHeight: "1.5", letterSpacing: "0.01em" }],
        "caption": ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.02em" }],
      },
      spacing: {
        "0": "var(--space-0)",
        "px": "var(--space-px)",
        "0.5": "var(--space-0-5)",
        "1": "var(--space-1)",
        "1.5": "var(--space-1-5)",
        "2": "var(--space-2)",
        "3": "var(--space-3)",
        "4": "var(--space-4)",
        "5": "var(--space-5)",
        "6": "var(--space-6)",
        "8": "var(--space-8)",
        "10": "var(--space-10)",
        "12": "var(--space-12)",
        "16": "var(--space-16)",
        "20": "var(--space-20)",
        "24": "var(--space-24)",
        "32": "var(--space-32)",
      },
      borderRadius: {
        "lg": "var(--radius-lg)",
        "md": "var(--radius-md)",
        "sm": "var(--radius-sm)",
        "xl": "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
        "full": "var(--radius-full)",
      },
      boxShadow: {
        "sm": "var(--shadow-sm)",
        "md": "var(--shadow-md)",
        "lg": "var(--shadow-lg)",
        "xl": "var(--shadow-xl)",
        "2xl": "var(--shadow-2xl)",
        "glow": "var(--shadow-glow)",
        "glow-lg": "var(--shadow-glow-lg)",
      },
      zIndex: {
        "bg": "var(--z-bg)",
        "far": "var(--z-far)",
        "mid": "var(--z-mid)",
        "base": "var(--z-base)",
        "content": "var(--z-content)",
        "floating": "var(--z-floating)",
        "overlay": "var(--z-overlay)",
        "modal": "var(--z-modal)",
        "priority": "var(--z-priority)",
      },
      backgroundImage: {
        "gradient-cosmic": "var(--gradient-cosmic)",
        "gradient-coral-fire": "var(--gradient-coral-fire)",
        "gradient-glass": "var(--gradient-glass)",
        "gradient-hero": "var(--gradient-hero)",
        "gradient-ink": "var(--gradient-ink)",
        "gradient-oxblood": "var(--gradient-oxblood)",
        "gradient-paper": "var(--gradient-paper)",
        "gradient-auric": "var(--gradient-auric)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "float-3d": {
          "0%, 100%": { transform: "translateY(0) rotateX(0deg)" },
          "50%": { transform: "translateY(-20px) rotateX(2deg)" },
        },
        "ambient-move": {
          "0%, 100%": { transform: "translate(-10%, -10%) rotate(0deg)" },
          "50%": { transform: "translate(10%, 10%) rotate(180deg)" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.5", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.1)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "float-3d": "float-3d 6s ease-in-out infinite",
        "float-3d-slow": "float-3d 8s ease-in-out infinite",
        "float-3d-fast": "float-3d 4s ease-in-out infinite",
        "ambient-move": "ambient-move 15s ease-in-out infinite",
        "fade-in-up": "fade-in-up 0.5s ease-out forwards",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "shimmer": "shimmer 1.5s infinite",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    require("@tailwindcss/typography"),
  ],
} satisfies Config;
