/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cine: {
          950: '#07080c',
          900: '#0e1017',
          850: '#141824',
          800: '#1a1f30',
          700: '#282f48',
          border: 'rgba(255, 255, 255, 0.08)',
          glow: '#6366f1',
          accent: '#8b5cf6',
          cyan: '#06b6d4',
          amber: '#f59e0b',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow-sm': '0 0 20px -5px rgba(139, 92, 246, 0.3)',
        'glow-lg': '0 0 40px -10px rgba(139, 92, 246, 0.4)',
        'glow-cyan': '0 0 35px -8px rgba(6, 182, 212, 0.35)',
      }
    },
  },
  plugins: [],
}
