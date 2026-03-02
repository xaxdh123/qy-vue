import Cookies from 'js-cookie'
import to from 'await-to-js'
import AppAPI from '@/api/__generated__/App'

let logoPromise = null // 新增：用于合并并发请求

const useAppStore = defineStore('app', {
  state: () => ({
    sidebar: {
      opened: Cookies.get('sidebarStatus')
        ? !!+Cookies.get('sidebarStatus')
        : true,
      withoutAnimation: false,
      hide: false
    },
    device: 'desktop',
    size: Cookies.get('size') || 'default',
    bottomBarRender: null,
    logo: null,
    company: null,
    record: null,
    wzxx: null,
    wyzs: null
  }),
  actions: {
    toggleSideBar(withoutAnimation) {
      if (this.sidebar.hide) {
        return false
      }
      this.sidebar.opened = !this.sidebar.opened
      this.sidebar.withoutAnimation = withoutAnimation
      if (this.sidebar.opened) {
        Cookies.set('sidebarStatus', 1)
      } else {
        Cookies.set('sidebarStatus', 0)
      }
    },
    closeSideBar(withoutAnimation) {
      Cookies.set('sidebarStatus', 0)
      this.sidebar.opened = false
      this.sidebar.withoutAnimation = withoutAnimation
    },
    toggleDevice(device) {
      this.device = device
    },
    setSize(size) {
      this.size = size
      Cookies.set('size', size)
    },
    setBottomBarRender(render) {
      this.bottomBarRender = render
    },
    toggleSideBarHide(status) {
      this.sidebar.hide = status
    },
    async getLogo() {
      // 如果已有 logo，直接返回
      if (this.logo) return this.logo

      // 如果有未完成的请求，直接返回同一个 Promise
      if (logoPromise) return logoPromise

      // 否则发起请求，并缓存 Promise
      logoPromise = (async () => {
        if (!this.logo) {
          const [err, res] = await to(
            AppAPI.getPicList({ category: ['GC-PIC-LOGO'] })
          )
          if (!err && res && res.data && res.data['GC-PIC-LOGO']) {
            this.logo = res.data['GC-PIC-LOGO'][0]
          }
        }

        if (!this.wzxx) {
          const [err, res] = await to(
            AppAPI.getPicList({ category: ['GC-PIC-WZXX'] })
          )
          if (!err && res && res.data && res.data['GC-PIC-WZXX']) {
            this.wzxx = res.data['GC-PIC-WZXX'][0]
          }
        }

        if (!this.wyzs) {
          const [err, res] = await to(
            AppAPI.getPicList({ category: ['GC-PIC-WYZS'] })
          )
          if (!err && res && res.data && res.data['GC-PIC-WYZS']) {
            this.wyzs = res.data['GC-PIC-WYZS'][0].value
          } else {
            this.wyzs = '#ff6700'
          }
        }

        if (this.wzxx) {
          const link =
            document.querySelector("link[rel*='icon']") ||
            document.createElement('link')
          link.type = 'image/x-icon'
          link.rel = 'shortcut icon'
          link.href = this.wzxx.picUrl
          document.getElementsByTagName('head')[0].appendChild(link)
          document.title = this.wzxx.picText
        } else {
          // 如果 logo 获取失败，设置默认 favicon 和标题
          const link =
            document.querySelector("link[rel*='icon']") ||
            document.createElement('link')
          link.type = 'image/x-icon'
          link.rel = 'shortcut icon'
          link.href = './src/assets/images/起印.ico' // 你可以换成自己的默认图标路径
          document.getElementsByTagName('head')[0].appendChild(link)
          document.title = '起印包装' // 你可以换成自己的默认标题
        }
        return this.logo
      })()

      // 等待请求完成后，清空 Promise
      try {
        const result = await logoPromise
        return result
      } finally {
        logoPromise = null
      }
    },
    async getRecord() {
      if (!this.company) {
        const [err, res] = await to(
          AppAPI.getPicList({ category: ['GC-PIC-GSQC'] })
        )
        if (!err && res && res.data && res.data['GC-PIC-GSQC']) {
          this.company = res.data['GC-PIC-GSQC'][0]
        }
      }

      if (!this.record) {
        const [err, res] = await to(
          AppAPI.getPicList({ category: ['GC-PIC-BAH'] })
        )
        if (!err && res && res.data && res.data['GC-PIC-BAH']) {
          this.record = res.data['GC-PIC-BAH'][0]
        }
      }

      return {
        company: this.company,
        record: this.record
      }
    }
  }
})

export default useAppStore
