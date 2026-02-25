import type { UserConfigExport } from 'vite'
import Inspect from 'vite-plugin-inspect'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import importToCDN from 'vite-plugin-cdn-import'

const getConfig = () => {
  return {
    plugins: [Inspect()],
    build: {
      rollupOptions: {
        external: ['@qiyinlib/ludan'],
        output: {
          paths: {
            // echarts:
            //   'https://lf6-cdn-tos.bytecdntp.com/cdn/expire-1-M/echarts/5.3.0-rc.1/echarts.min.js'
          },
          manualChunks(id, { getModuleInfo }) {
            if (id.includes('node_modules/')) {
              return 'vendor'
            } else {
              return 'index'
            }
          }
        }
      }
    },
    server: {
      proxy: {
        // https://cn.vitejs.dev/config/#server-proxy
        '/permission-api': {
          target: 'http://192.168.22.102:31400',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/permission-api/, '')
        }
      }
    }
  }
}

export default getConfig
