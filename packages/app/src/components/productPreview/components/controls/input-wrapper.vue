<template>
  <div class="relative">
    <span
      v-if="title && show"
      :style="style"
      :class="[
        'absolute',
        'select-none',
        'text-[0.5rem]',
        'bg-white',
        'px-0',
        'z-10',
        'transition-all',
        focus ? 'text-primary' : 'text-gray-400',
        props.size === 'normal' ? '-top-[10px] left-1.5' : '-top-[7px] left-1',
      ]"
    >{{ title }}</span>
    <div class="input-wrapper">
      <slot
        :focus="setFocus"
        :blur="setBlur"
      />
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  show: {
    type: Boolean,
    default: false
  },
  size: {
    type: String,
    default: 'normal'
  }
})

const style = computed(() => {
  const { size } = props
  return {
    transform: `scale(${size === 'normal' ? 0.88 : 0.8})`
  }
})

const focus = ref(false)

const setFocus = () => { focus.value = true }

const setBlur = () => { focus.value = false }
</script>
