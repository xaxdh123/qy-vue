import { ElMessage } from 'element-plus'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken, setToken } from '@qiyin/frame/utils/auth'
import { isHttp } from '@qiyin/frame/utils/validate'
import { isRelogin } from '@qiyin/frame/utils/request'
import useUserStore from '@/store/modules/user'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'
import { getSystem } from '@qiyin/utils'

NProgress.configure({ showSpinner: false })

const whiteList = ['Login', 'Register','WfRecord', 'AddInvoice', 'AddFinancial']

export default function routeGuard(router,afterLogin) {
  router.beforeEach((to, from, next) => {
    NProgress.start()

    const params = new URLSearchParams(location.search)
    if (!params.get('redirect') && params.get('token')) {
      setToken(params.get('token'))
      params.delete('token')
    }

    if (getToken()) {
      to.meta.title && useSettingsStore().setTitle(to.meta.title)
      /* has token */
      if (to.path === '/login') {
        next({ path: '/' })
        NProgress.done()
      } else {
        if (useUserStore().roles.length === 0) {
          isRelogin.show = true
          // 判断当前用户是否已拉取完user_info信息
          useUserStore()
            .getInfo()
            .then(() => {
              isRelogin.show = false
              usePermissionStore()
                .generateRoutes()
                .then((accessRoutes) => {
                  // 给路由的meta对象添加hidde属性
                  function addHideValue(allRoutes) {
                    for (let j = 0; j < allRoutes.length; j++) {
                      ;(allRoutes[j].meta = allRoutes[j].meta ?? {}).hidden =
                        allRoutes[j].hidden // 添加hidden
                      if (allRoutes[j].children) {
                        addHideValue(allRoutes[j].children)
                      }
                    }
                    return allRoutes
                  }
                  // 调给路由meta赋值函数
                  const temp = addHideValue(accessRoutes)
                  // 根据roles权限生成可访问的路由表
                  temp.forEach((route) => {
                    if (!isHttp(route.path)) {
                      router.addRoute(route) // 动态添加可访问路由表
                    }
                  })
                  next({ ...to, replace: true }) // hack方法 确保addRoutes已完成
                })
              afterLogin?.()
            })
            .catch((err) => {
              useUserStore()
                .logOut()
                .then(() => {
                  ElMessage.error(err)
                  next({ path: '/' })
                })
            })
        } else {
          next()
        }
      }
    } else {
      // 没有token
      if (whiteList.indexOf(to.name) !== -1 || to.path === '/panel/wfRecord2') {
        // 在免登录白名单，直接进入
        next()
      } 
      else {
        location.replace(
          `${getSystem('permission')}login?redirect=${encodeURIComponent(`${location.origin}${to.href}`)}`
        )
        NProgress.done()
      }
    }
  })

  router.afterEach(() => {
    NProgress.done()
  })
}
