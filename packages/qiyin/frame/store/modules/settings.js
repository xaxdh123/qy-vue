import { useDynamicTitle } from '@qiyin/frame/utils/dynamicTitle'

const storageSetting = JSON.parse(localStorage.getItem('layout-setting')) || ''

export default {
  state: (deps) => ({
    title: '',
    theme: storageSetting.theme || '#165DFF' || '#409EFF',
    sideTheme: storageSetting.sideTheme || deps.defaultSettings.sideTheme,
    showSettings: deps.defaultSettings.showSettings,
    topNav:
      storageSetting.topNav === undefined
        ? deps.defaultSettings.topNav
        : storageSetting.topNav,
    tagsView:
      storageSetting.tagsView === undefined
        ? deps.defaultSettings.tagsView
        : storageSetting.tagsView,
    fixedHeader:
      storageSetting.fixedHeader === undefined
        ? deps.defaultSettings.fixedHeader
        : storageSetting.fixedHeader,
    sidebarLogo:
      storageSetting.sidebarLogo === undefined
        ? deps.defaultSettings.sidebarLogo
        : storageSetting.sidebarLogo,
    dynamicTitle:
      storageSetting.dynamicTitle === undefined
        ? deps.defaultSettings.dynamicTitle
        : storageSetting.dynamicTitle
  }),
  actions: (deps) => {
    return {
      // 修改布局设置
      changeSetting(data) {
        const { key, value } = data
        if (this.hasOwnProperty.call(key)) {
          this[key] = value
        }
      },
      // 设置网页标题
      setTitle(title) {
        this.title = title
        useDynamicTitle(deps)
      }
    }
  }
}
