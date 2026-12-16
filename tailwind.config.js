/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // ---- Design tokens (single source for colour / type / shadow / radius) ----
      colors: {
        canvas: '#f7f8fa',
        line: '#e6e9ed',
        ink: { 900: '#1f2937', 700: '#374151', 500: '#6b7280', 400: '#9ca3af' },
        brand: { 50: '#ecf6f5', 100: '#d5ebe9', 500: '#4f9d98', 600: '#3f8883', 700: '#2f6f6b' },
        // chart palette (matches the reference: darker teal = male / occupancy, light teal = female)
        chart: { primary: '#5b9f9a', light: '#9ed6d0', live: '#dc2626' },
        positive: '#15803d',
        negative: '#dc2626',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04)',
        pop: '0 10px 30px rgba(15, 23, 42, 0.12)',
      },
      borderRadius: { card: '0.5rem' },
    },
  },
  plugins: [],
};
