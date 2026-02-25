import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import createVitePlugins from './vite/plugins'

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd())
  const { VITE_APP_BASE_ROUTE, VITE_APP_ACTUAL_API, VITE_APP_PORT, VITE_APP_ACTUAL_API_PERISSION } = env

  return {
    define: {
      // 将代码中的 'process.env.NODE_ENV' 替换为当前模式的字符串
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV),
      // 如果需要，也可以定义一个完整的 process 对象
      'process.env': JSON.stringify(process.env)
    },
    base: VITE_APP_BASE_ROUTE,
    plugins: createVitePlugins(env, command === 'build'),
    resolve: {
      // https://cn.vitejs.dev/config/#resolve-alias
      alias: {
        // 设置路径
        '~': path.resolve(__dirname, './'),
        '@api': path.resolve(__dirname, './lib/api'),
        // 设置别名
        '@': path.resolve(__dirname, './lib'),
        '@lib': path.resolve(__dirname, './lib'),
        '@const': path.resolve(__dirname, './src/utils/constant'),
        '@qiyin': path.resolve(__dirname, '../../packages/qiyin'),
        Svg: path.resolve(__dirname, './src/assets/svg')
      },
      // https://cn.vitejs.dev/config/#resolve-extensions
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
    },
    server: {
      port: +VITE_APP_PORT,
      host: true,
      open: false,
      hmr: true,
      proxy: {
        // https://cn.vitejs.dev/config/#server-proxy
        '/erp-api': {
          target: VITE_APP_ACTUAL_API,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/erp-api/, '')
        },
        '/permission-api': {
          target: VITE_APP_ACTUAL_API_PERISSION,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/permission-api/, '')
        }
      }
    },
    build: {
      // 启用库模式
      lib: {
        // 库的入口文件
        entry: path.resolve(__dirname, 'index.js'),
        // 库的名称，在 UMD 格式下会作为全局变量名
        name: 'ludan', // 建议使用驼峰命名
        // 生成的包文件名，可以根据格式动态命名
        fileName: (format) => `ludan.${format}.js`, // 例如：your-component-lib.es.js, your-component-lib.umd.js
        // 默认会生成 es (ESM) 和 umd (UMD) 两种格式。可以指定: ['es', 'umd', 'cjs']
      },
      // Rollup 选项
      rollupOptions: {
        // 确保外部化那些你不想打包进库的依赖
        // 例如 Vue 是一个 peerDependency，不应该被打包进你的库
        external: [
         'vue'
        ],
        output: {
          // 在 UMD/IIFE 构建模式下，为外部化的依赖提供一个全局变量名
          globals: {
            vue: 'Vue'
          },
          // 可选：在打包时将 CSS 提取为单独的文件
          assetFileNames: (assetInfo) => {
            return assetInfo.name
          }
        }
      }
    },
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
  }
})
