/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f5f7fb',
          100: '#e9eef6',
          200: '#d3dceb',
          300: '#b1c0da',
          400: '#879dbd',
          500: '#647b9f',
          600: '#4d6182',
          700: '#3a4a65',
          800: '#273247',
          900: '#161f30',
        },
        brand: {
          50: '#effdf9',
          100: '#d7faf0',
          200: '#b2f3e1',
          300: '#7be8ca',
          400: '#38d4aa',
          500: '#10b58c',
          600: '#07916f',
          700: '#08745a',
          800: '#0c5b49',
          900: '#0d4a3d',
        },
        accent: {
          50: '#fff7ec',
          100: '#ffeccf',
          200: '#ffd69c',
          300: '#ffb85b',
          400: '#fb9725',
          500: '#f67d15',
          600: '#dd5f0f',
          700: '#b74211',
          800: '#943316',
          900: '#792c16',
        },
      },
      fontFamily: {
        sans: ['Aptos', 'Segoe UI', 'Trebuchet MS', 'sans-serif'],
        heading: ['Aptos Display', 'Trebuchet MS', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 16px 40px -24px rgba(22, 31, 48, 0.45)',
        glow: '0 18px 50px -24px rgba(16, 181, 140, 0.35)',
      },
      backgroundImage: {
        'grid-fade':
          'linear-gradient(rgba(100,123,159,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(100,123,159,0.08) 1px, transparent 1px)',
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        'fade-up': 'fadeUp 0.4s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
