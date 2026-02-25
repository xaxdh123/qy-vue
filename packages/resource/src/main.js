import { createApp } from 'vue'
import { main } from '@qiyin/frame/main'

import router from './router'
import Cookies from 'js-cookie'
import '@/assets/styles/index.scss' // global css
import ElementPlus from 'element-plus'
import locale from 'element-plus/es/locale/lang/zh-cn' // 中文语言
import 'element-plus/dist/index.css'
import './index.css'

import App from './App'
import store from './store'
import directive from '@qiyin/frame/directive' // directive
import contextmenu from 'v-contextmenu'
import 'v-contextmenu/dist/themes/default.css'
import { setGlobalOptions } from 'vue-request'
import Pagination from '@qiyin/components/Pagination'


import { QuillEditor } from '@vueup/vue-quill'

import '@vueup/vue-quill/dist/vue-quill.snow.css'
// OR | AND
import '@vueup/vue-quill/dist/vue-quill.bubble.css'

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

const app = createApp(App)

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

app.use(store)
app.use(router)
app.use(plugins)
app.use(elementIcons)
app.use(contextmenu)
app.component('SvgIcon', SvgIcon)
app.component('QuillEditor', QuillEditor)
app.component('Pagination', Pagination)
app.use(ElementPlus, {
  locale,
  // 支持 large、default、small
  size: Cookies.get('size') || 'default'
})

directive(app)

app.mount('#app')
main(app)
