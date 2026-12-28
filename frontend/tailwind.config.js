// Colors are CSS variables with a dark and a light value, set in src/index.css.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: token('ink'), // page background
        panel: token('panel'),
        raised: token('raised'),
        tile: token('tile'),
        line: token('line'),
        white: token('fg'), // main text: white on dark, near-black on light
        mute: token('mute'),
        faint: token('faint'),
        lime: '#A8FF60', // button fill, the same in both modes
        accent: token('accent'), // lime for text, lines and borders; a dark green on light
        danger: token('danger'),
        warn: token('warn'),
      },
      // Lime is only readable as a fill on a light page, so everywhere else it is the accent.
      textColor: { lime: token('accent'), ink: '#0B0D0D', page: token('ink') },
      borderColor: { lime: token('accent') },
      ringColor: { lime: token('accent') },
      accentColor: { lime: token('accent') },
      fontFamily: {
        sans: ['"Hanken Grotesk Variable"', 'system-ui', 'sans-serif'],
        logo: ['Syncopate', '"Hanken Grotesk Variable"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
