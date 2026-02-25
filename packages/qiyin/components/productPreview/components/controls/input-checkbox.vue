<template>
  <div class="flex items-center">
    <component
      :is="componentType"
      v-bind="mergedProps"
      @click="handleClick"
      class="flex mr-0 !text-xs"
      :class="[props.customCheckClass]"
      @mouseenter="isTextHover = true"
      @mouseleave="isTextHover = false"
    >
      <div
        v-marquee="{ speed: 80, paused: isTextHover }"
        :class="
          $slots.append ? '' : 'pc:w-[120px] mobile:w-[40px] mobile2XL:w-[55px]'
        "
      >
        {{ props.label }}
      </div>
    </component>

    <slot name="append" :checked="selected"></slot>

    <div
      class="pc:ml-1.5 flex justify-center items-center text-[#606266]"
      v-if="props.remarkFlag"
    >
      <slot name="suffix-icon"> </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElCheckbox, ElRadio } from 'element-plus'
import { computed, ref, useAttrs, watch, defineComponent, useSlots } from 'vue'
import vMarquee from '../../directive/v-marquee'

defineComponent({
  directives: {
    vMarquee
  }
})

const props = defineProps({
  isMulti: { type: Boolean, default: true },
  disabled: { type: Boolean, default: false },
  label: { type: String, default: '' },
  value: { type: String, default: '' },
  remarkFlag: { type: Boolean, default: false },
  customCheckClass: { type: String, default: '' },
  labelCancelFlag: { type: Boolean, default: false },
  readonly: { type: Boolean, default: false },
})

defineExpose({ setValue, setAnimate() {} })

const slots = useSlots()

const selected = defineModel({ type: Boolean, default: false })

const isTextHover = ref(false)
const attrs = useAttrs()
const emit = defineEmits([
  'blank-click',
  'button-click',
  'label-click',
  'change',
  'handle-check'
])
const componentType = computed(() => (props.isMulti ? ElCheckbox : ElRadio))

// 组件绑定属性
const mergedProps = computed(() => ({
  attrs: attrs,
  style: {
    '--el-radio-font-size': 'var(--product-craft-font-size)',
    '--el-checkbox-font-size': 'var(--product-craft-font-size)',
    '--el-checkbox-height': 'var(--product-select-component-height)'
  },
  disabled: props.disabled,
  ...(props.isMulti
    ? {
        checked: selected.value,
        modelValue: selected.value,
        disabled: props.disabled
      }
    : {
        modelValue: selected.value ? props.value : false,
        value: props.value
      })
}))

function setValue(val, params = { mouseEvent: false }) {
  selected.value = val
  handleChange(selected.value, params)
}

function handleChange(val, params = {}) {
  emit('change', val, params)
}

watch(selected, () => {
  handleChange(selected.value)
})

const handleClick = (event) => {
  const target = event.target
  const buttonClass = props.isMulti ? '.el-checkbox__inner' : '.el-radio__inner'
  const isButton = target.closest(buttonClass)
  const isLabel = target.tagName === 'SPAN'

  if (props.disabled || props.readonly) return

  if (!selected.value) {
    emit('handle-check', props.value, true)
    return
  }

  if (!isButton && !isLabel) {
    if (props.labelCancelFlag) {
      emit('handle-check', props.value, false)
    }
    emit('blank-click')
    event.stopPropagation()
    event.preventDefault()
    return
  }

  if (isButton) {
    emit('button-click')
    emit('handle-check', props.value, false)
    event.stopPropagation()
    event.preventDefault()
    return
  }

  if (isLabel) {
    emit('label-click')
    event.stopPropagation()
    event.preventDefault()
    return
  }
}
</script>
