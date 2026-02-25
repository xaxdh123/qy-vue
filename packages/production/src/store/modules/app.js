import { injectDeps } from '@qiyin/frame/store'
import appStore from '@qiyin/frame/store/modules/app'
import { useCreateInstance } from '@qiyin/hooks'
import COS from 'cos-js-sdk-v5'
import { ElButton, ElNotification, ElProgress } from 'element-plus'
import { createApp, defineComponent } from 'vue'
const useAppStore = defineStore('app', {
  state: () => ({
    ...injectDeps(appStore.state),
  }),
  getters: {
    ...injectDeps(appStore.getters)
  },
  actions: {
    ...injectDeps(appStore.actions),

  }
})

export default useAppStore
