/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        kannada: ['"Noto Sans Kannada"', 'Inter', 'sans-serif'],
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
        starPulse: {
          '0%, 100%': { opacity: '0.25' },
          '50%': { opacity: '0.9' },
        },
        busDrive: {
          '0%': { transform: 'translateX(1520px)' },
          '100%': { transform: 'translateX(-220px)' },
        },
      },
      animation: {
        'metro-glide': 'metroGlide 20s linear infinite',
        'window-twinkle': 'windowTwinkle 3.5s ease-in-out infinite',
        'window-twinkle-slow': 'windowTwinkle 5s ease-in-out 1.2s infinite',
        'star-pulse': 'starPulse 4.5s ease-in-out infinite',
        'bus-drive': 'busDrive 32s linear infinite',
      },
    },
  },
  plugins: [],
};
