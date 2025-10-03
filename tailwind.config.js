/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        playfair: ['"Playfair Display"', 'serif'],
        nunito: ['Nunito', 'sans-serif'],
      },
      colors: {
        // Nouvelle charte couleurs Douce & Pro
        brand: {
          DEFAULT: '#9C4B24',    // primaire
          dark: '#6E3117',       // primaire foncé (hover)
          light: '#C9734A',      // primaire clair
        },
        accent: {
          rose: '#EBCFC2',       // accent doux (pastel rosé)
          sand: '#F6E7DE',       // accent naturel (sable)
          sage: '#6A8D73',       // accent contraste (vert sauge)
        },
        neutral: {
          ink: '#1E1E1E',        // noir profond (titres)
          body: '#444444',       // gris foncé (texte courant)
          line: '#E5E5E5',       // gris clair (séparateurs)
          offwhite: '#FAF9F7',   // blanc cassé (fonds)
        },
        // Ancienne palette (gardée pour compat rétro si nécessaire)
        perinatal: {
          pink: '#F7D9D9',
          cream: '#FFF8F4',
          beige: '#F0E5D8',
          sage: '#D7E5D1',
          gray: '#E6E6E6',
        },
      },
      borderRadius: {
        '2xl': '1rem',
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(0, 0, 0, 0.05)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)', opacity: '0.3' },
          '50%': { transform: 'translateY(-20px) translateX(10px)', opacity: '0.6' },
        },
        shine: {
          '0%': { transform: 'translateX(-100%) translateY(-100%) rotate(45deg)' },
          '100%': { transform: 'translateX(100%) translateY(100%) rotate(45deg)' },
        },
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)' },
          '14%': { transform: 'scale(1.05)' },
          '28%': { transform: 'scale(1)' },
          '42%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(1)' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'underline-expand': {
          '0%': { width: '0%' },
          '100%': { width: '100%' },
        },
        'liquid-fill': {
          '0%': { transform: 'translateY(100%) scaleY(1)' },
          '50%': { transform: 'translateY(0%) scaleY(1.1)' },
          '100%': { transform: 'translateY(0%) scaleY(1)' },
        },
        'wave-fill': {
          '0%': { 
            transform: 'translateY(100%)',
            borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%'
          },
          '25%': { 
            transform: 'translateY(50%)',
            borderRadius: '70% 30% 50% 50% / 30% 60% 70% 40%'
          },
          '50%': { 
            transform: 'translateY(0%)',
            borderRadius: '50% 50% 60% 40% / 60% 40% 50% 50%'
          },
          '75%': { 
            transform: 'translateY(0%)',
            borderRadius: '40% 60% 50% 50% / 50% 50% 40% 60%'
          },
          '100%': { 
            transform: 'translateY(0%)',
            borderRadius: '60% 40% 70% 30% / 40% 60% 50% 50%'
          },
        },
        'wave-continuous': {
          '0%, 100%': { 
            borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%'
          },
          '25%': { 
            borderRadius: '70% 30% 50% 50% / 30% 60% 70% 40%'
          },
          '50%': { 
            borderRadius: '50% 50% 60% 40% / 60% 40% 50% 50%'
          },
          '75%': { 
            borderRadius: '60% 40% 50% 50% / 50% 50% 40% 60%'
          },
        },
      },
      animation: {
        breathe: 'breathe 4s ease-in-out infinite',
        float: 'float 6s ease-in-out infinite',
        shine: 'shine 8s linear infinite',
        heartbeat: 'heartbeat 4.5s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.8s ease-out forwards',
        'underline-expand': 'underline-expand 1.5s ease-out 0.8s forwards',
        'liquid-fill': 'liquid-fill 0.6s ease-out forwards',
        'wave-fill': 'wave-fill 0.8s ease-out forwards',
        'wave-continuous': 'wave-continuous 3s ease-in-out infinite',
      },
    },
  },

  plugins: [],
};