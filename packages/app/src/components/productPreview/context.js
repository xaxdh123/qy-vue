import { computed, ref, reactive } from 'vue'
import { createInjectionState } from '@vueuse/core'
import mitt from 'mitt'

const [useProvideStore, useStore] = createInjectionState((initValue) => {
  const context = reactive(initValue)

  function setContext(fn) {
    fn(context)
  }

  return { context, setContext }
})

const emitter = mitt()

export { useProvideStore, useStore, emitter }
