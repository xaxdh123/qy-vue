import { login, logout, getInfo } from '@/api/login'
import { injectDeps } from '@qiyin/frame/store'
import userStore from '@qiyin/frame/store/modules/user'
import { getUserShops, getErpShopList } from '@/api/login'

const useUserStore = defineStore('user', {
  state: () => ({
    ...injectDeps(userStore.state),
    shops: []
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
    async getUserShops() {
      let shops = []
      if (
        ['admin', 'manageAll', 'aftersaler', 'designAll', 'RAudit'].some((i) =>
          this.roles.includes(i)
        )
      ) {
        const res = await getErpShopList({
          page: 1,
          pageSize: 999
        })
        shops = res?.data?.records
      } else {
        const res1 = await getUserShops()
        shops = res1?.data
      }
      this.shops = shops
    },
    setUserShops(shops) {
      this.shops = shops
    }
  }
})
export default useUserStore
