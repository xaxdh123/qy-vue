<template>
  <div class="bg-white fixed bottom-0 w-full z-50 border-t border-black">
    <div
      :class="[
        no_layout
          ? 'h-[40px] p-1  border border-solid border-gray-200 border-l-0 border-r-0 border-b-0 overflow-y-scroll'
          : 'bottom-bar-wrapper'
      ]"
      v-if="rendering"
      :style="{ height: `${height}px` }"
    >
      <div class="drag-handle" @mousedown="startDrag">
        <div class="drag-icon">
          <el-icon><CaretTop /></el-icon>
          <el-icon><CaretBottom /></el-icon>
        </div>
      </div>

      <template v-if="Array.isArray(rendering)">
        <div v-for="(layer, index) in rendering" class="layer-wrapper">
          <div class="layer-content">
            <component :is="layer" />
          </div>
          <div v-if="index < rendering.length - 1" class="layer-divider"></div>
        </div>
      </template>
      <div v-else class="layer-wrapper">
        <component :is="rendering" />
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  h,
  ref,
  computed,
  inject,
  watch,
  onMounted,
  onUnmounted,
  nextTick
} from 'vue'
import { CaretTop, CaretBottom, Close } from '@element-plus/icons-vue'
import { useBottomBar } from '@qiyin/hooks'
import { InjectionStoreKey } from '@qiyin/frame/utils/constant'
import { defineProps } from 'vue'
import { useBottomBarState } from '@qiyin/hooks/useBottomBar'

const { useAppStore, useSettingsStore } = inject(InjectionStoreKey)
const props = defineProps({
  render: {
    type: Function,
    default: null
  },
  componentName: {
    type: String,
    default: null
  }
})

const emits = defineEmits(['height-change'])
const no_layout = inject('no_layout')
const isCollapse = inject('isCollapse', ref(false))
const sidebar = computed(() => useAppStore().sidebar)

// 修改 rendering 计算属性的逻辑
const rendering = computed(() => {
  if (typeof props.render === 'function') {
    const result = props.render(h)
    if (result?.value) {
      return result.value
    }
    return result
  }
  return null
})

// 使用 bottomBar hook
const { state: bottomBarState, setHeight } = useBottomBarState(
  props.componentName
)

const height = computed(() => bottomBarState.height)

// 监听高度变化
watch(height, (newHeight) => {
  emits('height-change', newHeight)
})

const isDragging = ref(false)
const startY = ref(0)
const startHeight = ref(0)
function startDrag(e) {
  isDragging.value = true
  startY.value = e.clientY
  startHeight.value = height.value || 45

  // 添加用户选择限制
  document.body.style.userSelect = 'none'
  document.body.style.cursor = 'ns-resize'

  document.addEventListener('mousemove', onDrag)
  document.addEventListener('mouseup', stopDrag)
}

function onDrag(e) {
  if (!isDragging.value) return

  const deltaY = startY.value - e.clientY
  let newHeight = Number(startHeight.value) + Number(deltaY)
  setHeight(newHeight)
}

function stopDrag() {
  isDragging.value = false

  // 移除用户选择限制
  document.body.style.userSelect = ''
  document.body.style.cursor = ''

  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
}

// 组件挂载时发射初始高度
onMounted(() => {
  emits('height-change', height.value)
})

// 组件卸载时清理事件监听
onUnmounted(() => {
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
  document.body.style.userSelect = ''
  document.body.style.cursor = ''
})
</script>

<style lang="scss" scoped>
.bottom-bar-wrapper {
  display: flex;
  flex-direction: column;
  overflow: auto;
  background-color: white;
  width: calc(100vw - v-bind('sidebar.opened ? "210px" : "60px"'));
}

.drag-handle {
  position: absolute;
  z-index: 9999;
  top: -10px;
  left: 0;
  right: 0;
  height: 20px;
  background-color: transparent;
  cursor: ns-resize;
  display: flex;
  justify-content: center;
  align-items: center;
  pointer-events: all;

  .drag-icon {
    width: 40px;
    height: 16px;
    background-color: #fff;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    transition: all 0.2s ease;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    position: relative;
    z-index: 1;

    :deep(.el-icon) {
      font-size: 12px;
      height: 8px;
      color: #909399;
      position: relative;
      z-index: 2;

      &:first-child {
        margin-top: -2px;
      }

      &:last-child {
        margin-top: -6px;
      }
    }
  }

  &:hover .drag-icon {
    border-color: var(--el-color-primary);
    background-color: var(--el-color-primary-light-9);

    :deep(.el-icon) {
      color: var(--el-color-primary);
    }
  }

  &:active .drag-icon {
    background-color: var(--el-color-primary-light-8);
    transform: scale(0.95);
  }
}

.layer-wrapper {
  position: relative;
  padding: 4px;
  z-index: 1;

  .layer-content {
    position: relative;
    min-height: 40px;
  }

  .layer-close {
    position: absolute;
    top: 8px;
    right: 8px;
    padding: 4px;
    z-index: 10;
    font-size: 12px;
  }
}

.layer-divider {
  height: 1px;
  background-color: var(--el-border-color);
  margin: 4px -6px;
  position: relative;
  z-index: 1;
}
</style>
