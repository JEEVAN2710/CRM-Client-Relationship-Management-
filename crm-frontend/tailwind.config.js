/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc8fc',
          400: '#36abf8',
          500: '#0c8ee9',
          600: '#0270c7',
          700: '#0359a1',
          800: '#074c85',
          900: '#0c406e',
          950: '#082849',
        },
        crm: {
          bg: '#17191F',
          surface: '#1B1D24',
          card: '#20232B',
          border: '#303440',
          primary: '#5B7FFF',
          'primary-hover': '#4A6AE8',
          success: '#22C55E',
          danger: '#EF4444',
          warning: '#F59E0B',
          text: '#F5F5F5',
          muted: '#A3A8B8',
          accent: '#7C3AED',
        }
      },
    },
  },
  plugins: [],
}
