/** @type {import('tailwindcss').Config} */
// Arcade cabinet palette. Every value mirrors a CSS custom property in
// src/styles/globals.css so components can use either.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        screen: '#07080d',
        panel: { DEFAULT: '#111522', 2: '#1a2033', line: '#2c3550', hi: '#3a4566' },
        fg: { DEFAULT: '#f2efe6', 2: '#aab1c4', 3: '#7a8399' },
        gold: { DEFAULT: '#f2c14e', deep: '#9a6d10' },
        muwRed: '#b3001b',
        friend: '#3d8bff',
        foe: '#ff4057',
        heal: '#3ddc84',
        cc: '#b07cff',
        amber: '#ffa62b',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        crt: ['VT323', 'monospace'],
        sans: ['VT323', 'monospace'],
      },
    },
  },
  plugins: [],
};
