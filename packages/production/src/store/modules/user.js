import { login, logout, getInfo } from '@/api/login'
import { injectDeps } from '@qiyin/frame/store'
import userStore from '@qiyin/frame/store/modules/user'
import to from 'await-to-js'

const useUserStore = defineStore('user', {
  state: () => ({
    ...injectDeps(userStore.state),
    avaliableIP: localStorage.getItem('avaliableIP')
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
    getFileServerIP() {
      return new Promise(async (resolve, reject) => {
        if (this.avaliableIP) return resolve(this.avaliableIP)
        const [err, res] = await to(RequestAPI.getRealFileServer())
        if (err) reject(err)
        const requestList = res.data.loop_list.map(
          (ip) =>
            new Promise(async (resolve, reject) => {
              const [pingErr, pingRes] = await to(
                fetch(res.data.ping_api.replace('${ip}', ip))
              )
              if (!pingErr) {
                resolve(ip)
              }
            })
        )
        const ip = await Promise.race(requestList)
        localStorage.setItem('avaliableIP', ip)
        this.avaliableIP = ip
      })
    }

  }
})

export default useUserStore
