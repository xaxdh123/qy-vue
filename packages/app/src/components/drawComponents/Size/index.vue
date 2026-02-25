<template>
  <div class="custom-slider" ref="slider">
    <!-- <el-slider
      v-model="localValue"
      size="small"
      :min="min"
      :max="max"
      :disabled="disabled"
      :show-tooltip="showTooltip"
      :format-tooltip="formatTooltip"
      @input="handleInput"
      @change="handleChange"
    /> -->
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'

// Props
const props = defineProps({
  modelValue: {
    type: Number,
    required: true
  },
  min: {
    type: Number,
    default: 0
  },
  max: {
    type: Number,
    default: 100
  },
  showTooltip: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  formatTooltip: {
    type: Function,
    default: null
  }
})

// Emits
const emit = defineEmits(['update:modelValue', 'change'])

// Local state
const localValue = ref(props.modelValue)
const slider = ref(null) // 用于存储 slider DOM 节点

// Sync props with local state
watch(
  () => props.modelValue,
  (newValue) => {
    localValue.value = newValue
  }
)

// Input event handler
const handleInput = (value) => {
  emit('update:modelValue', value)
}

// Change event handler
const handleChange = (value) => {
  emit('change', value)
}

// Stop counting when mouse leaves the slider
const stopDragging = () => {
  // 直接触发松开鼠标
  // console.log('脱离区域')
  // 创建一个 `mouseup` 事件
  const mouseUpEvent = new MouseEvent('mouseup', {
    bubbles: true, // 事件冒泡
    cancelable: true, // 事件可取消
    view: window // 事件发生的视图（通常是 window）
  })

  // 分发事件到目标（例如 document）
  document.dispatchEvent(mouseUpEvent)
}

// Mousemove handler to track mouse movement
const handleMouseMove = (event) => {
  const rect = slider.value.getBoundingClientRect()
  const expandAmount = 100 // 扩展范围的像素值

  const isInBounds =
    event.clientX >= rect.left - expandAmount &&
    event.clientX <= rect.right + expandAmount &&
    event.clientY >= rect.top - expandAmount &&
    event.clientY <= rect.bottom + expandAmount

  if (!isInBounds) {
    stopDragging()
    window.removeEventListener('mousemove', handleMouseMove) // 停止监听鼠标移动
  }
}

onMounted(() => {
  // if (slider.value) {
  //   slider.value.addEventListener('mouseenter', () => {
  //     // 当鼠标进入 slider 时，开始监听 mousemove
  //     window.addEventListener('mousemove', handleMouseMove)
  //   })
  //   slider.value.addEventListener('mouseleave', () => {
  //     // 当鼠标移出 slider 时，立即停止监听
  //     stopDragging()
  //     window.removeEventListener('mousemove', handleMouseMove)
  //   })
  // }
})

onBeforeUnmount(() => {
  // 清理事件监听器
  window.removeEventListener('mousemove', handleMouseMove)
  if (slider.value) {
    slider.value.removeEventListener('mouseenter', handleMouseMove)
    slider.value.removeEventListener('mouseleave', stopDragging)
  }
})
</script>

<style scoped lang="scss">
.custom-slider {
  width: 100%;

  ::v-deep .el-slider__button {
    width: 15px;
    height: 15px;
  }
}
</style>
