/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#141318',
        surface: '#1E1A27',
        foreground: '#FAFAFA',
        muted: '#A1A1AA',
        accent: '#8B5CF6',
        'accent-hover': '#A78BFA',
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
