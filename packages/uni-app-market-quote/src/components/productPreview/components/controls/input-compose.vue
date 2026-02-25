<template>
  <composed />
</template>

<script setup>
import { h } from 'vue'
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

function composed() {
  const controlList = []
  for (const control of props.controls) {
    const renderControl =
      control.input in Controls ? Controls[control.input] : control.input
    controlList.push(h(renderControl, control.props, control.slots))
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
