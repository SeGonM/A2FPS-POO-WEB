/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#FFFFFF',
        surface: '#F7F5FB',
        foreground: '#18181B',
        muted: '#52525B',
        accent: '#8B5CF6',
        'accent-hover': '#7C3AED',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      keyframes: {
        'scroll-bounce': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(0.5rem)' },
        },
      },
      animation: {
        'scroll-bounce': 'scroll-bounce 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
