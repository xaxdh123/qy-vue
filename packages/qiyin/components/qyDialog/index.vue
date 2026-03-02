<template>
  <div>
    <el-dialog
      ref="dialogRef"
      class="qy-dialog"
      :class="[
        props.size === 'small' && '[&_.el-dialog\_\_header]:!hidden',
        dialogId
      ]"
      :model-value="open"
      align-center
      append-to-body
      :style="{
        '--el-dialog-padding-primary': 0
      }"
      :show-close="false"
      :fullscreen="fullscreen"
      :z-index="zIndex"
      @closed="handleCancel"
      @opened="handleOpened"
      draggable
      v-bind="attrs"
    >
      <template #header>
        <div
          v-if="props.size === 'default'"
          :style="{
            borderBottom: '1px solid',
            borderColor: isScrollTop
              ? 'transparent'
              : 'var(--block-outline-color)',
            transition: 'border-color .2s linear'
          }"
          class="flex justify-between h-[var(--header-height)]"
          @dblclick="handleHeaderClick"
        >
          <div
            class="text-lg flex items-center pt-2 pl-[var(--content-padding)]"
          >
            <span v-if="!slots.header">
              {{ attrs.title }}
            </span>
            <div v-else-if="slots.header">
              <slot name="header"></slot>
            </div>
          </div>
          <div class="flex" @mousedown.stop>
            <div
              v-if="props.size === 'default'"
              class="qy-dialog__btn qy-dialog__btn--default"
              @click.stop="handleMinimize"
              @mousedown.stop
            >
              <span
                class="icon-[material-symbols--minimize] text-xl mb-3"
                role="img"
                aria-hidden="true"
              ></span>
            </div>
            <div
              v-if="props.showFullscreen"
              class="qy-dialog__btn qy-dialog__btn--default"
              @click.stop="scale"
              @mousedown.stop
            >
              <span
                v-if="!fullscreen"
                class="icon-[material-symbols--square-outline-rounded]"
                role="img"
                aria-hidden="true"
              ></span>
              <span
                v-else
                class="icon-[tdesign--fullscreen-exit-1]"
                role="img"
                aria-hidden="true"
              ></span>
            </div>
            <div
              class="qy-dialog__btn qy-dialog__btn--danger"
              @click.stop="handleCancel"
              @mousedown.stop
            >
              <span
                class="icon-[ri--close-line] text-xl"
                role="img"
                aria-hidden="true"
              ></span>
            </div>
          </div>
        </div>
      </template>
      <div
        class="qy-dialog__wrapper"
        :class="clsx(fullscreen && 'qy-dialog__wrapper--fullscreen')"
        :style="{
          maxHeight: hasFooter
            ? 'calc(100vh - var(--header-height) - var(--footer-height) - var(--sides-gap))'
            : 'calc(100vh - var(--header-height) - var(--sides-gap))',
          padding:
            props.size === 'small'
              ? 'var(--small-content-padding)'
              : 'var(--content-padding)'
        }"
      >
        <div
          v-if="props.size === 'small'"
          class="fixed -right-12 top-2 h-9 w-9 hover:bg-gray-600/80 transition-all"
        >
          <el-icon
            :size="36"
            class="cursor-pointer text-gray-100 active:scale-75 rounded-sm transition-all"
            @click="handleCancel"
          >
            <Close />
          </el-icon>
        </div>
        <slot />
      </div>

      <template #footer v-if="!$slots.footer && Array.isArray(layout)">
        <div
          class="flex justify-between h-[var(--footer-height)] px-[var(--content-padding)] items-center"
        >
          <div>
            <slot name="footer-left"></slot>
          </div>
          <div
            :class="{
              'qy-dialog__footer--outline': isScrollBottom
            }"
            class="qy-dialog__footer flex items-center justify-end"
          >
            <CancelButton v-if="layout.includes('cancel')"></CancelButton>
            <ConfirmButton v-if="layout.includes('confirm')"></ConfirmButton>
            <slot name="footer-append"></slot>
          </div>
        </div>
      </template>
      <template #footer v-else-if="hasFooter">
        <div
          :class="{
            'qy-dialog__footer--outline': isScrollBottom
          }"
          class="qy-dialog__footer px-[var(--content-padding)] min-h-[var(--footer-height)] flex items-center justify-end"
        >
          <slot
            name="footer"
            :layouts="layouts"
            :layoutsNode="Object.values(layouts)"
          />
        </div>
      </template>
    </el-dialog>

    <!-- 最小化视图 -->
    <div
      v-show="isMinimized"
      ref="minimizedRef"
      class="fixed left-0 top-0 bg-white rounded shadow-lg cursor-pointer z-[9999] hover:bg-gray-50"
      :style="minimizedStyle"
      style="width: 300px; height: 50px; will-change: transform"
    >
      <div
        class="flex items-center justify-between w-full pl-1 pr-4 h-full ml-2"
      >
        <div class="flex items-center gap-2">
          <div class="icon-[mdi--window-restore] text-gray-600"></div>
          <span class="text-sm text-gray-700 truncate max-w-[200px]">{{
            attrs.title
          }}</span>
        </div>
        <div class="flex items-center gap-2">
          <div
            class="p-1 hover:bg-gray-200 rounded"
            @click.stop="handleMinimize"
          >
            <div class="icon-[mdi--window-maximize] text-gray-600"></div>
          </div>
          <div class="p-1 hover:bg-red-100 rounded" @click.stop="handleCancel">
            <div class="icon-[mdi--close] text-red-600"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="tsx" name="QiyinDialog">
