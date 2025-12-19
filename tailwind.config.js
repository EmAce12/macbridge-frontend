/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0E0E10",
        primary: "#7B3FE4",
        darkText: "#FFFFFF",
        mutedText: "#9CA3AF",
        borderGray: "#27272A",
      },
      animation: {
        'grid-flicker': 'flicker 3s infinite ease-in-out',
      },
      keyframes: {
        flicker: {
          '0%, 100%': { opacity: '0.05' },
          '50%': { opacity: '0.3' },
        },
      },
    },
  },
  plugins: [],
};
