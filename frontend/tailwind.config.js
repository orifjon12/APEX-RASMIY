/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Asosiy rang sxemasi: to'q ko'k + oq
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6", // urg'u rangi
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a", // asosiy to'q ko'k
          950: "#172554",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        // Mega-menyu ochilishi: yumshoq fade + pastga siljish
        mega: {
          from: { opacity: "0", transform: "translateY(-8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        // Markazlashtirilgan panel uchun alohida variant.
        // Kerak, chunki animatsiyadagi transform Tailwind'ning
        // -translate-x-1/2 sinfini bekor qilib yuboradi.
        "mega-center": {
          from: { opacity: "0", transform: "translate(-50%, -8px)" },
          to: { opacity: "1", transform: "translate(-50%, 0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.4s ease-out both",
        mega: "mega 0.2s ease-out both",
        "mega-center": "mega-center 0.2s ease-out both",
      },
    },
  },
  plugins: [],
};
