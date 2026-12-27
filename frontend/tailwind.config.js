/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B0D0D',
        panel: '#111415',
        raised: '#171B1C',
        line: '#262B2D',
        mute: '#A3ABAD',
        faint: '#7F888A',
        lime: '#A8FF60',
        danger: '#FF8576',
        warn: '#FFCB5C',
      },
      fontFamily: {
        sans: ['"Hanken Grotesk Variable"', 'system-ui', 'sans-serif'],
        logo: ['Syncopate', '"Hanken Grotesk Variable"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
