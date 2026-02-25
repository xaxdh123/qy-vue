import { App } from 'vue'
import QyListPage from './index.vue'

QyListPage.install = (app: App) => {
  app.component('QyListPage', QyListPage)
}

export default QyListPage