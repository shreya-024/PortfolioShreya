/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#fff6ee',
        blush: '#ffdbe6',
        petal: '#f7a8b8',
        lav: '#cfbaf6',
        ink: '#3a2a4f',
        night: '#1a1230',
      },
      fontFamily: {
        display: ['Fredoka', 'ui-rounded', 'system-ui', 'sans-serif'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        bob: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pop: {
          '0%': { transform: 'scale(.9)', opacity: 0 },
          '100%': { transform: 'scale(1)', opacity: 1 },
        },
      },
      animation: {
        bob: 'bob 3.4s ease-in-out infinite',
        pop: 'pop .5s cubic-bezier(.2,.9,.3,1.3) both',
      },
    },
  },
  plugins: [],
};
