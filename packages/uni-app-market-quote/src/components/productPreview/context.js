import { computed, ref, reactive } from 'vue'
import { createInjectionState } from '@vueuse/core'

const [useProvideStore, useStore] = createInjectionState((initValue) => {
  const context = reactive(initValue)

  function setContext (fn) {
    fn(context)
  }

  return { context, setContext }
})

export { useProvideStore, useStore }
