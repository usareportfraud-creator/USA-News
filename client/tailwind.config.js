/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cnn: {
          red: '#CC0000',
          darkRed: '#990000',
          black: '#0C0C0C',
          dark: '#1A1A1A',
          gray: '#2B2B2B',
          lightGray: '#F4F4F4',
          border: '#E6E6E6'
        }
      },
      fontFamily: {
        cnn: ['CNN', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif']
      }
    },
  },
  plugins: [],
}
