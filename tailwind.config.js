/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 30px rgba(15, 23, 42, 0.06)',
        'glass-sm': '0 4px 16px rgba(15, 23, 42, 0.05)',
      },
    },
  },
  plugins: [],
};
