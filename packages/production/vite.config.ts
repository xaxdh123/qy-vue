import { defineConfig, loadEnv, mergeConfig } from 'vite'
import path from 'path'
import createVitePlugins from './vite/plugins'
import defaultConfig from '../../vite.config'
import importToCDN from 'vite-plugin-cdn-import'

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd())
  const { VITE_APP_BASE_ROUTE, VITE_APP_ACTUAL_API, VITE_APP_PORT } = env

  return mergeConfig(defaultConfig(), {
    // 部署生产环境和开发环境下的URL。
    // 默认情况下，vite 会假设你的应用是被部署在一个域名的根路径上
    // 例如 https://www.ruoyi.vip/。如果应用被部署在一个子路径上，你就需要用这个选项指定这个子路径。例如，如果你的应用被部署在 https://www.ruoyi.vip/admin/，则设置 baseUrl 为 /admin/。
    base: VITE_APP_BASE_ROUTE,
    plugins: [
      ...createVitePlugins(env, command === 'build'),
      importToCDN({
        modules: [
          {
            name: 'COS',
            var: 'COS',
            path: 'https://static-1324665643.cos.ap-nanjing.myqcloud.com/cos-js-sdk.min.js'
          }
        ]
      })
    ],
    build: {
      commonjsOptions: {}
    },
    resolve: {
      // https://cn.vitejs.dev/config/#resolve-alias
      alias: {
        // 设置路径
        '~': path.resolve(__dirname, './'),
        '@api': path.resolve(__dirname, './src/api/__generated__'),
        // 设置别名
        '@': path.resolve(__dirname, './src'),
        '@const': path.resolve(__dirname, './src/utils/constant'),
        '@qiyin': path.resolve(__dirname, '../qiyin'),
        Svg: path.resolve(__dirname, './src/assets/svg')
      },
      // https://cn.vitejs.dev/config/#resolve-extensions
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    // vite 相关配置
    server: {
      port: +VITE_APP_PORT,
      host: true,
      open: true,
      hmr: true,
      proxy: {
        // https://cn.vitejs.dev/config/#server-proxy
        '/production-api': {
          target: VITE_APP_ACTUAL_API,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/production-api/, '')
        }
      }
    },
    // fix:error:stdin>:7356:1: warning: "@charset" must be the first rule in the file
    css: {
      postcss: {
        plugins: [
          {
            postcssPlugin: 'internal:charset-removal',
            AtRule: {
              charset: (atRule) => {
                if (atRule.name === 'charset') {
                  atRule.remove()
                }
              }
            }
          },
          require('tailwindcss'),
          require('autoprefixer')
        ]
      }
    }
  })
})
