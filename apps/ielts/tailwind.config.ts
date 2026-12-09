import type { Config } from 'tailwindcss';
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1e1b4b', indigo: { DEFAULT: '#4338ca', soft: '#e0e7ff' }, sky: { DEFAULT: '#0369a1', soft: '#e0f2fe' },
        orange: { DEFAULT: '#c2410c', soft: '#ffedd5' }, purple: { DEFAULT: '#7e22ce', soft: '#f3e8ff' },
        sun: { DEFAULT: '#a16207', soft: '#fef9c3' }, good: { DEFAULT: '#15803d', soft: '#dcfce7' }, bad: { DEFAULT: '#b91c1c', soft: '#fee2e2' },
        paper: '#fbfaf7', line: '#e3e0f0', mute: '#4b5563',
      },
      fontFamily: { kid: ['"Nunito Variable"', '"Noto Sans Bengali Variable"', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 2px 0 rgb(67 56 202 / 0.08), 0 8px 24px rgb(30 27 75 / 0.06)' },
    },
  },
  plugins: [],
} satisfies Config;
