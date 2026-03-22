/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: '#c9a96e',   // gold — fretboard warmth
        surface: '#1c1c1e', // iOS dark surface
        card: '#1e1e20',
        muted: '#636366',
        accent: '#30d158',  // green for mastery/streaks
      },
    },
  },
  plugins: [],
};
