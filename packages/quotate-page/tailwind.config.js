const config = require('../../tailwind.config')
/** @type {import('tailwindcss').Config} */
module.exports = {
  ...config,
  theme: {
    ...config.theme,
    screens: {
      '2xl': { max: '1535px' },
      // => @media (max-width: 1535px) { ... }

      xl: { max: '1279px' },
      // => @media (max-width: 1279px) { ... }

      lg: { max: '1023px' },
      // => @media (max-width: 1023px) { ... }

      md: { max: '767px' },
      // => @media (max-width: 767px) { ... }

      sm: { max: '639px' },
      // => @media (max-width: 639px) { ... }

      pc: { min: '701px' },
      // => @media (max-width: 651px) { ... }

      mobile2XL: { max: '700px' },
      // => @media (max-width: 650px) { ... }

      mobile: { max: '550px' }
      // => @media (max-width: 380px) { ... }
    }
  }
}
