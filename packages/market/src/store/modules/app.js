import { injectDeps } from '@qiyin/frame/store'
import appStore from '@qiyin/frame/store/modules/app'

const useAppStore = defineStore('app', {
  state: () => ({
    ...injectDeps(appStore.state)
  }),
  getters: {
    ...injectDeps(appStore.getters)
  },
  actions: {
    ...injectDeps(appStore.actions)
  }
})

export default useAppStore
