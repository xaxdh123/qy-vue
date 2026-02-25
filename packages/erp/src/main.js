import * as Vue from 'vue'
import { main } from '@qiyin/frame/main'

import router from './router'
import Cookies from 'js-cookie'
import '@/assets/styles/index.scss' // global css
import 'element-plus/dist/index.css'
import './index.css'
import 'quill/dist/quill.snow.css'
import App from './App'
import store from './store'
import directive from '@qiyin/frame/directive' // directive
import contextmenu from 'v-contextmenu'
import 'v-contextmenu/dist/themes/default.css'
import { setGlobalOptions } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'

// 注册指令
import plugins from './plugins' // plugins
import { download } from '@/utils/request'

// iconfont
import '@/assets/iconfont/iconfont.css'

// svg图标
import 'virtual:svg-icons-register'
import SvgIcon from '@/components/SvgIcon'
import elementIcons from '@/components/SvgIcon/svgicon'

import './permission' // permission control

import { useDict } from '@/utils/dict'
import {
  parseTime,
  resetForm,
  addDateRange,
  handleTree,
  selectDictLabel,
  selectDictLabels
} from '@/utils/ruoyi'
globalThis.Vue = Vue
const app = Vue.createApp(App)

setGlobalOptions({
  manual: true
})

// 全局方法挂载
app.config.globalProperties.useDict = useDict
app.config.globalProperties.download = download
app.config.globalProperties.parseTime = parseTime
app.config.globalProperties.resetForm = resetForm
app.config.globalProperties.handleTree = handleTree
app.config.globalProperties.addDateRange = addDateRange
app.config.globalProperties.selectDictLabel = selectDictLabel
app.config.globalProperties.selectDictLabels = selectDictLabels

// console.log(ludan, 123)
app.use(store)
app.use(router)
app.use(plugins)
app.use(elementIcons)
app.use(contextmenu)
app.component('SvgIcon', SvgIcon)
app.component('Pagination', Pagination)
//app.use(LudanComponent)
directive(app)
app.mount('#app')
main(app)

setTimeout(() => {
  // 动态加载 Ludan UMD 脚本
  const ludanScript = document.createElement('script')
  ludanScript.src =
    'https://static-1324665643.cos.ap-nanjing.myqcloud.com/ludan.umd.js'
  ludanScript.defer = true
  document.head.appendChild(ludanScript)

  let timer = setInterval(() => {
    if(!globalThis.ludan) return
    app.use(ludan)
    clearInterval(timer)
    timer = null
  }, 50)
})
