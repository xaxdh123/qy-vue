import { createWebHistory, createRouter } from 'vue-router'

/**
 * Note: 路由配置项
 *
 * hidden: true                     // 当设置 true 的时候该路由不会再侧边栏出现 如401，login等页面，或者如一些编辑页面/edit/1
 * alwaysShow: true                 // 当你一个路由下面的 children 声明的路由大于1个时，自动会变成嵌套的模式--如组件页面
 *                                  // 只有一个时，会将那个子路由当做根路由显示在侧边栏--如引导页面
 *                                  // 若你想不管路由下面的 children 声明的个数都显示你的根路由
 *                                  // 你可以设置 alwaysShow: true，这样它就会忽略之前定义的规则，一直显示根路由
 * redirect: noRedirect             // 当设置 noRedirect 的时候该路由在面包屑导航中不可被点击
 * name:'router-name'               // 设定路由的名字，一定要填写不然使用<keep-alive>时会出现各种问题
 * query: '{"id": 1, "name": "ry"}' // 访问路由的默认传递参数
 * roles: ['admin', 'common']       // 访问路由的角色权限
 * permissions: ['a:a:a', 'b:b:b']  // 访问路由的菜单权限
 * meta : {
    noCache: true                   // 如果设置为true，则不会被 <keep-alive> 缓存(默认 false)
    title: 'title'                  // 设置该路由在侧边栏和面包屑中展示的名字
    icon: 'svg-name'                // 设置该路由的图标，对应路径src/assets/icons/svg
    breadcrumb: false               // 如果设置为false，则不会在breadcrumb面包屑中显示
    activeMenu: '/system/user'      // 当路由设置了该属性，则会高亮相对应的侧边栏。
  }
 */

