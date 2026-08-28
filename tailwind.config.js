/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink, #2B1B12)",
        paper: "var(--paper, #FBF3E7)",
        brand: {
          DEFAULT: "var(--brand, #C2410C)",
          dark: "var(--brand-dark, #9A3412)",
        },
        accent: "var(--accent, #166534)",
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
