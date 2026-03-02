<template>
  <div>
    <div
      ref="el"
      class="drag-bg h-full bg-gray-100 w-4 absolute right-0 top-0"
      @mousedown="handleMousedown"
      @mouseover="handleMouseover"
      @mouseout="handleMouseout"
    />
    <div
      ref="el2"
      class="hidden bg-gray-200 w-[2px] z-10"
    />
  </div>
</template>

<script setup>
import { useMouse, useElementBounding } from '@vueuse/core'

const props = defineProps({
  left: {
    type: Number,
    default: 0
  },
  right: {
    type: Number,
    default: 0
  }
})

const el = ref(null)
const el2 = ref(null)
const drag = ref(false)
const targetX = ref(0)
const { x } = useMouse()
const { top, height } = useElementBounding(el)
const emit = defineEmits(['resize'])

const min = computed(() => props.left + 800)
const max = computed(() => props.left + 1250)

function handleMouseover () {
  document.body.classList.add('cursor-col-resize', 'select-none')
}

function handleMouseout () {
  document.body.classList.remove('cursor-col-resize', 'select-none')
}

function handleMousedown (e) {
  e.preventDefault()
  drag.value = true
  document.body.addEventListener('mouseup', handleMouseup)
}

function handleMouseup (e) {
  emit('resize', targetX.value)
  document.body.removeEventListener('mouseup', handleMouseup)
  drag.value = false
}

watch(drag, () => {
  el2.value.style.height = height.value + 'px'
  el2.value.style.top = top.value + 'px'
  targetX.value = props.right.value
  if (!drag.value) el2.value.classList.add('hidden')

  else {
    el2.value.classList.remove('hidden')
    el2.value.classList.add('block', 'fixed')
  }
})

watch(x, () => {
  if (!drag.value) return
  if (x.value < min.value) {
    el2.value.classList.add('bg-red-200')
    targetX.value = min.value
  } else if (x.value > max.value) {
    el2.value.classList.add('bg-red-200')
    targetX.value = max.value
  } else {
    el2.value.classList.remove('bg-red-200')
    targetX.value = x.value
  }
})

watch(targetX, () => {
  el2.value.style.left = targetX.value + 'px'
})
</script>
<style scoped>
.drag-bg {
  background: linear-gradient(
    to right,
    #ffffff 0%,
    #ffffff 90%,
    #e9e9e9 90%,
    #e9e9e9 100%
  );
}
</style>
