<template>
  <composed />
</template>

<script setup>
import { h, isVNode } from 'vue'
import * as Controls from './index'
const props = defineProps({
  controls: {
    type: Array,
    default: () => []
  },
  props: {
    type: Object,
    default: () => ({})
  }
})

const forwardRefs = reactive({})
const attrs = useAttrs()

defineExpose({
  forwardRefs
})

function composed() {
  const controlList = []
  for (const control of props.controls) {
    let renderControl
    if (control.input in Controls) renderControl = Controls[control.input]
    else renderControl = control.input

    if(!renderControl) continue
    
    controlList.push(
      h(
        renderControl,
        {
          ...control.props,
          ref: (el) => (forwardRefs[control.input?.name ?? control.input] = el)
        },
        control.slots
      )
    )
  }

  return h(
    'div',
    {
      ...props.props
    },
    controlList
  )
}
</script>
