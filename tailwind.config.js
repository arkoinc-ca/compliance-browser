/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "hsl(221, 100%, 97%)",
          100: "hsl(221, 96%, 92%)",
          200: "hsl(221, 94%, 84%)",
          300: "hsl(221, 92%, 74%)",
          400: "hsl(221, 88%, 62%)",
          500: "hsl(221, 83%, 53%)",
          600: "hsl(221, 78%, 44%)",
          700: "hsl(221, 74%, 36%)",
          800: "hsl(221, 70%, 28%)",
          900: "hsl(221, 66%, 20%)",
          950: "hsl(221, 62%, 12%)",
        },
        surface: {
          DEFAULT: "hsl(225, 15%, 10%)",
          subtle: "hsl(225, 14%, 14%)",
          muted: "hsl(225, 13%, 18%)",
          border: "hsl(225, 12%, 24%)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "Fira Code", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-slow": "pulse 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
