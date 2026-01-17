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
        background: 'var(--bg-main)',
        surface: 'var(--bg-surface)',
        'surface-secondary': 'var(--bg-surface-secondary)',
        primary: 'var(--primary-color)',
        'primary-dark': 'var(--primary-dark)',
        accent: 'var(--accent-color)',

        // Semantic Text
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-inverse': 'var(--text-inverse)',
        'on-primary': 'var(--text-on-primary)', // THE FIX

        border: 'var(--border-color)',
        success: 'var(--success)',
        error: 'var(--error)',

        input: {
          bg: 'var(--input-bg)',
          border: 'var(--input-border)',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'], // Outfit first
      },
    },
  },
  plugins: [],
}
