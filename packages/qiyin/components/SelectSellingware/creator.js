import { defineComponent, h, nextTick, ref, watch } from 'vue'
import SelectSellingWare from './index'

export default function (requestAPI) {
  const component = defineComponent((props) => {
    return () => {
      return h(SelectSellingWare, {
        ...props,
        ...requestAPI
      })
    }
  })

  return component
}
