/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#09090b",
          secondary: "#0e0e12",
          card: "#131318",
          hover: "#1b1b22",
        },
        purple: {
          DEFAULT: "#10b981",
          light: "#34d399",
          dark: "#059669",
        },
        cyan: "#38bdf8",
        pink: "#f43f5e",
        green: "#22c55e",
        orange: "#f59e0b",
      },
      borderRadius: {
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glow': '0 0 36px rgba(16,185,129,0.16)',
        'card': '0 8px 32px rgba(0,0,0,0.45)',
      }
    },
  },
  plugins: [],
}
