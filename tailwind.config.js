/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#16233C',
          950: '#0A1524',
          900: '#101D30',
          800: '#16263E',
          700: '#1D3350',
          600: '#264266',
        },
        gold: {
          DEFAULT: '#C9A24F',
          600: '#A9853A',
          400: '#E2C27E',
        },
        ink: '#E7EEF6',
        muted: '#A7B6C8',
        surface: '#0C1A2B',
        cream: '#F7F3EA',
      },
      fontFamily: {
        sans: ['Inter', 'Cairo', 'system-ui', 'sans-serif'],
        arabic: ['Cairo', 'Tajawal', 'sans-serif'],
      },
      maxWidth: {
        container: '1280px',
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(6,43,82,0.18)',
        lift: '0 22px 45px -20px rgba(6,43,82,0.35)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22,1,0.36,1)',
      },
    },
  },
  plugins: [],
}
