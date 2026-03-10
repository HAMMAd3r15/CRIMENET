import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg)",
        foreground: "var(--text)",
        surface: "var(--surface)",
        surface2: "var(--surface2)",
        red: {
          DEFAULT: "var(--red)",
          bright: "var(--red-bright)",
          vivid: "var(--red-vivid)",
        }
      },
    },
  },
  plugins: [],
};
export default config;
