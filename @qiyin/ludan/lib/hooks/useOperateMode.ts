import { ref, type Ref } from 'vue'

export default function <T extends string>(modes: T[]) {
  const mode: Ref<T | 'default'> = ref('default')

  const setMode = (setMode: T | 'default', cb?: () => void) => {
    mode.value = setMode
    cb?.()
  }

  const resetMode = (cb?: () => void) => setMode('default', cb)

  return { mode, setMode, resetMode }
}
