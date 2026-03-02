import { useLocalStorage } from '@vueuse/core'
import { useStore } from './context'
import { PRODUCT_VIEW } from './constants'
import { toValue } from 'vue'

const viewType = useLocalStorage('viewType')

export function useInitView(initValue) {
  viewType.value ??= initValue
}

export default function () {
  const { context, setContext } = useStore()

  const toggle = () => {
    const view =
      viewType.value === PRODUCT_VIEW.FLAT
        ? PRODUCT_VIEW.POPOVER
        : PRODUCT_VIEW.FLAT
    setContext((context) => (context.view = view))
    viewType.value = view
  }

  return {
    view: viewType,
    toggle
  }
}