import clsx from 'clsx'
import { ElButton } from 'element-plus'
import {
  computed,
  ref,
  useAttrs,
  watchEffect,
  createVNode,
  useSlots,
  onMounted,
  unref,
  watch,
  onUnmounted,
  nextTick
} from 'vue'
import { useBreakpoints, useDraggable } from '@vueuse/core'
import { useDevice } from '@qiyin/hooks'

type LayoutKey = 'confirm' | 'cancel'
interface PropsTypes {
  layout?: LayoutKey[] | string | false
  fullscreen?: boolean
  /**
   * 手机端下会自动全屏
   */
  showFullscreen?: boolean
  confirmProps?: Record<string, any>
  size?: 'default' | 'small'
  zIndex?: number
}

declare global {
  interface Window {
    minimizedCount: number
    qyDialogMaxZIndex: number
  }
}

const OUTLINE_THRESHOLD = 5
const BASE_ZINDEX = 2000

const props = withDefaults(defineProps<PropsTypes>(), {
  layout: () => ['confirm', 'cancel'],
  fullscreen: false,
  showFullscreen: false,
  confirmProps: () => ({}),
  size: 'default',
  zIndex: 2000
})

const slots = useSlots() as {
  footer?: () => any
  footerAppend?: () => any
  [key: string]: any
}

const dialogRef = ref()
const isScrollTop = ref(true)
const isScrollBottom = ref(false)
const zIndex = ref(BASE_ZINDEX)
const { isMobile } = useDevice()

const layout = computed(() => {
  if (Array.isArray(props.layout)) return props.layout
  if (typeof props.layout === 'string')
    return props.layout.split(',').map((i) => i.trim())
})

const layouts = computed(() => {
  return {
    CancelButton: createVNode(CancelButton),
    ConfirmButton: createVNode(ConfirmButton)
  }
})

const hasFooter = computed(() => {
  return slots.footer || props.layout !== false
})

const closed = ref(false)
const fullscreen = ref(
  props.showFullscreen ? (isMobile ? true : props.fullscreen) : props.fullscreen
)
const emit = defineEmits(['confirm', 'cancel', 'close', 'opened', 'ok'])
const open = defineModel({ default: true })

watchEffect(() => {
  if (open.value) closed.value = false
})

defineExpose({})

const attrs = useAttrs()

// 生成唯一ID
const dialogId = `qy-dialog-${Math.random().toString(36).slice(2, 11)}`

