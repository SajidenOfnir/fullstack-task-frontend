import type { Config } from "tailwindcss";

// Design system: a "drafting table" concept — the app's two halves (planning
// tasks, drawing polygons) both come down to precision work on a flat
// surface, so the palette and grain lean technical/blueprint rather than
// generic SaaS indigo-and-drop-shadow.
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F5F6F4",
        ink: {
          DEFAULT: "#14171F",
          soft: "#565C6B",
          faint: "#9297A3",
        },
        blueprint: {
          light: "#E8F1F8",
          DEFAULT: "#1F5C8B",
          deep: "#123A57",
        },
        amber: {
          light: "#FBF0DC",
          DEFAULT: "#E2900F",
          deep: "#A8690A",
        },
        rust: {
          light: "#FBEAE5",
          DEFAULT: "#C4472A",
        },
        pine: {
          light: "#E7F2EC",
          DEFAULT: "#3F7D5C",
        },
        line: "#DADDD7",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        grid:
          "linear-gradient(#DADDD7 1px, transparent 1px), linear-gradient(90deg, #DADDD7 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "28px 28px",
      },
    },
  },
  plugins: [],
};

export default config;
