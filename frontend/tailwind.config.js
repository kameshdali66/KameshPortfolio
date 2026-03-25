/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        bg: {
          primary: '#0f172a',
          surface: '#1e293b',
          elevated: '#334155',
        },
        accent: {
          primary: '#6366f1',
          cyan: '#22d3ee',
        }
      }
    },
  },
  plugins: [],
}