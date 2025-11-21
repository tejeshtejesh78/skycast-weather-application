/* eslint-disable @typescript-eslint/no-unused-vars */
import type { Config } from "tailwindcss";


const config: Config = {
  darkMode: "class", // Enable manual dark mode
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
        'max': '9999',
        'neg': '-1',
      },

       spacing: {
        'golden-sm': '0.618rem',   // 1 / φ
        'golden': '1.618rem',      // φ
        'golden-lg': '2.618rem',   // φ²
      },
      fontSize: {
        'golden': '1.618rem',
        'golden-lg': '2.618rem',
      },
      borderRadius: {
        'golden': '1.618rem',
      },
      aspectRatio: {
        'golden': '1.618 / 1',
      },
      colors: {
        light: {
          bg: "#f9fafb",
          text: "#1f2937",
        },
        dark: {
          bg: "#0f172a",
          text: "#f1f5f9",
        },
        primary: {
          DEFAULT: "#3b82f6",
          dark: "#2563eb",
        },
      },
    },
  },
  plugins: [],
};
