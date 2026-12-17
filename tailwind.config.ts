import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#16241e",
        forest: "#163d2d",
        mint: "#d9f3e5",
        paper: "#f8f8f4",
        lime: "#c5f36b",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Arial", "sans-serif"],
        display: ["var(--font-manrope)", "Arial", "sans-serif"],
      },
      boxShadow: {
        card: "0 16px 50px rgba(27, 55, 39, .08)",
      },
    },
  },
  plugins: [],
};

export default config;
