import { isFunction } from '@qiyin/utils'
import { uniqueId } from 'lodash-es'
import {
  createVNode,
  defineComponent,
  getCurrentInstance,
  h,
  onBeforeUnmount,
  ref,
  render,
  Teleport
} from 'vue'
import type { VNode, ComponentInternalInstance } from 'vue'

interface Opts {
  appendTo?: HTMLElement
  asComponent?: boolean
}

export default function () {
  const caller = getCurrentInstance()
  const instances = ref([])

  onBeforeUnmount(() => {
    instances.value.forEach((instance) => instance.remove())
  })

  return function (
    renderingComponent: VNode | ((destroy: () => void) => VNode),
    opts: Opts = {}
  ) {
    const defaultOpts = {
      appendTo: document.body,
      containerId: uniqueId('_create-instance--')
    }
    opts = {
      ...defaultOpts,
      ...opts
    }

    const { appendTo } = opts
    const container = document.createElement('div')
    container.classList.add(defaultOpts.containerId)
    const destroy = () => {
      render(null, container)
      container.remove()
    }

    let comp
    if (isFunction(renderingComponent)) {
      comp = renderingComponent(destroy)
    } else {
      comp = defineComponent((props) => {
        return () => {
          return h(renderingComponent, {
            ...props
          })
        }
      })
    }

    const vnode = createVNode(comp)
    // Object.assign(vnode, caller)
    if (caller) {
      vnode.appContext = caller.appContext
      // @ts-ignore
      vnode.appContext.provides = caller.provides
    }
    const el = caller.vnode?.el
    if(opts.asComponent && el ) {
      render(h(Teleport, { to: el }, vnode), container)
      el.appendChild(container)
    } else {
      render(vnode, container)
      appendTo.appendChild(container)
    }

    instances.value.push(container)
    return {
      destroy
    }
  }
}
