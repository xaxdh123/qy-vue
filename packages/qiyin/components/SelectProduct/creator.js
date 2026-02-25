import { defineComponent, h, nextTick, ref, watch } from 'vue'
import SelectProduct from './index'

export default function (requestAPI) {

  const component = defineComponent((props) => {
    return () => {
      return h(SelectProduct, {
        ...props,
        ...requestAPI
      })
    }
  })

  return component
}
