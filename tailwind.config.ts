import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#111418", 900: "#111418", 800: "#1B2027", 700: "#2A313B", 600: "#3D4653", 500: "#5B6573", 400: "#8A93A0", 300: "#B9C0C9", 200: "#DCE0E5", 100: "#EEF0F2", 50: "#F6F7F8" },
        signal: { DEFAULT: "#D9480F", 700: "#B23A0B", 600: "#C94210", 500: "#D9480F", 100: "#FBE6DC", 50: "#FDF3EE" },
        ok: { DEFAULT: "#1F7A4D", 100: "#DDF1E6" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: { page: "1240px" },
    },
  },
  plugins: [],
} satisfies Config;
