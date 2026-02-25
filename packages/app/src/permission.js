import router from './router'
import { ElMessage } from 'element-plus'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from '@/utils/auth'
import { isHttp } from '@/utils/validate'
import { isRelogin } from '@/utils/request'
import { LoginDialog } from '@/components/Login'
import useUserStore from '@/store/modules/user'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'
// import { ElMessage, ElMessageBox } from 'element-plus'
NProgress.configure({ showSpinner: false })

const whiteList = [
  '/login',
  '/design',
  '/register',
  '/index',
  '/market',
  '/goodsInfo',
  '/aboutUs',
  '/about',
  '/service',
  '/',
  '/cut',
  '/draw',
  '/random'
]

router.beforeEach(async (to, from, next) => {
  NProgress.start()
  if (getToken()) {
    if (to.path !== '/login') {
      to.meta.title && useSettingsStore().setTitle(to.meta.title)
      /* has token */
      next()
    } else {
      location.href = '/index'
    }

    // if (to.path === '/login') {
    //   next({ path: to.path })
    //   NProgress.done()
    // } else {
    //   // if (useUserStore().roles.length === 0) {
    //   //   isRelogin.show = true
    //   //   // 判断当前用户是否已拉取完user_info信息
    //   //   useUserStore()
    //   //     .getInfo()
    //   //     .then(() => {
    //   //       isRelogin.show = false
    //   //       usePermissionStore()
    //   //         .generateRoutes()
    //   //         .then((accessRoutes) => {
    //   //           // 根据roles权限生成可访问的路由表
    //   //           accessRoutes.forEach((route) => {
    //   //             if (!isHttp(route.path)) {
    //   //               router.addRoute(route) // 动态添加可访问路由表
    //   //             }
    //   //           })
    //   //           next({ ...to, replace: true }) // hack方法 确保addRoutes已完成
    //   //         })
    //   //     })
    //   //     .catch((err) => {
    //   //       useUserStore()
    //   //         .logOut()
    //   //         .then(() => {
    //   //           ElMessage.error(err)
    //   //           next({ path: '/' })
    //   //         })
    //   //     })
    //   // } else {

    //   // }

    // }
  } else {
    // 没有token
    if (whiteList.indexOf(to.path) !== -1) {
      // 在免登录白名单，直接进入
      next()
    } else {
      // ElMessageBox.confirm(
      //   '登录状态已过期，您可以继续留在该页面，或者重新登录',
      //   '系统提示',
      //   {
      //     confirmButtonText: '重新登录',
      //     cancelButtonText: '取消',
      //     type: 'warning'
      //   }
      // )
      //   .then(() => {
      //     isRelogin.show = false
      //     useUserStore()
      //       .logOut()
      //       .then(() => {

      //       })
      //   })
      //   .catch(() => {})

      // const host = `${location.protocol}//${location.hostname}:${location.port}`

      // location.replace(`${host}/login?redirect=${location.origin}${to.href}`)
      // location.replace(`${host}/login?redirect=${location.origin}${to.href}`)

      // 记录目标路由
      const redirectPath = to.fullPath

      // 先跳回之前页面（from）
      next(from.fullPath || '/')

      console.log('打开了')
      // 弹窗登录
      LoginDialog.show()
        .then(() => {
          // 登录成功后跳转到目标路由
          router.replace(redirectPath)
        })
        .catch(() => {
          // 登录失败或取消，不跳转
        })

      NProgress.done()
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})
