import { injectDeps } from '@qiyin/frame/store'
import stateStore from '@qiyin/frame/store/modules/state'

const useStateStore = defineStore('state', {
  state: () => ({
    ...injectDeps(stateStore.state),
    transformData: null,
    tabObject: {
      oldTab: 'one',
      newTab: 'one'
    }
  }),
  getters: {
    ...injectDeps(stateStore.getters)
  },
  actions: {
    ...injectDeps(stateStore.actions),
    setTransform(data) {
      this.transformData = data
    }
  }
})

export default useStateStore
