/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F8EDD4',
          100: '#E7EBE3',
          200: '#DDD8CD',
          300: '#B8C0B3',
          400: '#73776E',
          500: '#62685D',
          blue: '#394638',
          navy: '#20251F',
          teal: '#394638',
          secondary: '#62685D',
          bg: '#F2EBDD',
          card: '#FFFFFF',
          border: '#DDD8CD',
          olive: '#394638',
          oliveHover: '#2D392C',
          ochre: '#D5A84B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        'card-hover': '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04)',
      }
    },
  },
  plugins: [],
}