// 公共路由
export const constantRoutes = [
  // {
  //   path: '/redirect',
  //   component: shouye,
  //   hidden: true,
  //   children: [
  //     {
  //       path: '/redirect/:path(.*)',
  //       component: () => import('@/views/redirect/index.vue')
  //     }
  //   ]
  // },
  {
    path: '/401',
    component: () => import('@/views/error/401'),
    hidden: true
  },
  {
    path: '/login',
    component: () => import('@/views/login/index.vue'),
    name: 'Login',
    meta: { title: '登录', icon: 'dashboard', affix: false }
  },
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@qiyin/components/page/404'),
    hidden: true
  },
  {
    path: '/index',
    component: () => import('@/views/home/index.vue'),
    name: 'Index',
    meta: { title: '官网首页', icon: 'dashboard', affix: false }
  },
  {
    path: '/service',
    component: () => import('@/views/supportService/index.vue'),
    name: 'Service',
    meta: { title: '服务与支持', icon: 'dashboard', affix: false }
  },
  {
    path: '/suggestion',
    component: () => import('@/views/suggestion/index.vue'),
    name: 'Suggestion',
    meta: { title: '反馈中心', icon: 'dashboard', affix: false }
  },
  {
    path: '/about',
    component: () => import('@/views/aboutUs/index'),
    name: 'About',
    redirect: '/about',
    children: [
      {
        path: '/about',
        component: () => import('@/views/aboutUs/index'),
        name: 'About',
        meta: { title: '关于我们', icon: 'dashboard', affix: false }
      }
    ]
  },
  {
    path: '/design',
    component: () => import('@/views/design/index.vue'),
    name: 'Design',
    meta: { title: '文件设计', icon: 'dashboard', affix: false }
  },
  {
    path: '/cut',
    component: () => import('@/views/cutImg/index.vue'),
    hidden: true,
    meta: { title: '抠图', icon: 'dashboard', affix: false }
  },
  {
    path: '/draw',
    component: () => import('@/views/draw2d/index.vue'),
    hidden: true,
    meta: { title: '图片设计', icon: 'dashboard', affix: false }
  },
  {
    path: '/random',
    component: () => import('@/views/randomBall/index.vue'),
    hidden: true,
    meta: { title: '年会抽奖', icon: 'dashboard', affix: false }
  },

  {
    path: '',
    component: () => import('@/views/index.vue'),
    redirect: '/index',
    children: [
      {
        path: '/market',
        component: () => import('@/views/shopping/index.vue'),
        name: 'Market',
        meta: { title: '全部结果', icon: 'dashboard', affix: true }
      },
      {
        path: '/search',
        component: () => import('@/views/home/search.vue'),
        name: 'Search',
        meta: { title: '搜索', icon: 'dashboard', affix: false }
      },
      {
        path: '/user',
        component: () => import('@/views/goodsDetail/index'),
        name: 'User',
        redirect: '/user/prefix',
        children: [
          {
            path: '/user/prefix',
            component: () => import('@/views/goodsDetail/detail/index.vue'),
            name: 'Prefix',
            meta: { title: '个人中心', icon: 'dashboard', affix: false }
          },
          {
            path: '/user/myOrder',
            component: () => import('@/views/goodsDetail/order/index.vue'),
            name: 'MyOrder',
            meta: { title: '我的订单', icon: 'dashboard', affix: false }
          },
          {
            path: '/user/detail',
            component: () =>
              import('@/views/goodsDetail/orderDetail/index.vue'),
            name: 'Detail',
            meta: { title: '订单详情', icon: 'dashboard', affix: false }
          },
          {
            path: '/user/afterSale',
            component: () => import('@/views/goodsDetail/afterSale/index.vue'),
            name: 'AfterSale',
            meta: { title: '申请售后', icon: 'dashboard', affix: false }
          },

          {
            path: '/user/adressList',
            component: () => import('@/views/adress/index'),
            name: 'AdressList',
            meta: { title: '地址列表', icon: 'dashboard', affix: false }
          },

          {
            path: '/user/topUp',
            component: () => import('@/views/goodsDetail/topUp/index.vue'),
            name: 'TopUp',
            meta: { title: '账户充值', icon: 'dashboard', affix: false }
          },
          {
            path: '/user/transaction',
            component: () =>
              import('@/views/goodsDetail/transaction/index.vue'),
            name: 'Transaction',
            meta: { title: '交易记录', icon: 'dashboard', affix: false }
          },
          {
            path: '/user/integral',
            component: () => import('@/views/goodsDetail/integral/index.vue'),
            name: 'Integral',
            meta: { title: '积分记录', icon: 'dashboard', affix: false }
          }
        ]
      },

      {
        path: '/goodsInfo',
        component: () => import('@/views/goodsInfo/index'),
        name: 'GoodsInfo',
        meta: { title: '商品详情', icon: 'dashboard', affix: false }
      },
      {
        path: '/confirmOrderInformation',
        component: () => import('@/views/confirmOrderInformation/index'),
        name: 'ConfirmOrderInformation',
        meta: { title: '确认订单信息', icon: 'dashboard', affix: false }
      },
      {
        path: '/payment',
        component: () => import('@/views/payment/index'),
        name: 'Payment',
        meta: { title: '订单支付', icon: 'dashboard', affix: false }
      },
      {
        path: '/supplement',
        component: () => import('@/views/supplement/index'),
        name: 'Supplement',
        meta: { title: '补款', icon: 'dashboard', affix: false }
      },
      {
        path: '/refund',
        component: () => import('@/views/refund/index'),
        name: 'Refund',
        meta: { title: '退货详情', icon: 'dashboard', affix: false }
      },
      {
        path: '/aftersaleDetail',
        component: () => import('@/views/aftersaleDetail/index'),
        name: 'AftersaleDetail',
        meta: { title: '售后单详情', icon: 'dashboard', affix: false }
      },
      {
        path: '/phonePay',
        component: () => import('@/views/phonePay/index'),
        name: 'PhonePay'
      }
    ]
  }
]

// 动态路由，基于用户权限动态去加载
export const dynamicRoutes = []

const router = createRouter({
  history: createWebHistory(),
  routes: constantRoutes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

export default router
