/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Gilda Display"', '"Noto Serif SC"', 'Songti SC', 'Georgia', 'serif'],
        sans: ['Geist', '"Noto Sans SC"', 'PingFang SC', 'Hiragino Sans GB', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        alabaster: '#F9F9FB',
        ink: '#2E2E38',
        mist: '#9494A8',
        slateNav: '#5F5F75',
        nightBand: '#111111',
        cerulean: '#2A679C',
      },
      boxShadow: {
        editorial: '0 8px 24px rgba(46, 46, 56, 0.05)',
      },
    },
  },
  plugins: [],
};
