/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pitch: {
          DEFAULT: '#1a2e1a',
          light:   '#243a24',
          dark:    '#0f1a0f',
        },
        sideline: {
          DEFAULT: '#c8a850',
          dim:     '#7a6430',
        },
        chalk:   '#e8e0c8',
        worn:    '#b8a870',
        turf:    '#2d4a2d',
        // Status
        'sign-now':  '#c84820',
        priority:    '#e8a020',
        interested:  '#4890c8',
        monitor:     '#88a050',
      },
      fontFamily: {
        display: ['Oswald', 'Impact', 'sans-serif'],
        mono:    ['Source Code Pro', 'Courier New', 'monospace'],
        body:    ['Lato', 'Helvetica Neue', 'sans-serif'],
      },
      borderRadius: {
        sm: '2px',
        md: '4px',
        lg: '6px',
      },
    },
  },
  plugins: [],
};
