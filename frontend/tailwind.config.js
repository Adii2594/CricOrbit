/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--kb-canvas) / <alpha-value>)",
        rail: "rgb(var(--kb-rail) / <alpha-value>)",
        surface: "rgb(var(--kb-surface) / <alpha-value>)",
        elevated: "rgb(var(--kb-elevated) / <alpha-value>)",
        inset: "rgb(var(--kb-inset) / <alpha-value>)",
        line: {
          DEFAULT: "rgb(var(--kb-line) / <alpha-value>)",
          strong: "rgb(var(--kb-line-strong) / <alpha-value>)",
        },
        ink: {
          DEFAULT: "rgb(var(--kb-ink) / <alpha-value>)",
          secondary: "rgb(var(--kb-ink-secondary) / <alpha-value>)",
          muted: "rgb(var(--kb-ink-muted) / <alpha-value>)",
          subtle: "rgb(var(--kb-ink-subtle) / <alpha-value>)",
        },
        brand: {
          DEFAULT: "rgb(var(--kb-brand) / <alpha-value>)",
          bright: "rgb(var(--kb-brand-bright) / <alpha-value>)",
          ink: "rgb(var(--kb-brand-ink) / <alpha-value>)",
          text: "rgb(var(--kb-brand-text) / <alpha-value>)",
        },
        accent: {
          sky: "rgb(var(--kb-sky) / <alpha-value>)",
          gold: "rgb(var(--kb-gold) / <alpha-value>)",
          crimson: "rgb(var(--kb-crimson) / <alpha-value>)",
          violet: "rgb(var(--kb-violet) / <alpha-value>)",
        },
        // Backwards-compatible aliases mapped to adaptive tokens
        navy: {
          950: "rgb(var(--kb-canvas) / <alpha-value>)",
          900: "rgb(var(--kb-surface) / <alpha-value>)",
          850: "rgb(var(--kb-elevated) / <alpha-value>)",
          800: "rgb(var(--kb-inset) / <alpha-value>)",
          700: "rgb(var(--kb-line) / <alpha-value>)",
          600: "rgb(var(--kb-line-strong) / <alpha-value>)",
        },
        pitch: {
          400: "rgb(var(--kb-brand-text) / <alpha-value>)",
          500: "rgb(var(--kb-brand) / <alpha-value>)",
          600: "rgb(var(--kb-brand-bright) / <alpha-value>)",
          glow: "#38bdf8",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
        display: ['"Outfit"', '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        card: "var(--kb-shadow-card)",
        elevated: "var(--kb-shadow-elevated)",
        glow: "var(--kb-shadow-glow)",
      },
      animation: {
        "pulse-live": "pulseLive 1.8s ease-in-out infinite",
        "slide-in": "slideIn 0.32s cubic-bezier(0.16, 1, 0.3, 1) both",
        "flash-run": "flashRun 0.95s ease-out",
        "fade-up": "fadeUp 0.38s cubic-bezier(0.16, 1, 0.3, 1) both",
        "radar-ping": "radarPing 2.2s cubic-bezier(0, 0, 0.2, 1) infinite",
      },
      keyframes: {
        pulseLive: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.42", transform: "scale(1.2)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        flashRun: {
          "0%": { boxShadow: "inset 0 0 0 2px rgb(var(--kb-brand) / 0.55), 0 0 36px -8px rgb(var(--kb-brand) / 0.35)" },
          "100%": { boxShadow: "inset 0 0 0 0 transparent, 0 0 0 0 transparent" },
        },
        radarPing: {
          "0%": { transform: "scale(0.8)", opacity: "0.85" },
          "75%, 100%": { transform: "scale(2.1)", opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};
