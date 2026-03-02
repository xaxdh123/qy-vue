import { useRoute } from 'vue-router'
import { ref, watch, onActivated } from 'vue'

function useReload(
  condition: string,
  fn: Function,
  options: { immediate?: boolean } = {}
) {
  const route = useRoute()
  const prevQuery = ref(route.query[condition])
  const routePath = ref(route.path)
  function judgeRefresh() {
    const currentQuery = route.query[condition]
    if (currentQuery !== prevQuery.value) {
      fn(prevQuery.value)
      prevQuery.value = currentQuery
    }
  }

  if (options.immediate) {
    fn()
  }

  watch(
    () => route.query[condition],
    () => {
      if (route.path !== routePath.value) {
        return
      }
      judgeRefresh()
    }
  )
}

export default useReload
