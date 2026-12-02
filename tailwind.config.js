/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: '#F1E9DF',
          light: '#F8F3EC',
          warm: '#E7DCCF',
        },
        burgundy: {
          DEFAULT: '#551E2C',
          deep: '#38101A',
          rich: '#6B2436',
          velvet: '#2A0B13',
        },
        rose: {
          muted: '#B18A77',
          blush: '#C8A594',
          dusty: '#8E6857',
        },
        champagne: {
          DEFAULT: '#B99A68',
          light: '#D4BC91',
          pale: '#E6D6B8',
          dark: '#8E7347',
        },
        espresso: {
          DEFAULT: '#211B1A',
          soft: '#352C2A',
          deep: '#141010',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.24em',
        luxury: '0.16em',
        tightest: '-0.035em',
      },
      transitionTimingFunction: {
        luxury: 'cubic-bezier(0.22, 1, 0.36, 1)',
        silk: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
