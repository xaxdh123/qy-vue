const { addDynamicIconSelectors } = require('@iconify/tailwind')
/** @type {import('tailwindcss').Config} */
module.exports = {
  corePlugins: {
    preflight: false
  },
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
    '../qiyin/**/*.{vue,js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        primary: 'var(--el-color-primary)',
        appMain: 'var(--bgColor-dark)',
        appText: '#fff',
        appText2: '#77b86d',
        appGreen: '#ff6700',
        lightGreen: '#ffedd5',
        borderColor: 'var(--border-color)'
      },
      backgroundColor: {
        primary: 'var(--el-color-primary)',
        wxBgColor: '#f7f7f7',
        appBgColor: '#f5f5f5'
      },
      width: {
        70: '70%',
        19: '19%',
        30: '30%'
      },
      /**
       * 查询表单底部对齐输入组件的margin-top
       */
      margin: {
        /**
         * qy-query-form的size为small
         */
        'qf-sm': '26px 0 0 0'
      },
      fontSize: {
        10: '10px'
      },
      boxShadow: {
        12: '0px 0px 12px rgba(0, 0, 0, 0.12)'
      },
      lineHeight: {
        50: '50px'
      }
    },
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
      // => @media (max-width: 639px) { ... }，

      pc: { min: '701px' },
      // => @media (max-width: 651px) { ... }

      mobile2XL: { max: '700px' },
      // => @media (max-width: 650px) { ... }

      mobile: { max: '550px' }
      // => @media (max-width: 380px) { ... }
    }
  },
  plugins: [addDynamicIconSelectors()]
}
