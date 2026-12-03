/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        spark: {
          canvas: '#F4F6F5',
          card: '#FFFFFF',
          forest: '#051C12',
          'forest-mid': '#072F1F',
          'forest-light': '#1A3E30',
          lime: '#B4F105',
          'lime-hover': '#C1F824',
          sage: '#E2E8DF',
          ink: '#0B130F',
          muted: '#6C7E75',
          'sidebar-muted': '#879A91',
          border: '#E9EFEF',
          surface: '#F8FAF9',
          green: '#22C55E',
          'green-bg': '#DCFCE7',
          red: '#EF4444',
          'red-bg': '#FEE2E2',
          orange: '#F97316',
          'orange-bg': '#FFEDD5',
        },
      },
      borderRadius: {
        'spark-xxl': '24px',
        'spark-xl': '18px',
        'spark-lg': '14px',
        'spark-md': '10px',
        'spark-sm': '6px',
      },
      boxShadow: {
        'spark-sm': '0 2px 8px rgba(11, 19, 15, 0.02)',
        'spark-md': '0 10px 30px rgba(11, 19, 15, 0.04)',
        'spark-lg': '0 20px 50px rgba(11, 19, 15, 0.08)',
        'spark-lime': '0 4px 14px rgba(180, 241, 5, 0.18)',
      },
    },
  },
  plugins: [],
};
