import { vSelectLoadMore } from './select-load-more'

export { vSelectLoadMore }

export default {
  install(app) {
    app.directive('select-loadmore', vSelectLoadMore)
  }
}
