/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Sleek, rich design palette: dark mode colors & refined primary/accent colors
        primary: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#d6e0ff',
          300: '#b3c7ff',
          400: '#85a3ff',
          500: '#4d75ff', // Rich Royal Blue
          600: '#2b4eff',
          700: '#1a37eb',
          800: '#142cc5',
          900: '#16279c',
        },
        slate: {
          850: '#1e293b', // Deep gray-blue
          950: '#0f172a', // Near black
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
