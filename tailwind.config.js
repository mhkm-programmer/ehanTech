/** @type {import('tailwindcss').Config} */
export default {
  // Dark mode is chosen by the visitor (the theme menu in the header puts "dark" on <html>).
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Ehan Tech corporate palette (Qatar maroon & white)
        // The accent colour comes from CSS variables, so the visitor can choose another
        // one in the theme menu. The values live in src/index.css.
        maroon: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          dark: 'rgb(var(--accent-dark) / <alpha-value>)',
          deep: 'rgb(var(--accent-deep) / <alpha-value>)',
        },
        cream: 'rgb(var(--cream) / <alpha-value>)',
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

