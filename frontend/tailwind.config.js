/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        base: "#0B1220",      // deep navy-slate background
        surface: "#131C2E",   // panel background
        surfaceAlt: "#1B263B", // hover/nested panel background
        border: "#24304A",
        muted: "#7C8AA8",     // secondary text
        accent: {
          DEFAULT: "#F5B942", // amber — active/attention
          dim: "#8A6A2E",
        },
        success: "#3ECF8E",   // green — completed
        danger: "#F0576B",    // red — failed
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
