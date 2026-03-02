import router, { constantRoutes, dynamicRoutes } from '@/router'
import { getRouters } from '@/api/menu'
import { injectDeps } from '@qiyin/frame/store'
import permissionStore from '@qiyin/frame/store/modules/permission'
// 匹配views里面所有的.vue文件
const modules = import.meta.glob('./../../views/**/*.vue')

const usePermissionStore = defineStore('permission', {
  state: () => ({
    ...injectDeps(permissionStore.state)
  }),
  actions: {
    ...injectDeps(permissionStore.actions, {
      getRouters,
      dynamicRoutes,
      constantRoutes,
      router,
      modules
    })
  }
})

export default usePermissionStore
