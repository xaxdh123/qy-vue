import { injectDeps } from '@qiyin/frame/store'
import stateStore from '@qiyin/frame/store/modules/state'

const useStateStore = defineStore('state', {
  state: () => ({
    ...injectDeps(stateStore.state)
  }),
  getters: {
    ...injectDeps(stateStore.getters)
  },
  actions: {
    ...injectDeps(stateStore.actions)
  }
})

export default useStateStore
