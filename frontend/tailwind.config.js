/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        cosmic: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        primary: {
          50: '#f0f9ff',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          900: '#0c4a6e',
        },
        accent: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#ea580c',
        },
        success: {
          500: '#10b981',
          600: '#059669',
        },
        warning: {
          500: '#f59e0b',
          600: '#d97706',
        },
        danger: {
          500: '#ef4444',
          600: '#dc2626',
        },
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
        'planet-slow': 'planetDrift 14s ease-in-out infinite',
        'planet-medium': 'planetOrbit 10s ease-in-out infinite',
        'planet-spin': 'planetSpin 36s linear infinite',
        'star-twinkle': 'starTwinkle 3.2s ease-in-out infinite',
        'star-drift': 'starDrift 18s linear infinite',
        comet: 'cometShoot 9s ease-in-out infinite',
        'cloud-drift': 'cloudDrift 22s ease-in-out infinite',
        'pulse-fast': 'pulse 0.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-sm': 'bounce 1s infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        planetDrift: {
          '0%, 100%': { transform: 'translate3d(0px, 0px, 0) rotate(0deg)' },
          '33%': { transform: 'translate3d(10px, -14px, 0) rotate(3deg)' },
          '66%': { transform: 'translate3d(-8px, 8px, 0) rotate(-2deg)' },
        },
        planetOrbit: {
          '0%, 100%': { transform: 'translate3d(0px, 0px, 0) scale(1)' },
          '50%': { transform: 'translate3d(-14px, -12px, 0) scale(1.05)' },
        },
        planetSpin: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        starTwinkle: {
          '0%, 100%': { opacity: '0.35', transform: 'scale(0.85)' },
          '50%': { opacity: '1', transform: 'scale(1.2)' },
        },
        starDrift: {
          '0%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(6px, -10px, 0)' },
          '100%': { transform: 'translate3d(0, 0, 0)' },
        },
        cometShoot: {
          '0%, 70%': {
            opacity: '0',
            transform: 'translate3d(120px, -80px, 0) rotate(-30deg)',
          },
          '76%': { opacity: '0.95' },
          '90%': {
            opacity: '0',
            transform: 'translate3d(-260px, 140px, 0) rotate(-30deg)',
          },
          '100%': {
            opacity: '0',
            transform: 'translate3d(-260px, 140px, 0) rotate(-30deg)',
          },
        },
        cloudDrift: {
          '0%, 100%': { transform: 'translateX(0px)' },
          '50%': { transform: 'translateX(14px)' },
        },
      },
    },
  },
  plugins: [],
}
