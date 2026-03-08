/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#141414',
        surface: '#181818',
        'netflix-red': '#E50914',
        'netflix-red-hover': '#f40612',
        accent: {
          purple: '#E50914',
          blue: '#E50914',
        },
      },
      boxShadow: {
        'netflix': '0 2px 8px rgba(0,0,0,0.5)',
      },
      backdropBlur: {
        xs: '2px',
      },
      fontFamily: {
        sans: ['system-ui', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

