import { login, logout, getInfo, loginWx } from '@/api/login'
import { injectDeps } from '@qiyin/frame/store'
import userStore from '@qiyin/frame/store/modules/user'
import { setToken } from '@/utils/auth'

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
    }),
    loginWx(code) {
      return new Promise((resolve, reject) => {
        loginWx({ code })
          .then((res) => {
            if (res.code === 200) {
              setToken(res.token)
              this.token = res.token
              resolve()
            } else {
              reject(res.msg)
            }
          })
          .catch((error) => {
            reject(error)
          })
      })
    }
  }
})

export default useUserStore