// 添加最小化状态
const isMinimized = ref(false)

// 找到最小化视图的 div 元素
const minimizedRef = ref(null)

// 在 window 对象中维护最小化弹窗的计数器
if (!window.minimizedCount) {
  window.minimizedCount = 0
}

// 使用 useDraggable 实现最小化视图拖拽
const { x: minimizedX, y: minimizedY } = useDraggable(minimizedRef, {
  initialValue: {
    x: 5,
    y: window.innerHeight - 100 - (window.minimizedCount || 0) * 60
  },
  onMove(position) {
    minimizedRef.value.classList.add('dragging')
    document.body.classList.add('qy-dialog--dragging')
    minimizedX.value = Math.max(
      0,
      Math.min(window.innerWidth - 300, position.x)
    )
    minimizedY.value = Math.max(
      0,
      Math.min(window.innerHeight - 50, position.y)
    )
  },
  onEnd() {
    minimizedRef.value.classList.remove('dragging')
    document.body.classList.remove('qy-dialog--dragging')
  }
})

// 手动计算最小化卡片的样式
const minimizedStyle = computed(() => ({
  transform: `translate(${minimizedX.value}px, ${minimizedY.value}px)`,
  willChange: 'transform' // 提示浏览器优化
}))

// 监听滚动事件
function handleScroll(e: Event) {
  const target = e.target as HTMLElement
  const { scrollTop, scrollHeight, clientHeight } = target

  isScrollTop.value = scrollTop <= OUTLINE_THRESHOLD
  isScrollBottom.value =
    scrollHeight - (scrollTop + clientHeight) <= OUTLINE_THRESHOLD
}

function handleOpened() {
  const dialog = document.querySelector(`.${dialogId}.el-dialog`) as HTMLElement
  // 添加滚动监听
  dialog.addEventListener('scroll', handleScroll)
  updateDialogZIndex()
  emit('opened')
}

function scale() {
  fullscreen.value = !fullscreen.value
  // 全屏时确保在最上层
  updateDialogZIndex()
}

function noop() {}

function handleCancel() {
  console.log(123)
  if (closed.value) return
  closed.value = true
  isMinimized.value = false
  open.value = false
  const duration = getComputedStyle(document.documentElement).getPropertyValue(
    '--el-transition-duration'
  )
  emit('cancel')
  /**
   * 别名
   */
  emit('close')
  // 确保关闭动画完成
  // setTimeout(() => {}, (duration.match(/(.*)s/)[1] as unknown as number) * 1200)
}

// 修改 handleHeaderClick 函数，支持双击全屏
function handleHeaderClick(e) {
  if (!props.showFullscreen) return
  if (e.detail >= 2) {
    scale()
  }
}

function ConfirmButton() {
  return (
    <ElButton
      {...unref(props.confirmProps)}
      type="primary"
      class="dialog__footerBtn"
      onClick={() => {
        emit('confirm')
        /**
         * 兼容 ok 事件，用于兼容旧版本
         */
        emit('ok')
      }}
    >
      {unref(props.confirmProps).title || '确 认'}
    </ElButton>
  )
}

function CancelButton() {
  return (
    <ElButton class="dialog__footerBtn" onClick={() => handleCancel()}>
      取 消
    </ElButton>
  )
}

// 在 onMounted 生命周期中初始化 dialogPosition
onMounted(() => {
  // 初始化全局 z-index 管理
  if (typeof window.qyDialogMaxZIndex === 'undefined') {
    window.qyDialogMaxZIndex = BASE_ZINDEX
  }
  // 新打开的弹窗总是在最上层
  updateDialogZIndex()
})

