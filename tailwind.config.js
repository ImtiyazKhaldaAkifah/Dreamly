/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'midnight': '#0B1021',     
        'lavender': '#B39DDB',     
        'mint': '#64FFDA',         
        'peach': '#FFAB91',        
        'card-bg': '#1A2035',      
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'], 
      }
    },
  },
  plugins: [],
}