import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        bg2: v("bg2"),
        fg: v("fg"),
        fg2: v("fg2"),
        muted: v("muted"),
        line: v("line"),
        accent: "#FF452E",
        ink: "#111111",
        paper: "#F2F0E9",
        night: "#0B0B0B",
      },
      fontFamily: {
        sans: ['"Inter Tight Variable"', "system-ui", "sans-serif"],
        display: ['"Inter Tight Variable"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "monospace"],
      },
      maxWidth: { page: "1280px" },
    },
  },
  plugins: [],
};
export default config;