// 更新对话框的 z-index
function updateDialogZIndex() {
  // 获取所有当前显示的弹窗遮罩层
  const allOverlays = Array.from(
    document.querySelectorAll('.el-overlay')
  ).filter((el) => {
    const style = window.getComputedStyle(el)
    return style.display !== 'none' && !el.classList.contains('is-message')
  }) as HTMLElement[]

  // 获取当前弹窗的遮罩层和对话框
  const currentOverlay = document
    .querySelector(`.${dialogId}`)
    ?.closest('.el-overlay') as HTMLElement
  const currentDialog = document.querySelector(
    `.${dialogId}.el-dialog`
  ) as HTMLElement

  if (!currentOverlay || !currentDialog) return

  // 计算新的最大 z-index
  const baseZIndex = BASE_ZINDEX
  window.qyDialogMaxZIndex = window.qyDialogMaxZIndex || baseZIndex
  const currentMaxZIndex = Math.max(
    window.qyDialogMaxZIndex,
    ...allOverlays.map((overlay) =>
      parseInt(window.getComputedStyle(overlay).zIndex || baseZIndex.toString())
    )
  )
  // 设置当前弹窗为最高层级
  const newMaxZIndex = currentMaxZIndex + 2
  window.qyDialogMaxZIndex = newMaxZIndex
  nextTick(() => {
    currentOverlay.style.zIndex = newMaxZIndex.toString()
    currentDialog.style.zIndex = (newMaxZIndex + 1).toString()
    zIndex.value = newMaxZIndex + 1
  })
}

// 组件卸载时清理事件监听
onUnmounted(() => {
  const container = document.querySelector(
    `.${dialogId} .qy-dialog__wrapper-container`
  ) as HTMLElement
  if (container) {
    container.removeEventListener('scroll', handleScroll)
  }
  if (isMinimized.value) {
    window.minimizedCount--
  }
})

// 修改 handleMinimize 函数
function handleMinimize() {
  isMinimized.value = !isMinimized.value
  const dialogDOM = document
    .querySelector(`.${dialogId}`)
    ?.closest('.el-overlay') as HTMLDivElement

  if (isMinimized.value) {
    dialogDOM.style.display = 'none'
    window.minimizedCount++
    minimizedY.value =
      window.innerHeight - 50 - (window.minimizedCount || 0) * 60
  } else {
    dialogDOM.style.display = 'block'
    window.minimizedCount--
    // 恢复显示时更新 z-index，确保在最上层
    updateDialogZIndex()
  }
}
</script>
<style lang="scss">
.qy-dialog {
  --small-content-padding: 16px;
  --content-padding: 24px;
  --header-height: 50px;
  --footer-height: 60px;
  --sides-gap: 10px;
  --block-outline-color: #e9e9e9;

  .el-dialog__footer {
    padding: 0px;
  }

  .el-dialog__header {
    margin: 0px;
    padding: 0px;
  }

  &__wrapper-container {
    position: relative;
    overflow: auto;
    width: 100% !important;
    height: 100%;
    min-width: 300px;
    min-height: 200px;

    &::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background-color: rgba(144, 147, 153, 0.3);
      border-radius: 3px;
      transition: background-color 0.3s;

      &:hover {
        background-color: rgba(144, 147, 153, 0.5);
      }
    }
  }

  .el-dialog {
    display: flex;
    flex-direction: column;
    max-height: 90vh;
  }

  .el-dialog__body {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  &__btn {
    @apply text-[1rem] w-[56px] h-full flex items-center justify-center;
    cursor: pointer !important;
    z-index: 10;

    &:active {
      @apply opacity-60;
    }

    &--default {
      @apply hover:bg-gray-100;
    }

    &--danger {
      @apply hover:bg-red-500 hover:text-white;
    }
  }
}

.qy-dialog__wrapper {
  overflow-y: auto;

  &--fullscreen {
    min-height: calc(100vh - var(--header-height) - var(--footer-height));
  }
}

.qy-dialog__footer {
  border-top: 1px solid transparent;
  transition: border-color 0.2s linear;

  &--outline {
    border-top-color: var(--block-outline-color);
  }
}

// 最小化视图的样式
.fixed.left-0.top-0.bg-white.rounded {
  user-select: none;

  * {
    user-select: none;
    -webkit-user-select: none;
  }
}
</style>
