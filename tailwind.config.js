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
    },
  },

  plugins: [],
};