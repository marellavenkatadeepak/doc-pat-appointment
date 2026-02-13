/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef9ff',
          100: '#d9f1ff',
          200: '#bce8ff',
          300: '#8edaff',
          400: '#59c3ff',
          500: '#33a5ff',
          600: '#1b87f5',
          700: '#146fe1',
          800: '#1759b6',
          900: '#194c8f',
          950: '#142f57',
        },
        accent: {
          50: '#edfcf5',
          100: '#d3f8e5',
          200: '#abf0d0',
          300: '#74e3b4',
          400: '#3cce94',
          500: '#18b47a',
          600: '#0c9163',
          700: '#0a7452',
          800: '#0b5c42',
          900: '#0a4b38',
          950: '#042a20',
        },
        dark: {
          50: '#f4f6fb',
          100: '#e8ecf6',
          200: '#cbd5eb',
          300: '#9dafd9',
          400: '#6984c2',
          500: '#4665ab',
          600: '#344f8f',
          700: '#2b4074',
          800: '#273861',
          900: '#253152',
          950: '#0f1629',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
