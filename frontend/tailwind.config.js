/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#000000',
        'bg-secondary': '#0a0a0a',
        'bg-card': '#1a1a1a',
        'text-primary': '#ffffff',
        'text-secondary': '#a0a0a0',
        'accent-pink': '#ff006e',
        'accent-pink-hover': '#ff1a7f',
        'border-color': '#2a2a2a',
      },
    },
  },
  plugins: [],
}
