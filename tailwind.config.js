/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Ehan Tech corporate palette (Qatar maroon & white)
        maroon: { DEFAULT: '#8A1538', deep: '#4E0D22' },
        limestone: '#EEF0F2',
        ink: '#1F1D24',
        pearl: '#C8A464',
        primary: '#dd0000',
        secondary: '#666666',
        darkcolor: '#212226',
      },
      fontFamily: {
        sans: ['"Readex Pro"', 'system-ui', 'sans-serif'],
        kanit: ['Kanit', 'sans-serif'],
      },
      animation: {
        marquee: 'marquee 10s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
      },
    },
  },
  plugins: [],
}

