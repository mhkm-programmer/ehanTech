/** @type {import('tailwindcss').Config} */
export default {
  // The site is light only; without this, old "dark:" classes follow the device setting.
  darkMode: 'class',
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
      },
    },
  },
  plugins: [],
}

