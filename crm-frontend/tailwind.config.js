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
          bg: 'rgb(var(--crm-bg-rgb) / <alpha-value>)',
          surface: 'rgb(var(--crm-surface-rgb) / <alpha-value>)',
          card: 'rgb(var(--crm-card-rgb) / <alpha-value>)',
          border: 'rgb(var(--crm-border-rgb) / <alpha-value>)',
          primary: 'rgb(var(--crm-primary-rgb) / <alpha-value>)',
          'primary-hover': 'rgb(var(--crm-primary-hover-rgb) / <alpha-value>)',
          success: 'rgb(var(--crm-success-rgb) / <alpha-value>)',
          danger: 'rgb(var(--crm-danger-rgb) / <alpha-value>)',
          warning: 'rgb(var(--crm-warning-rgb) / <alpha-value>)',
          text: 'rgb(var(--crm-text-rgb) / <alpha-value>)',
          muted: 'rgb(var(--crm-muted-rgb) / <alpha-value>)',
          accent: 'rgb(var(--crm-accent-rgb) / <alpha-value>)',
        }
      },
    },
  },
  plugins: [],
}
