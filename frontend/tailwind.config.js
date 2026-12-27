/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        slate: {50:'#06233b',100:'#0b2f4a',200:'#163f5c',300:'#274e6b',400:'#456a85',500:'#5d7f98',600:'#8aa9bf'},
        sky: {200:'#075985',300:'#075985',400:'#0369a1'},
        cyan: {200:'#155e75',300:'#155e75',400:'#0e7490'},
        amber: {200:'#92400e',300:'#92400e',400:'#b45309'},
        rose: {200:'#9f1239',300:'#9f1239',400:'#be123c'},
        emerald: {200:'#065f46',300:'#065f46',400:'#047857'},
        blue: {700:'#7cc4ea',800:'#a9d8f2',900:'#bfe3f7',950:'#e3f4fd'},
        navy: {
          950: "#eaf7fe",
          900: "#ffffff",
          850: "#f4fbff",
          800: "#e1f3fd",
          700: "#b9ddf3",
          600: "#93c9ea",
        },
        pitch: {
          400: "#047857",
          500: "#10b981",
          600: "#059669",
          glow: "#00d97e",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      animation: {
        "pulse-live": "pulseLive 1.8s ease-in-out infinite",
        "slide-in": "slideIn 0.35s ease-out both",
        "flash-run": "flashRun 0.9s ease-out",
      },
      keyframes: {
        pulseLive: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.45", transform: "scale(1.18)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateY(-10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        flashRun: {
          "0%": { backgroundColor: "rgba(16, 185, 129, 0.3)" },
          "100%": { backgroundColor: "transparent" },
        },
      },
    },
  },
  plugins: [],
};
