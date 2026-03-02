import auth from '@qiyin/frame/plugins/auth'
import Layout from '@qiyin/frame/layout/index'
import ParentView from '@qiyin/frame/components/ParentView'
import InnerLink from '@qiyin/frame/layout/components/InnerLink'

// 遍历后台传来的路由字符串，转换为组件对象
function filterAsyncRouter(
  asyncRouterMap,
  modules,
  lastRouter = false,
  type = false
) {
  return asyncRouterMap.filter((route) => {
    if (type && route.children) {
      route.children = filterChildren(route.children)
    }
    if (route.component) {
      // Layout ParentView 组件特殊处理
      if (route.component === 'Layout') {
        route.component = () => import('@/layout/index.vue')
      } else if (route.component === 'ParentView') {
        route.component = ParentView
      } else if (route.component === 'InnerLink') {
        route.component = InnerLink
      } else {
        route.component = loadView(modules, route.component)
      }
    }
    if (route.children != null && route.children && route.children.length) {
      route.children = filterAsyncRouter(route.children, modules, route, type)
    } else {
      delete route.children
      delete route.redirect
    }
    return true
  })
}

function filterChildren(childrenMap, lastRouter = false) {
  let children = []
  childrenMap.forEach((el, index) => {
    if (el.children && el.children.length) {
      if (el.component === 'ParentView' && !lastRouter) {
        el.children.forEach((c) => {
          c.path = el.path + '/' + c.path
          if (c.children && c.children.length) {
            children = children.concat(filterChildren(c.children, c))
            return
          }
          children.push(c)
        })
        return
      }
    }
    if (lastRouter) {
      el.path = lastRouter.path + '/' + el.path
    }
    children = children.concat(el)
  })
  return children
}

// 动态路由遍历，验证是否具备权限
export function filterDynamicRoutes(routes) {
  const res = []
  routes.forEach((route) => {
    if (route.permissions) {
      if (auth.hasPermiOr(route.permissions)) {
        res.push(route)
      }
    } else if (route.roles) {
      if (auth.hasRoleOr(route.roles)) {
        res.push(route)
      }
    }
  })
  return res
}

export const loadView = (modules, view) => {
  let res
  for (const path in modules) {
    const dir = path.split('views/')[1].split('.vue')[0]
    if (dir === view) {
      res = () => modules[path]()
    }
  }
  return res
}

export default {
  state: {
    routes: [],
    addRoutes: [],
    defaultRoutes: [],
    topbarRouters: [],
    sidebarRouters: []
  },
  actions: (deps) => {
    return {
      setRoutes(routes) {
        this.addRoutes = routes
        this.routes = deps.constantRoutes.concat(routes)
      },
      setDefaultRoutes(routes) {
        this.defaultRoutes = deps.constantRoutes.concat(routes)
      },
      setTopbarRoutes(routes) {
        this.topbarRouters = routes
      },
      setSidebarRouters(routes) {
        this.sidebarRouters = routes
      },
      generateRoutes(roles) {
        return new Promise((resolve) => {
          // 向后端请求路由数据
          deps.getRouters().then((res) => {
            const sdata = JSON.parse(JSON.stringify(res.data))
            const rdata = JSON.parse(JSON.stringify(res.data))
            const defaultData = JSON.parse(JSON.stringify(res.data))
            const sidebarRoutes = filterAsyncRouter(sdata, deps.modules)
            const rewriteRoutes = filterAsyncRouter(
              rdata,
              deps.modules,
              false,
              true
            )
            const defaultRoutes = filterAsyncRouter(defaultData, deps.modules)
            const asyncRoutes = filterDynamicRoutes(deps.dynamicRoutes)
            asyncRoutes.forEach((route) => {
              deps.router.addRoute(route)
            })

            this.setRoutes(rewriteRoutes)
            // 将 constantRoutes 中与 sidebarRoutes name 相同的数据的 children 合并到 sidebarRoutes，并移除此 constantRoutes 项
            for (let i = deps.constantRoutes.length - 1; i >= 0; i--) {
              const constantRoute = deps.constantRoutes[i]
              if (constantRoute.path) {
                const sidebarRoute = sidebarRoutes.find(r => r.path === constantRoute.path)
                if (sidebarRoute) {
                  // 合并 children
                  if (!sidebarRoute.children) sidebarRoute.children = []
                  if (Array.isArray(constantRoute.children)) {
                    sidebarRoute.children = sidebarRoute.children.concat(constantRoute.children)
                  }
                  // 删除 constantRoutes 项
                  deps.constantRoutes.splice(i, 1)
                }
              }
            }
            console.log(deps.constantRoutes, sidebarRoutes)
            this.setSidebarRouters(deps.constantRoutes.concat(sidebarRoutes))

            this.setDefaultRoutes(sidebarRoutes)
            this.setTopbarRoutes(defaultRoutes)
            resolve(rewriteRoutes)
          })
        })
      }
    }
  }
}
