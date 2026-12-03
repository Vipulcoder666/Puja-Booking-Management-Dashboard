import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FDFBF7',
          100: '#FAF6F0',
          200: '#F3ECE0',
          300: '#E8DFD1',
        },
        saffron: {
          50: '#FFF5ED',
          100: '#FFE8D6',
          200: '#FCCCA8',
          500: '#D96B1B',
          600: '#C85A17',
          700: '#A64610',
        },
        gold: {
          100: '#F7EFE0',
          200: '#E7D4B5',
          400: '#C69749',
          500: '#B08234',
        },
        espresso: {
          700: '#5C4A3E',
          800: '#3D312A',
          900: '#2B1E16',
        },
      },
      fontFamily: {
        sans: ['var(--font-plus-jakarta)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
