import { useRoute } from 'vue-router'
//@ts-ignore
// import useTagsViewStore from '@/store/modules/tagsView'
import { computed, getCurrentInstance } from 'vue'

export default function () {
  const route = useRoute()
  const { proxy } = getCurrentInstance()
  const visitedViews = '' // computed(() => useTagsViewStore().visitedViews)

  function refreshSelectedTag(view) {
    ;(proxy as any).$tab.refreshPage(view)
    // if (route.meta.link) {
      // useTagsViewStore().delIframeView(route)
    // }
  }

  function refreshView() {
    const targetTag = visitedViews.value.find((r) => r.path === route.path)
    if (!targetTag) return
    refreshSelectedTag(targetTag)
  }

  return refreshView
}
