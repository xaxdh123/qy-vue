<template>
  <!-- 首页----侧边栏拖拽的组件 -->
  <el-tooltip
    class="box-item"
    effect="dark"
    content="推拽可移动位置"
    :disabled="true"
    placement="left"
  >
    <div
      ref="sidebar"
      class="fixed select-none z-[100] shadow-12 cursor-pointer right-0 text-[12px] rounded-lg overflow-hidden"
      :style="{ top: `${positionY}px` }"
      style="filter: drop-shadow(0 0 5px rgba(100, 100, 100, 0.2))"
      @mousedown="startDrag"
    >
      <div v-for="(item, index) in sideBarList">
        <el-popover
          placement="left"
          popper-class="wrap"
          :show-arrow="false"
          :popper-style="{
            padding: '0px',
            margin: '0px',
            backgroundColor: 'var(--el-color-primary-light-2)',
            border: 'none',
            maxHeight: '250px',
            maxWidth: '250px',
            color: '#fff',
            display: 'inline-flex',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center'
          }"
        >
          <template #reference>
            <div
              class="w-[60px] h-[60px] box-border text-[12px] text-[#333] flex flex-col items-center justify-center select-none"
              @click="itemJump(item)"
              :class="
                index == 0
                  ? 'bg-appGreen item1 rounded-t-[8px]'
                  : 'bg-white item'
              "
            >
              <div class="flex-col flex justify-center items-center">
                <img
                  class="w-[24px] h-[24px] img select-none"
                  :src="item.picUrl"
                  alt=""
                  draggable="false"
                />
                <span>{{ item.picText }}</span>
              </div>
            </div>
          </template>
          <template #default>
            <div class="max-w-[250px] max-h-[250px]">
              <div class="rich-content" v-html="item.content"></div>
            </div>
          </template>
        </el-popover>
      </div>
      <div
        class="w-[60px] h-[40px] box-border text-[12px] text-[#333] flex flex-col items-center justify-center bg-white"
        v-show="showToTop"
        @click="toTop"
      >
        <el-icon size="18px"><ArrowUp /></el-icon>
      </div>
    </div>
  </el-tooltip>
</template>

<script setup>
import {
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  reactive,
  defineProps,
  defineEmits
} from 'vue'
import { useRouter } from 'vue-router'
import SellingWareAPI from '@/api/__generated__/App'

const emit = defineEmits(['toTop'])
const sideBarList = ref([])
const data = ref({})
const showToTop = ref(false) // 控制回到顶部按钮显示
const positionY = ref(window.innerHeight / 2)
const router = useRouter()
const isDragging = ref(false)
let startY = 0
let scrollBound = false // 标志位，是否已经绑定过了
const form = reactive({
  category: ['GC-PIC-CBGJL']
})

const init = async () => {
  const res = await SellingWareAPI.getPicList(form)
  data.value = res.data
  sideBarList.value = data.value['GC-PIC-CBGJL']
}

const toTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
  emit('toTop')
}
const onScroll = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop
  showToTop.value = scrollTop > 20
}

onMounted(async () => {
  await init()
  if (!scrollBound) {
    window.addEventListener('scroll', onScroll)
    scrollBound = true
  }
})

onUnmounted(() => {
  if (scrollBound) {
    window.removeEventListener('scroll', onScroll)
    scrollBound = false
  }
})

const startDrag = (e) => {
  isDragging.value = true
  startY = e.clientY - positionY.value
  document.addEventListener('mousemove', onDrag)
  document.addEventListener('mouseup', stopDrag)
}

const onDrag = (e) => {
  if (isDragging.value) {
    const newY = e.clientY - startY
    const minY = 0
    const maxY = window.innerHeight

    if (newY < minY || newY > maxY) {
      // 超出边界，停止拖拽
      stopDrag()
      return
    }

    positionY.value = newY
  }
}

const stopDrag = () => {
  isDragging.value = false
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
}
const itemJump = (item) => {
  if (!item?.jump) {
    return
  }
  const jump = item.jump
  switch (jump.jumpType) {
    // 路由跳转
    case 'GC-JP-LYTZ':
      // 确保以 / 开头，防止跳转错误
      router.push(
        jump.jumpContent.startsWith('/')
          ? jump.jumpContent
          : '/' + jump.jumpContent
      )
      break

    // 弹窗跳转
    case 'GC-JP-TCTZ':
      window.open(jump.jumpContent)
      break

    // 外链跳转
    case 'GC-JP-WLTZ':
      window.location.href = jump.jumpContent
      break

    default:
      break
  }
}
</script>
<style scoped lang="scss">
::v-deep(.rich-content img) {
  max-width: 80%;
  max-height: 80%;
  object-fit: contain;
  display: block;
  margin: 0 auto;
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  15% {
    transform: scaleY(0.7) scaleX(1.2);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  30% {
    transform: translateY(-12px) scaleY(1.1) scaleX(0.9);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  45% {
    transform: scaleY(0.9) scaleX(1.1);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  55% {
    transform: translateY(-5px) scaleY(1.05) scaleX(0.95);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  65% {
    transform: scaleY(0.95) scaleX(1.05);
    animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
  }
  75% {
    transform: translateY(-2px) scaleY(1.02) scaleX(0.98);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
}
@keyframes slide {
  0%,
  100% {
    transform: translate(0);
  }
  40% {
    transform: translate(10px);
  }
  50% {
    transform: translate(-5px);
  }
  90% {
    transform: translate(10px);
  }
}

.item1 {
  &:hover {
    .img {
      animation: slide 2s;
    }
  }
}
.item {
  &:hover {
    .img {
      animation: bounce 1s;
    }
  }
}
</style>
