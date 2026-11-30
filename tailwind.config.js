/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Outfit', 'Inter', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        brand: {
          bg: '#182B30',
          surface: '#164346',
          text: '#D8D7D2',
          crimson: '#7B241E',
          accent: '#9E2E1E',
        },
        dark: {
          bg: '#182B30',
          surface: '#164346',
          card: '#164346',
          border: '#1f5357',
          borderHover: '#9E2E1E'
        }
      },
      animation: {
        'fadeIn': 'fadeIn 0.25s ease-out forwards',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'scale(0.98)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 15px rgba(158, 46, 30, 0.25)' },
          '100%': { boxShadow: '0 0 25px rgba(123, 36, 30, 0.45)' },
        }
      }
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      }
    }
  },
  plugins: [],
}
