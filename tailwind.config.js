/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0A1A2F',
          950: '#071223',
          900: '#0A1A2F',
          800: '#12294A',
          700: '#1A3358',
          600: '#23406B',
        },
        gold: {
          DEFAULT: '#C9A227',
          400: '#E3C567',
          600: '#A9861B',
          700: '#7A5E10',
        },
        ink: '#1A1A1A',
        muted: '#4A5563',
        surface: '#0A1A2F',
        cream: '#F6F2EA',
        sand: '#EFE8DA',
      },
      fontFamily: {
        sans: ['Inter', 'Cairo', 'system-ui', 'sans-serif'],
        arabic: ['Cairo', 'Tajawal', 'sans-serif'],
      },
      maxWidth: {
        container: '1280px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(10,26,47,0.05), 0 10px 28px -16px rgba(10,26,47,0.20)',
        lift: '0 2px 4px rgba(10,26,47,0.06), 0 24px 48px -24px rgba(10,26,47,0.32)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22,1,0.36,1)',
      },
    },
  },
  plugins: [],
}
