import { useRoute } from 'vue-router'
import { ref, watch, onActivated, computed } from 'vue'
import { isEqual } from 'lodash-es'

function useReload(
  condition: string,
  fn: Function,
  options: { immediate?: boolean } = {}
) {
  const route = useRoute()
  const isListCondition = Array.isArray(condition)
  const prevQuery = ref(
    isListCondition
      ? condition.reduce(
          (acc, cur) => ({
            ...acc,
            [cur]: route.query[cur]
          }),
          {}
        )
      : route.query[condition]
  )

  const routePath = ref(route.path)
  function judgeRefresh() {
    if (!isListCondition) {
      const currentQuery = route.query[condition]
      if (currentQuery !== prevQuery.value) {
        fn(prevQuery.value)
        prevQuery.value = currentQuery
      }
    } else {
      const currentQuery = condition.reduce(
        (acc, cur) => ({
          ...acc,
          [cur]: route.query[cur]
        }),
        {}
      )
      if (!isEqual(currentQuery, prevQuery.value)) {
        fn(prevQuery.value)
        prevQuery.value = currentQuery
      }
    }
  }

  if (options.immediate) {
    fn()
  }

  const params = computed(() => {
    if (isListCondition) {
      return condition.reduce(
        (acc, cur) => ({
          ...acc,
          [cur]: route.query[cur]
        }),
        {}
      )
    } else {
      return route.query[condition]
    }
  })

  watch(params, () => {
    if (route.path !== routePath.value) {
      return
    }
    judgeRefresh()
  })
}

export default useReload
