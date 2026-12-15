/** @type {import('tailwindcss').Config} */
import tailwindTypography from '@tailwindcss/typography'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        stone: 'var(--stone)',
        'stone-2': 'var(--stone-2)',
        ink: 'var(--ink)',
        'ink-soft': 'var(--ink-soft)',
        acid: 'var(--acid)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
    },
  },
  plugins: [tailwindTypography],
}
