import {
  ref,
  computed,
  watch,
  unref,
  nextTick,
  getCurrentInstance,
  h,
  onActivated,
  onBeforeUnmount,
  onMounted
} from 'vue'
import { useRoute } from 'vue-router'

// --- 类型定义 ---

interface BottomBarState {
  visible: boolean
  height: number
  minHeight: number
  maxHeight: number
  lastHeight?: number
  content: any // 直接存储 VNode，不再是数组
}

export interface Options {
  id: string
  destroy?: boolean
  destroyWhenPathChange?: boolean
  componentName?: string
}

// --- 常量与全局状态 ---

const DEFAULT_MAX_HEIGHT =
  typeof window !== 'undefined' ? Math.floor(window.innerHeight * 0.8) : 800

const DEFAULT_BAR_HEIGHT = 48

// 全局状态 Map
const state = ref<Map<string, BottomBarState>>(new Map())

// --- 状态管理 (内部核心) ---

export function useBottomBarState(componentName?: string) {
  // 初始化状态
  if (componentName && !state.value.has(componentName)) {
    state.value.set(componentName, {
      visible: true,
      height: DEFAULT_BAR_HEIGHT, // 默认高度，可动态调整
      minHeight: 48,
      maxHeight: DEFAULT_MAX_HEIGHT,
      lastHeight: undefined,
      content: null
    })
  }

  const currentState = state.value.get(componentName)!

  // 显隐控制
  const isVisible = computed({
    get: () => currentState.visible,
    set: (value: boolean) => {
      if (value) {
        currentState.height = currentState.lastHeight || currentState.height
      } else {
        currentState.lastHeight = currentState.height
      }
      currentState.visible = value
    }
  })

  // 高度控制
  const setHeight = (height: number = DEFAULT_BAR_HEIGHT) => {
    console.log('setHeight', currentState.maxHeight, height)
    currentState.height = Math.max(
      currentState.minHeight,
      Math.min(currentState.maxHeight, height)
    )
  }

  const adjustHeight = () => {
    console.log(currentState, 'currentState')
    if (currentState.visible && currentState.content) {
      setTimeout(() => {
        // 假设您的组件模板中，内容的容器 class 为 .bottom-bar-content
        const contentEl = document.querySelector(
          '.bottom-bar-content'
        ) as HTMLElement
        console.log(contentEl, 'contentEl')
        if (contentEl) {
          console.log(
            'adjustHeight',
            contentEl.offsetHeight,
            currentState.minHeight
          )
          console.log(
            Math.max(
              contentEl.offsetHeight,
              contentEl ? 300 : currentState.minHeight
            )
          )
          setHeight(
            Math.max(
              contentEl.offsetHeight > 300 ? 300 : contentEl.offsetHeight,
              contentEl ? 300 : currentState.minHeight
            )
          )
        }
      }, 100)
    }
  }

  // 窗口大小变化监听
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', () => {
      if (!currentState) return
      currentState.maxHeight = Math.floor(window.innerHeight * 0.8)
    })
  }
  return {
    allState: state,
    state: currentState,
    isVisible,
    setHeight,
    setMinHeight: (val: number) => (currentState.minHeight = val),
    setMaxHeight: (val: number) => (currentState.maxHeight = val),
    show: () => (isVisible.value = true),
    hide: () => {
      console.log('isVisible.value = false')
      isVisible.value = false
    },
    toggle: () => (isVisible.value = !isVisible.value),
    reset: () => {
      currentState.visible = false
      currentState.height = 48
      currentState.content = null
    },
    adjustHeight
  }
}

// 辅助：递归查找组件名称
function findComponentName(instance: any): string | undefined {
  if (!instance) return undefined
  if (instance.type?.name) return instance.type.name
  if (instance.parent) return findComponentName(instance.parent)
  throw new Error('[useBottomBar] 组件名称未找到，请显式传入 ID')
}

// --- 主 Hook ---

export function useBottomBar(
  render: ((h: any) => any) | null,
  opts: Options = { id: '' }
) {
  if (!opts.id) {
    console.warn('[useBottomBar] 建议在 options 中传入 id 以确保状态唯一性')
  }

  const instance = getCurrentInstance()
  // @ts-ignore
  if (instance && opts.id) instance.type.__barId ??= opts.id
  const componentName = opts.id || findComponentName(instance)

  const {
    state: currentState,
    isVisible,
    setHeight,
    setMinHeight,
    setMaxHeight,
    show,
    hide,
    toggle,
    reset,
    adjustHeight
  } = useBottomBarState(componentName)

  const delayedRender = ref(render)

  // 更新内容的核心逻辑
  const updateContent = () => {
    if (!delayedRender.value) return
    try {
      const result = delayedRender.value(h)
      const rawContent = unref(result)
      console.log('updateContent', rawContent, result, componentName)
      // 如果返回了内容
      if (rawContent) {
        // 简单的归一化：支持返回 { vNode: ... } 对象或者直接返回 vNode
        if (
          rawContent &&
          typeof rawContent === 'object' &&
          'vNode' in rawContent
        ) {
          currentState.content = rawContent.vNode
        } else {
          currentState.content = rawContent
        }

        currentState.visible = true
        adjustHeight()
      } else {
        currentState.content = null
        currentState.visible = false
      }
    } catch (error) {
      console.error('[useBottomBar] Render Error:', error)
    }
  }

  // 仅当提供了 render 函数时才激活响应式更新逻辑
  if (render) {
    Object.assign(opts, { destroy: true })

    // 监听 render 函数内部依赖变化
    watch(() => {
      console.log('watch render')

      if (!delayedRender.value) return null
      try {
        const result = delayedRender.value(h)
        console.log('watch render', result)
        return unref(result)
      } catch {
        return null
      }
    }, updateContent)

    onMounted(() => {
      console.log('onMounted')
      nextTick(updateContent)
    })

    onActivated(() => {
      console.log('onActivated', currentState.content, delayedRender.value)
      // 重新激活时，如果当前没内容但有渲染函数，则重新渲染
      // if (!currentState.content && delayedRender.value) {
      reset()
      nextTick(() => {
        updateContent()
      })
      // }
    })

    onBeforeUnmount(() => {
      console.log('onBeforeUnmount')
      if (opts.destroy) {
        reset()
      }
    })
  }

  return {
    state: currentState, // 包含 .content，模板中直接渲染它
    isVisible,
    // 尺寸
    setHeight,
    setMinHeight,
    setMaxHeight,
    // 显隐
    show,
    hide,
    toggle,
    // 重置
    reset,
    // 手动刷新
    renderingBottomBar: updateContent
  }
}

export default useBottomBar
