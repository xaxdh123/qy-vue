<template>
  <div>
    <el-dialog
      v-model="opened"
      append-to-body
      :title="props.title"
      width="70%"
      align-center
      draggable
      @close="handleClose"
    >
      <div class="flex p-5 flex-wrap" @mouseleave="clearHighlightedPath">
        <template v-for="item in orderedGroups" :key="item.value">
          <el-tooltip
            :show-after="500"
            :content="`${item.parentInfo.label}(${item.parentInfo.$$data.typeName})`"
            placement="top"
            v-if="item.parentInfo && item.label != ','"
          >
            <div
              class="rounded-md p-0.5 border-[1px] border-solid border-gray-100 px-1 mr-1 mb-1 cursor-pointer text-nowrap hover:bg-blue-300 transition-colors"
              :class="{
                highlighted: isHighlighted(item.sourcePath),
                'highlighted-parent': isParentHighlighted(item.sourcePath)
              }"
              @click="handleClick(item)"
              @mouseenter="setHighlightedPath(item.sourcePath)"
            >
              {{ item.label }}
            </div>
          </el-tooltip>
          <div
            v-else
            class="rounded-md p-0.5 border-[1px] border-solid border-gray-100 px-1 mr-1 mb-1 cursor-pointer text-nowrap hover:bg-blue-300 transition-colors"
            :class="{
              highlighted: isHighlighted(item.sourcePath),
              'highlighted-parent': isParentHighlighted(item.sourcePath)
            }"
            @click="handleClick(item)"
            @mouseenter="setHighlightedPath(item.sourcePath)"
          >
            {{ item.label }}
          </div>
        </template>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { useThrottleFn } from '@vueuse/core'

const emit = defineEmits(['handleClose', 'handleClick'])

const props = defineProps({
  title: {
    type: String,
    default: 'Dialog'
  },
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Array,
    default: () => []
  }
})

const opened = ref(false)
const highlightedPath = ref([]) // 当前悬停项的sourcePath
const parentPath = ref([]) // 用于父路径高亮

watch(
  () => props.open,
  (newVal) => {
    opened.value = newVal
  },
  {
    deep: true,
    immediate: true
  }
)

// 使用 computed 缓存 orderedGroups
const orderedGroups = computed(() => props.data)

// 使用 VueUse 的 useThrottleFn 来节流 hover 事件
const setHighlightedPath = useThrottleFn((path) => {
  highlightedPath.value = path
  parentPath.value = path
}, 100) // 100ms 的节流时间

// 优化高亮判断逻辑
const isHighlighted = computed(() => {
  return (itemPath) => {
    if (!highlightedPath.value.length) return false
    return itemPath.join(',').startsWith(highlightedPath.value.join(','))
  }
})

const isParentHighlighted = computed(() => {
  return (itemPath) => {
    if (!parentPath.value.length) return false
    return itemPath.join(',').startsWith(parentPath.value.join(','))
  }
})

// 清除高亮
const clearHighlightedPath = () => {
  highlightedPath.value = []
  parentPath.value = []
}

// 处理关闭事件
const handleClose = () => {
  opened.value = false
  emit('handleClose')
}

const handleClick = (item) => {
  if (item.type == 'symbol') {
    return
  }
  opened.value = false
  emit('handleClick', item)
}
</script>

<style scoped>
.highlighted {
  background-color: rgba(59, 130, 246, 0.3) !important; /* 蓝色背景 */
  border-color: rgba(59, 130, 246, 0.8) !important;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
}

.highlighted-parent {
  background-color: rgba(139, 92, 246, 0.2) !important; /* 紫色背景 */
  border-color: rgba(139, 92, 246, 0.5) !important;
}
</style>
