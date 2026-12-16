/** Colours of xitcoin.com: warm black and paper, orange. */
const warm = {
  50: '#faf7f3', 100: '#f6f3ee', 200: '#e6e0d8', 300: '#d8d0c5', 400: '#a89e94',
  500: '#7d736a', 600: '#5c524a', 700: '#2f2720', 800: '#1e1914', 900: '#100d0b',
};
const amber = {
  50: '#fff7ec', 100: '#ffe9d2', 200: '#ffd9ad', 300: '#f5c68f', 400: '#edb06a',
  500: '#f58804', 600: '#dc7000', 700: '#b45309', 800: '#8a3f07', 900: '#673902',
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        yes: '#3fb68b',
        no: '#ff5353',
        info: '#d9822b',
        main: 'var(--text-main)',
        secondary: 'var(--text-secondary)',
        active: 'var(--bg-active)',
        // Xitcoin palette: the neutral and blue scales of the templates become warm
        gray: warm,
        slate: warm,
        blue: amber,
        indigo: amber,
      },
    },
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        light: {
          ...require('daisyui/src/theming/themes')['[data-theme=light]'],
          primary: '#b45309',
          'primary-content': '#ffffff',
          info: '#b45309',
          'base-content': '#1a130d',
        },
      },
      {
        dark: {
          ...require('daisyui/src/theming/themes')['[data-theme=dark]'],
          primary: '#f58804',
          'primary-content': '#140e08',
          info: '#edb06a',
          neutral: '#1e1914',
          'neutral-content': '#f1e6da',
          'base-100': '#17130f',
          'base-200': '#1e1914',
          'base-300': '#2a231c',
          'base-content': '#f1e6da',
        },
      },
    ],
  },
};
