/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bank: {
          primary: '#0f4c81',
          secondary: '#1a73e8',
          dark: '#0a3d6b',
          light: '#e8f0fe',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px rgba(15, 76, 129, 0.12)',
        'card-hover': '0 8px 30px rgba(15, 76, 129, 0.18)',
      },
    },
  },
  plugins: [],
};
