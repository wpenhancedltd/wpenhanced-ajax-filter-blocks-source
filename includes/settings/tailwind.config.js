/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    './src/common/components/**/*.{js,jsx,ts,tsx}',
    './src/App.jsx',
    './src/main.jsx',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
