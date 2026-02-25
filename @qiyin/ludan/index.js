import LudanComponent from './lib/ludan/index.vue'
import 'element-plus/dist/index.css'
import './lib/ludan/style.css'

export default {
  install(app) {
    app.component('LudanComponent', LudanComponent)
  }
}