/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#080B1A',
          subtle: '#0D1228',
          card: '#141B35',
          elevated: '#192343',
        },
        surface: {
          DEFAULT: '#0f1222',
          subtle: '#0D1228',
          card: '#141B35',
          elevated: '#192343',
          border: '#252F55',
        },
        primary: {
          DEFAULT: '#5528F5',
          hover: '#471FD8',
          secondary: '#7547FF',
          highlight: '#9B7BFF',
          light: '#C8BFFF',
        },
        brand: {
          dark: '#080B1A',
          purple: '#5528F5',
          purpleHover: '#471FD8',
          accent: '#7547FF',
          lightPurple: '#9B7BFF',
          muted: '#A6B1D0',
          textWhite: '#F8FAFC',
        },
        border: {
          DEFAULT: '#252F55',
          subtle: '#1F294D',
          hover: '#7547FF',
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#A6B1D0',
          muted: '#64748B',
        },
        semantic: {
          success: '#10B981',
          warning: '#F59E0B',
          danger: '#F43F5E',
          info: '#3B82F6',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'purple-glow': '0px 8px 24px rgba(85, 40, 245, 0.38)',
        'purple-ring': '0px 0px 0px 3px rgba(117, 71, 255, 0.20)',
        'card-depth': '0px 8px 32px rgba(8, 11, 26, 0.75)',
      },
      borderRadius: {
        'card': '16px',
        'input': '12px',
      }
    },
  },
  plugins: [],
};
