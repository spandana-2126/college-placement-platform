/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#EEF2F8', 100: '#D5DEEC', 200: '#AFC0DA', 500: '#1E3A66',
          600: '#17305A', 700: '#13294B', 800: '#0E1F3A', 900: '#0A1730',
        },
        accent: {
          50: '#F4F0FF', 100: '#E7DEFF', 200: '#CDBEFF', 500: '#7C5CFA',
          600: '#6B47F0', 700: '#5A36D6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(10,23,48,0.04), 0 1px 3px rgba(10,23,48,0.06)',
        lift: '0 8px 24px -12px rgba(10,23,48,0.18)',
      },
    },
  },
  plugins: [],
};
