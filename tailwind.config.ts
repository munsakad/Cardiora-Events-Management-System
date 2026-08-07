import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#003366", dark: "#00203f", darker: "#001529", light: "#0056b3" },
        gold: { DEFAULT: "#ffcc00", dark: "#e6b800", light: "#ffe066" },
        paper: "#f4f6f8",
        ink: "#333333",
        ok: "#007a3d",
        danger: "#cc0000",
        warn: "#b45309",
      },
      borderRadius: { DEFAULT: "8px", lg: "12px", xl: "16px", "2xl": "20px" },
      fontFamily: { sans: ["var(--font-inter)", "Arial", "sans-serif"] },
      boxShadow: {
        soft: "0 1px 2px rgba(0,20,50,0.06), 0 8px 24px -12px rgba(0,20,50,0.12)",
        card: "0 2px 8px -2px rgba(0,20,50,0.08), 0 1px 2px rgba(0,20,50,0.06)",
        lift: "0 20px 40px -16px rgba(0,20,50,0.28)",
        glow: "0 0 0 4px rgba(255,204,0,0.15)",
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.14) 1px, transparent 0)",
        "navy-gradient": "linear-gradient(135deg, #001529 0%, #003366 55%, #0056b3 100%)",
        "gold-gradient": "linear-gradient(135deg, #ffe066 0%, #ffcc00 60%, #e6b800 100%)",
      },
      animation: {
        "fade-up": "fade-up 0.5s ease both",
        "fade-in": "fade-in 0.4s ease both",
        "scale-in": "scale-in 0.2s ease both",
        shimmer: "shimmer 2.5s linear infinite",
      },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(12px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        "scale-in": { "0%": { opacity: "0", transform: "scale(0.96)" }, "100%": { opacity: "1", transform: "scale(1)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
    },
  },
  plugins: [],
};
export default config;
