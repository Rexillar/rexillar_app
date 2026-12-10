/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#0C0D10',
        sidebar: '#111216',
        surface: '#15171C',
        elevated: '#1B1E24',
        accent: {
          DEFAULT: '#C8F65D',
          foreground: '#0C0D10',
        },
      },
    },
  },
  plugins: [],
};
