/** @type {import('tailwindcss').Config} */
// Field Dossier palette. Every value mirrors a CSS custom property in
// src/styles/globals.css so components can use either.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        desk: { DEFAULT: '#0e1113', 2: '#171b1e', 3: '#20262a', line: '#2b3236' },
        manila: { DEFAULT: '#d4a955', deep: '#b48a3c', ink: '#3a2a10' },
        paper: { DEFAULT: '#e9e4d6', 2: '#ddd6c4', line: '#c4bba5' },
        ink: { DEFAULT: '#1c1d20', 2: '#4a4840', 3: '#625e53' },
        chalk: { DEFAULT: '#e8e4d8', 2: '#a39f92', 3: '#7d796e' },
        map: { DEFAULT: '#d7dbc9', line: '#a9b19c', strong: '#7e8a73' },
        friend: { DEFAULT: '#2b59c3', soft: '#c9d5f0' },
        foe: { DEFAULT: '#c0342b', soft: '#f1cfc9' },
        heal: '#2c7a4b',
        cc: '#6a44ae',
        gold: '#e0ac2e',
      },
      fontFamily: {
        stencil: ['"Big Shoulders Stencil Display"', 'Impact', 'sans-serif'],
        type: ['"Courier Prime"', '"Courier New"', 'monospace'],
        ui: ['Archivo', 'system-ui', 'sans-serif'],
        sans: ['Archivo', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
