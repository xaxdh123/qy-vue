import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import importToCDN from 'vite-plugin-cdn-import'

export default [
  AutoImport({
    resolvers: [ElementPlusResolver()]
  }),
  Components({
    resolvers: [ElementPlusResolver()]
  }),
  importToCDN({
    enableInDevMode: true,
    modules: [
      {
        name: 'xlsx',
        var: 'XLSX',
        path: 'https://static-1324665643.cos.ap-nanjing.myqcloud.com/%5B0.18.2%5Dxlsx.core.min.js'
      },
      {
        name: 'html2canvas',
        var: 'html2canvas',
        path: 'https://static-1324665643.cos.ap-nanjing.myqcloud.com/%5B1.4.1%5Dhtml2canvas.min.js'
      },
      {
        name: 'echarts',
        var: 'echarts',
        path: 'https://static-1324665643.cos.ap-nanjing.myqcloud.com/%5B5.3.0-rc.1%5Decharts.simple.min.js',
      },
      {
        name: 'pinyin-pro',
        var: 'pinyinPro',
        path: 'https://static-1324665643.cos.ap-nanjing.myqcloud.com/%5B3.27.0%5Dpinyin-pro.js'
      },
      {
        name: 'pako',
        var: 'pako',
        path: 'https://static-1324665643.cos.ap-nanjing.myqcloud.com/%5B2.1.0%5Dpako.min.js'
      }
      // {
      //   name: '@qiyinlib/ludan',
      //   var: 'ludan',
      //   path: 'https://static-1324665643.cos.ap-nanjing.myqcloud.com/ludan.umd.js'
      // }
    ]
  })
]
