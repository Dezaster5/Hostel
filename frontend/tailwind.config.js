// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
    '../templates/**/*.html'
  ],
  theme: {
    extend: {
      colors: {
        wood: {
          light: '#e5d8c3',
          DEFAULT: '#8b5a2b',
          dark: '#5c3b1e'
        },
        cream: '#f5f0e1',
        parchment: '#fdf8ec'
      },
      fontFamily: {
        serif: ['Merriweather', 'serif']
      }
    }
  },
  plugins: []
}
