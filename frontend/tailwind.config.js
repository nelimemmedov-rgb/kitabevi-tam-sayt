/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F5',
        sand: '#F1ECE4',
        borderwarm: '#E5DDD1',
        forest: '#233D32',
        'forest-light': '#2E5042',
        terracotta: '#B45309',
        ink: '#1F2421',
        muted: '#66635E',
      },
      fontFamily: {
        serif: ['"Noto Serif"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
