import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        'apple-hero': ['clamp(2.75rem, 7vw, 5.75rem)', { lineHeight: '1.02', letterSpacing: '-0.04em' }],
        'apple-h2': ['clamp(2rem, 4.5vw, 3.75rem)', { lineHeight: '1.06', letterSpacing: '-0.035em' }],
        'apple-h3': ['clamp(1.35rem, 2.2vw, 1.85rem)', { lineHeight: '1.16', letterSpacing: '-0.025em' }],
        'apple-lead': ['clamp(1.1rem, 1.7vw, 1.45rem)', { lineHeight: '1.45', letterSpacing: '-0.015em' }],
      },
      maxWidth: {
        canvas: '1200px',
      },
      transitionTimingFunction: {
        apple: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
