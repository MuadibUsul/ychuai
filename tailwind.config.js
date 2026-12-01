/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Songti SC', 'STSong', 'Georgia', 'serif'],
        sans: ['PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'sans-serif'],
        mono: ['SF Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        paper: '#F5F4F0',
        ivory: '#FAF9F5',
        stoneBand: '#ECEAE3',
        ink: '#141413',
        inkSub: '#575650',
        inkDim: '#87857E',
        clay: '#C96442',
        clayDark: '#AE5233',
      },
    },
  },
  plugins: [],
};
