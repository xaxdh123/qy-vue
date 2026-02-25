import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import AutoImport from 'unplugin-auto-import/vite'
import { UnifiedViteWeappTailwindcssPlugin as uvtw } from 'weapp-tailwindcss/vite'
import { WeappTailwindcssDisabled } from './platform'
import postcssPlugins from './postcss.config.cjs'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    // https://cn.vitejs.dev/config/#resolve-alias
    alias: {
      // 设置路径
      '~': path.resolve(__dirname, './'),
      '@api': path.resolve(__dirname, './src/api/generated__'),
      // 设置别名
      '@': path.resolve(__dirname, './src'),
      '@const': path.resolve(__dirname, './src/utils/constant'),
      '@qiyin': path.resolve(__dirname, '../qiyin'),
      Svg: path.resolve(__dirname, './src/assets/svg')
    },
    // https://cn.vitejs.dev/config/#resolve-extensions
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
  },
  // uvtw 一定要放在 uni 后面
  plugins: [
    uni(),
    uvtw({
      rem2rpx: true,
      disabled: WeappTailwindcssDisabled
    }),
    AutoImport({
      imports: ['vue', 'uni-app', 'pinia'],
      dts: './src/auto-imports.d.ts',
      eslintrc: {
        enabled: true
      }
    })
  ],
  // 内联 postcss 注册 tailwindcss
  css: {
    postcss: {
      plugins: postcssPlugins
    }
  },
  transpileDependencies:['@dcloudio/uni-ui']
})
