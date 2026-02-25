import { injectDeps } from '@qiyin/frame/store'
import userStore from '@qiyin/frame/store/modules/user'

const useUserStore = defineStore('user', {
  state: () => ({
    ...injectDeps(userStore.state),
    shops: []
  }),
  getters: {
    ...injectDeps(userStore.getters)
  },
  actions: {
    ...injectDeps(userStore.actions)
  }
})
export default useUserStore
