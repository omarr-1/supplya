import type { Config } from "tailwindcss";

// Rafid palette: charcoal (ink) + emerald (accent).
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#16181B", 900: "#16181B", 800: "#202328", 700: "#2C3036", 600: "#3E434A", 500: "#5D636B", 400: "#8B9098", 300: "#BBC0C6", 200: "#DCDFE3", 100: "#EDEFF1", 50: "#F6F7F8" },
        accent: { DEFAULT: "#0A8F62", 700: "#066B49", 600: "#087C55", 500: "#0A8F62", 300: "#5CC9A0", 100: "#D4F1E5", 50: "#ECF8F3" },
        ok: { DEFAULT: "#0A7A54", 100: "#DDF3E9" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-arabic)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: { page: "1240px" },
    },
  },
  plugins: [],
} satisfies Config;
