import { injectDeps } from '@qiyin/frame/store'
import tagsViewStore from '@qiyin/frame/store/modules/tagsView'

const useTagsViewStore = defineStore('tags-view', {
  state: () => ({
    ...injectDeps(tagsViewStore.state)
  }),
  getters: {
    ...injectDeps(tagsViewStore.getters)
  },
  actions: {
    ...injectDeps(tagsViewStore.actions)
  }
})

export default useTagsViewStore
