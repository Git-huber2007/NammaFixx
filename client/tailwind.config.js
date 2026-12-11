/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Schibsted Grotesk Variable"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: 'var(--paper)',
        'paper-2': 'var(--paper-2)',
        'paper-3': 'var(--paper-3)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        'ink-3': 'var(--ink-3)',
        accent: 'var(--accent)',
        'accent-ink': 'var(--accent-ink)',
      },
      keyframes: {
        metroGlide: {
          '0%': { transform: 'translateX(-320px)' },
          '100%': { transform: 'translateX(1560px)' },
        },
        windowTwinkle: {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '0.95' },
        },
      },
      animation: {
        'metro-glide': 'metroGlide 20s linear infinite',
        'window-twinkle': 'windowTwinkle 3.5s ease-in-out infinite',
        'window-twinkle-slow': 'windowTwinkle 5s ease-in-out 1.2s infinite',
      },
    },
  },
  plugins: [],
};
