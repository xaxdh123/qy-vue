import defaultSettings from '@/settings'
import { injectDeps } from '@qiyin/frame/store'
import settingsStore from '@qiyin/frame/store/modules/settings'

const useSettingsStore = defineStore('settings', {
  state: () => ({
    ...injectDeps(settingsStore.state, {
      defaultSettings
    })
  }),
  getters: {
    ...injectDeps(settingsStore.getters)
  },
  actions: {
    ...injectDeps(settingsStore.actions, {
      useSettingsStore: () => useSettingsStore,
      defaultSettings
    })
  }
})

export default useSettingsStore
