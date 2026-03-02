//@ts-ignore
import useStateStore from '@/store/modules/state'
import { storeToRefs } from 'pinia'
import { h } from 'vue'

export default function () {
  const stateStore = useStateStore()
  const { instances } = storeToRefs(stateStore)

  const view = () =>
    h(
      'div',
      Array.from(instances.value as Map<string, any>).map(
        ([name, instance]) => {
          return h(instance.vnode, {
            key: name
          })
        }
      )
    )

  return {
    view
  }
}
