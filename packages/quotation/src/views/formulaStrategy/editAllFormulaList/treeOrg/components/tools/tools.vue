<template>
  <div
    class="zm-tree-handle flex"
    :class="[props.isHorizontal ? '' : 'flex-col', placementPos]"
  >
    <!-- 显示缩放比例 -->
    <div
      v-if="tools.scale"
      class="zm-tree-percent"
      :class="props.isHorizontal ? 'mr-1' : 'mb-1'"
    >
      {{ scale }}
    </div>

    <!-- 展开一个/展开多个按钮 -->
    <div
      v-if="tools.multi"
      @click="handleMulti"
      :title="multiTitle"
      class="zm-tree-handle-item flex justify-center items-center"
      :class="props.isHorizontal ? 'mr-1' : 'mb-1'"
    >
      <!-- <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 48 48"
      >
        <g
          class="cursor-pointer transition-colors duration-300 hover:[&>g]:stroke-[#2d8cf0]"
          fill="none"
          stroke="#999"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="3"
        >
          <path d="M42 24H26" />
          <circle cx="22" cy="24" r="3" />
          <path d="M42 40H22c-8.837 0-16-7.163-16-16S13.163 8 22 8h20" />
        </g>
      </svg> -->

      <span
        v-if="multi"
        class="icon-[icon-park-outline--endpoint-square] text-base"
        role="img"
        aria-hidden="true"
      ></span>

      <span
        v-else
        class="icon-[icon-park-outline--endpoint-round] text-base"
        role="img"
        aria-hidden="true"
      ></span>
    </div>

    <!-- 展开/收起按钮 -->
    <div
      v-if="tools.expand"
      @click="handleExpand"
      :title="expandTitle"
      class="zm-tree-handle-item"
      :class="props.isHorizontal ? 'mr-1' : 'mb-1'"
    >
      <span class="zm-tree-svg">
        <i
          :class="['treefont', expanded ? 'icon-collapse' : 'icon-expand']"
        ></i>
      </span>
    </div>

    <!-- 预览按钮 -->
    <div
      v-if="tools.zoom"
      @click="handlePreview()"
      title="完整公式预览"
      class="zm-tree-handle-item flex justify-center items-center"
      :class="props.isHorizontal ? 'mr-1' : 'mb-1'"
    >
      <span
        class="icon-[icon-park-outline--preview-open] text-base"
        role="img"
        aria-hidden="true"
      ></span>
    </div>

    <!-- 放大按钮 -->
    <div
      v-if="tools.zoom"
      @click="handleScale('out')"
      title="放大(ALT+滚轮)"
      class="zm-tree-handle-item"
      :class="props.isHorizontal ? 'mr-1' : 'mb-1'"
    >
      <span class="zm-tree-icon">+</span>
    </div>

    <!-- 缩小按钮 -->
    <div
      v-if="tools.zoom"
      @click="handleScale('in')"
      title="缩小(ALT+滚轮)"
      class="zm-tree-handle-item"
      :class="props.isHorizontal ? 'mr-1' : 'mb-1'"
    >
      <span class="zm-tree-icon">-</span>
    </div>

    <!-- 还原按钮 -->
    <div
      v-if="tools.restore"
      @click="handleScale('restore')"
      title="还原"
      class="zm-tree-handle-item"
      :class="props.isHorizontal ? 'mr-1' : 'mb-1'"
    >
      <span class="zm-tree-restore"></span>
    </div>

    <!-- 全屏切换按钮 -->
    <div
      v-if="tools.fullscreen"
      @click="handleFullscreen"
      :title="fullTitle"
      class="zm-tree-handle-item"
    >
      <span class="zm-tree-svg">
        <i
          :class="[
            'treefont',
            fullscreen ? 'icon-unfullscreen' : 'icon-fullscreen'
          ]"
        ></i>
      </span>
    </div>
  </div>
</template>

<script setup>
// 引入Vue Composition API方法
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

// 定义props
const props = defineProps({
  scale: String, // 当前缩放比例
  tools: Object, // 功能按钮控制对象
  isHorizontal: {
    type: Boolean,
    default: true
  },
  placement: {
    type: String,
    default: 'top-right'
  }
})

const placementPos = computed(() => {
  if (props.placement) {
    switch (props.placement) {
      case 'bottom-right':
        return 'bottom-2 right-2'
        break
      case 'bottom-left':
        return 'bottom-2 left-2'
        break
      case 'top-right':
        return 'top-2 right-2'
        break
      case 'top-left':
        return 'top-2 left-2'
        break
      default:
        return 'bottom-2 right-2'
    }
  }
})

// 定义emit事件
const emit = defineEmits([
  'onMulti', // 单节点/多节点模式
  'onExpand', // 展开/收起事件
  'onScale', // 缩放事件
  'onRestore', // 还原事件
  'onPreview', // 预览事件
  'onFullscreen' // 全屏事件
])

// 单节点模式/多节点模式
const multi = ref(false)

// 展开/收起状态
const expanded = ref(false)

// 全屏状态
const fullscreen = ref(false)

/**
 * 展开/收起按钮点击事件
 */
function handleExpand() {
  expanded.value = !expanded.value
  multi.value = expanded.value
  emit('onMulti', multi.value)
  emit('onExpand')
}

/**
 * 展开/收起按钮点击事件
 */
function handleMulti() {
  multi.value = !multi.value
  emit('onMulti', multi.value)
}

/**
 * 缩放操作
 * @param {string} scale - 缩放操作类型 'out' | 'in' | 'restore'
 */
function handleScale(scale) {
  if (scale === 'out') {
    emit('onScale', 0.05)
  } else if (scale === 'in') {
    emit('onScale', -0.05)
  } else {
    emit('onRestore')
  }
}

function handlePreview() {
  emit('onPreview')
}

/**
 * 全屏切换操作
 * @param {string} e - 触发来源，普通点击或'esc'
 */
function handleFullscreen(e) {
  fullscreen.value = !fullscreen.value
  emit('onFullscreen', e)
}

/**
 * 判断当前是否处于全屏状态
 * @returns {boolean}
 */
function isFullScreen() {
  return (
    document.fullscreenElement ||
    document.mozFullScreenElement ||
    document.webkitFullscreenElement
  )
}

/**
 * 窗口尺寸变化监听，检测esc退出全屏
 */
function onResize() {
  if (!isFullScreen() && fullscreen.value) {
    // esc退出全屏时触发
    handleFullscreen('esc')
  }
}

// 展开按钮提示
const expandTitle = computed(() => (expanded.value ? '全部收起' : '全部展开'))

// 全屏按钮提示
const fullTitle = computed(() => (fullscreen.value ? '退出全屏' : '全屏'))

// 单节点模式/多节点模式
const multiTitle = computed(() =>
  multi.value ? '多节点展开模式' : '单节点展开模式'
)

// 挂载与卸载生命周期
onMounted(() => {
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
})

defineExpose({
  multi,
  expanded,
  fullscreen
})
</script>
