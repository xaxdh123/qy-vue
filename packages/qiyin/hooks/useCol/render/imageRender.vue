<template>
  <div v-for="(src, index) in srcs" :key="src">
    <div v-if="src">
      <el-popover
        ref="popRef"
        :trigger="props.col.image?.trigger ?? 'click'"
        :width="750"
        @show="() => handleShowPopper(src)"
        placement="right"
        popperClass="max-h-[95vh] overflow-auto overflow-x-hidden !text-center"
      >
        <template #reference>
          <div
            class="cursor-pointer flex"
            @click="
              () => {
                if (
                  props.col.image?.trigger &&
                  props.col.image?.trigger !== 'click'
                ) {
                  window.open(src)
                }
              }
            "
          >
            <Image
              :src
              :compressor="{
                ...(props.col?.image?.compressor ?? {})
              }"
              class="bg-gray-100 text-center"
              :style="getSize()"
            />
          </div>
        </template>
        <div>
          <div
            v-if="images[index] instanceof Error"
            class="w-full flex items-center justify-center bg-gray-50 flex-col py-4 space-y-2 text-gray-400 h-[400px]"
          >
            <el-icon size="{50}">
              <PictureFilled />
            </el-icon>
            <div>加载失败</div>
          </div>
          <div v-else>
            <el-watermark v-bind="waterMarkArgs">
              <img
                class="h-[80vh] w-full object-scale-down"
                ref="imageRef"
                :src
                @click="previewImage(src)"
              />
            </el-watermark>
          </div>
        </div>
      </el-popover>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { h, ref, defineEmits, nextTick, onMounted, computed,createApp } from 'vue'
import {
  ElTableColumn,
  ElImage,
  ElPopover,
  ElIcon,
  formatter,
  ElWatermark,
  ElImageViewer
} from 'element-plus'
import { getValueByPath } from '@qiyin/utils'
import { Picture as IconPicture, PictureFilled } from '@element-plus/icons-vue'
import { isFunction } from '@qiyin/utils'
import to from 'await-to-js'
import Image from '@qiyin/components/Image'

const props = defineProps(['col', 'props', 'row'])
const popRef = ref()
const imageRef = ref()
const loadErr = ref(false)
const images = ref([])
const popoverImage = ref([])

const DEFAULT_SIZE = props.col.image?.size ?? 38
const srcs = computed(() => {
  let srcs = getValueByPath(props.props.row, props.col.prop)
  srcs = Array.isArray(srcs) ? srcs : [srcs]

  if (isFunction(props.col?.image?.formatter)) {
    srcs = props.col.image.formatter(srcs)
  }

  return srcs
})

const waterMarkArgs = computed(() => {
  if (props.col.image?.watermark) {
    const args =
      typeof props.col.image.watermark === 'object'
        ? props.col.image.watermark
        : props.col.image.watermark(props.props)
    return args
  }
  return {
    content: ''
  }
})

function handleShowPopper(src) {
  imageRef.value.src = src
  imageRef.value.onerror = () => {
    loadErr.value = true
  }
}

function open(src) {
  window.open(src)
}

function getSize() {
  const { image } = props.col
  const size = {}

  if (image) {
    if (image.width) {
      size.width = image.width
    }

    if (image.height) {
      size.height = image.height
    }

    if (!image.width && !image.height) {
      size.width = DEFAULT_SIZE
      size.height = DEFAULT_SIZE
    }
  } else {
    size.width = DEFAULT_SIZE
    size.height = DEFAULT_SIZE
  }

  return Object.entries(size).reduce(
    (acc, cur) => `${acc} ${cur[0]}:${isNaN(cur[1]) ? cur[1] : cur[1] + 'px'};`,
    ''
  )
}
function previewImage(url) {
  // 1. 避免变量作用域污染，调整为局部
  const urls = [url]
  // 2. 动态创建容器
  const container = document.createElement('div')
  document.body.appendChild(container)
  // 3. 控制滚动（移动端）
  document.body.style.overflow = 'hidden'
  // 4. 创建 vue 实例
  const app = createApp({
    setup() {
      // 释放逻辑
      function handleClose() {
        document.body.style.overflow = ''
        app.unmount()
        if (container.parentNode) {
          container.parentNode.removeChild(container)
        }
      }
      return () =>
        h(ElImageViewer, {
          urlList: urls,
          onClose: handleClose,
          teleport: 'body'
        })
    }
  })
  app.mount(container)
}
</script>
