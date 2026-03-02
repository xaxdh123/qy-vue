import { defineConfig, loadEnv, mergeConfig } from 'vite'
import path from 'path'
import createVitePlugins from './vite/plugins'
import defaultConfig from '../../vite.config'
import { optimizeDeps } from 'vite'

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd())
  const { VITE_APP_BASE_ROUTE, VITE_APP_ACTUAL_API, VITE_APP_PORT } = env

  return mergeConfig(defaultConfig(), {
    // 部署生产环境和开发环境下的URL。
    // 默认情况下，vite 会假设你的应用是被部署在一个域名的根路径上
    // 例如 https://www.ruoyi.vip/。如果应用被部署在一个子路径上，你就需要用这个选项指定这个子路径。例如，如果你的应用被部署在 https://www.ruoyi.vip/admin/，则设置 baseUrl 为 /admin/。
    base: VITE_APP_BASE_ROUTE,
    plugins: createVitePlugins(env, command === 'build'),
    test: {
      include: ['packages/qiyin/components/productPreview/__tests__/index.tsx'],
      testTimeout: 30000,
      setupFiles: [path.resolve(__dirname, './vitest.setup.ts')],
      // 启用类似 jest 的全局测试 API
      globals: true,
      // 使用 happy-dom 模拟 DOM
      // 这需要你安装 happy-dom 作为对等依赖（peer dependency）
      environment: 'happy-dom',
      env: loadEnv(mode, process.cwd(), '')
    },
    resolve: {
      // https://cn.vitejs.dev/config/#resolve-alias
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@qiyin': path.resolve(__dirname, '../qiyin')
      },
      // https://cn.vitejs.dev/config/#resolve-extensions
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    build: {
      sourcemap: true
    },
    // vite 相关配置
    server: {
      port: +VITE_APP_PORT,
      host: true,
      open: true,
      hmr: true,

      proxy: {
        // https://cn.vitejs.dev/config/#server-proxy
        '/quotation-api': {
          target: VITE_APP_ACTUAL_API,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/quotation-api/, '')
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
    },
    optimizeDeps: {
      exclude: ['echarts']
    },
    define: {
      // 设置 __VUE_PROD_HYDRATION_MISMATCH_DETAILS__ 为 false
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false
    }
  })
})
