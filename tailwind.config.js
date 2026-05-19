/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        'coding': '#3b82f6',
        'cooking': '#f59e0b',
        'business': '#10b981'
      }
    },
  },
  plugins: [],
}
