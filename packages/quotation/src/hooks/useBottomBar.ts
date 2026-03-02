import useAppStore from '@/store/modules/app'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import { watch, onBeforeUnmount } from 'vue'
import type { RenderFunction } from 'vue'
interface Options {
  /**
   * 组件销毁后是否销毁Bottombar
   */
  destroy?: boolean
}

export default function abc (render: (h: RenderFunction) => any,opts?: Options) {
  opts = opts || {}
  const appStore = useAppStore()
  const route = useRoute()

  const { bottomBarRender } = storeToRefs(appStore)
  if (!bottomBarRender.value) {
    appStore.setBottomBarRender(render)
    
  }

  const destroyBottomBar = () => appStore.setBottomBarRender(null)

  watch(() => route.path, () => {
    destroyBottomBar()
    
  })

  onBeforeUnmount(() => {
    if ((opts as Options).destroy) destroyBottomBar()
  })

  return { bottomBarRender, destroyBottomBar }
}
