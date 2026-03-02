import { injectDeps } from '@qiyin/frame/store'
import dictStore from '@qiyin/frame/store/modules/dict'

const useDictStore = defineStore('dict', {
  state: () => ({
    ...injectDeps(dictStore.state)
  }),
  getters: {
    ...injectDeps(dictStore.getters)
  },
  actions: {
    ...injectDeps(dictStore.actions)
  }
})

export default useDictStore
