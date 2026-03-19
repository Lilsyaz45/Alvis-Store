/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          blue: '#2563EB',
          'blue-light': '#DBEAFE',
          'blue-dark': '#1E40AF',
          green: '#10B981',
          'green-light': '#D1FAE5',
          'green-dark': '#047857',
          red: '#EF4444',
          'red-light': '#FEE2E2',
          'red-dark': '#DC2626',
          amber: '#F59E0B',
          'amber-light': '#FEF3C7',
          'amber-dark': '#D97706',
          gray: '#6B7280',
          'gray-light': '#F3F4F6',
          'gray-dark': '#374151',
        },
        status: {
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
          info: '#2563EB',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"Fira Code"', '"Courier New"', 'monospace'],
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        '2xl': '32px',
        '3xl': '48px',
        '4xl': '64px',
      },
      borderRadius: {
        'input': '6px',
        'card': '8px',
        'modal': '12px',
      },
      boxShadow: {
        'elevation-1': '0 1px 3px rgba(0,0,0,0.1)',
        'elevation-2': '0 4px 6px rgba(0,0,0,0.1)',
        'elevation-3': '0 10px 15px rgba(0,0,0,0.1)',
        'elevation-4': '0 20px 25px rgba(0,0,0,0.1)',
      },
      screens: {
        'mobile': '320px',
        'tablet': '768px',
        'desktop': '1024px',
        'large-desktop': '1440px',
      },
    },
  },
  plugins: [],
}
