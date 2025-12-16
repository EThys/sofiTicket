/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Lato', 'system-ui', 'sans-serif']
      },
      colors: {
        soficom: {
          red: {
            DEFAULT: '#cc0010',
            light: '#ff4455',
            dark: '#80000a'
          },
          white: '#ffffff'
        }
      }
    }
  },
  plugins: []
};


