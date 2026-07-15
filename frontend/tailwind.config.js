/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // --- existing luxury theme (still used elsewhere in the store) ---
        cream: {
          50:  '#FDFBF5',
          100: '#FAF5E8',
          200: '#F5ECD5',
          300: '#EDD9B5',
          400: '#E2C98F',
          500: '#D4B87A',
          600: '#C4A65A',
          700: '#A88A3E',
        },
        gold: {
          100: '#FDF0C2',
          200: '#F9DC7A',
          300: '#F0C040',
          400: '#D4A017',
          500: '#B8860B',
          600: '#9A7209',
          700: '#7B5B08',
        },
        beige: {
          50:  '#FDFAF4',
          100: '#F7F0E0',
          200: '#EDE0C8',
          300: '#DECCAA',
          400: '#CBB88A',
          500: '#B8A070',
          600: '#9A8256',
          700: '#7C6840',
        },
        dark: {
          900: '#1A1410',
          800: '#2C2420',
          700: '#3E3530',
          600: '#504540',
        },
        // --- new streetwear theme (homepage) ---
        bone: {
          50:  '#F1EEE4',
          100: '#E6E1D2',
        },
        ink: {
          900: '#17171A',
          800: '#232327',
        },
        signal: {
          500: '#FF3D2E',
          600: '#E62E20',
        },
        steel: {
          500: '#8A867C',
          600: '#5F5C55',
        },
        line: {
          300: '#DAD5C6',
        },
      },
      fontFamily: {
        // existing
        sans: ['Tajawal', 'system-ui', 'sans-serif'],
        // repurposed for the new streetwear homepage
        display: ['Cairo', 'Playfair Display', 'Georgia', 'serif'],
        body: ['Almarai', 'Tajawal', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'Courier New', 'monospace'],
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease forwards',
        'fade-in': 'fadeIn 0.4s ease forwards',
        'slide-in': 'slideIn 0.3s ease forwards',
        marquee: 'marquee 25s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};