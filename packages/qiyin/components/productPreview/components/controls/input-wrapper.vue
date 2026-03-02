<template>
  <div class="relative">
    <span
      v-if="title && show"
      :style="style"
      :class="[
        'font-bold',
        'whitespace-nowrap',
        'bg-opacity-100',
        'absolute',
        'select-none',
        'bg-white',
        'px-0.5',
        'z-10',
        'transition-all',
        'leading-[14px]',
        focus ? 'text-primary' : 'text-gray-400',
        props.size === 'default'
          ? '-top-[8px] left-1.5 text-[0.65rem]'
          : '-top-[8px] h-[14px] text-[0.65rem] left-1',
        props.customClass
      ]"
    >
      <slot name="title">
        {{ props.title }}
      </slot>
    </span>
    <div class="input-wrapper">
      <slot :focus="setFocus" :blur="setBlur" />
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
    default: 'default'
  },
  customClass: {
    type: String,
    default: ''
  }
})

const style = computed(() => {
  const { size } = props
  return {
    // transform: `scale(${size === 'default' ? 0.88 : 0.8})`
  }
})

const focus = ref(false)

const setFocus = () => {
  focus.value = true
}

const setBlur = () => {
  focus.value = false
}
</script>
