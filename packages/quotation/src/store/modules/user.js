import { login, logout, getInfo } from '@/api/login'
import { injectDeps } from '@qiyin/frame/store'
import userStore from '@qiyin/frame/store/modules/user'

const useUserStore = defineStore('user', {
  state: () => ({
    ...injectDeps(userStore.state)
  }),
  getters: {
    ...injectDeps(userStore.getters)
  },
  actions: {
    ...injectDeps(userStore.actions, {
      login,
      logout,
      getInfo
    })
  }
})

export default useUserStore
