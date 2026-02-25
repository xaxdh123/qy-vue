import {
  ref,
  computed,
  inject,
  watch,
  unref,
  nextTick,
  getCurrentInstance
} from 'vue'
import { h } from 'vue'
// import { InjectionStoreKey } from '@lib/utils/constant'
import { onActivated, onDeactivated, onBeforeUnmount, onMounted } from 'vue'

interface LayerConfig {
  closable?: boolean
  vNode: any
  id?: string
}

interface BottomBarState {
  visible: boolean
  height: number
  minHeight: number
  maxHeight: number
  lastHeight?: number
  layers: number
  renderLayers: LayerConfig[]
  bottomBarRender: any
}

// 获取屏幕高度的 80%
const defaultMaxHeight =
  typeof window !== 'undefined' ? Math.floor(window.innerHeight * 0.8) : 800

// 全局状态
const state = ref<Map<string, BottomBarState>>(new Map())

export interface Options {
  id: string
  /**
   * 组件销毁后是否销毁Bottombar
   */
  destroy?: boolean
  destroyWhenPathChange?: boolean
  componentName?: string
}

// 监听渲染函数变化，更新层
function processRenderResult(result: any): LayerConfig[] {
  // 确保处理 ref 类型的结果
  const unwrappedResult = unref(result)

  if (!unwrappedResult) {
    return []
  }

  if (Array.isArray(unwrappedResult)) {
    // 过滤掉空值或无效的层
    return unwrappedResult
      .filter((item) => item != null)
      .map((item) => {
        // 如果是使用 defineLayer 创建的层
        if (item?.type === 'bottombar-layer') {
          return {
            closable: item.props?.closable ?? false,
            id: item.props?.id,
            vNode: item.props?.children
          }
        }
        // 如果是直接传入的 VNode
        return {
          closable: false,
          vNode: item
        }
      })
  }

  // 如果是使用 defineLayer 创建的层
  if (unwrappedResult?.type === 'bottombar-layer') {
    return [
      {
        closable: unwrappedResult.props?.closable ?? false,
        id: unwrappedResult.props?.id,
        vNode: unwrappedResult.props?.children
      }
    ]
  }

  // 单个元素的情况
  return [
    {
      closable: false,
      vNode: unwrappedResult
    }
  ]
}

// 新的配置方式
export function defineLayer(
  vNode: any,
  config: { closable?: boolean; id?: string } = {}
) {
  return {
    type: 'bottombar-layer',
    props: {
      closable: config.closable ?? true,
      id: config.id,
      children: vNode
    }
  }
}

// 提取出来的底部栏状态管理
export function useBottomBarState(componentName?: string) {
  // 获取或初始化当前组件的状态
  if (componentName && !state.value.has(componentName)) {
    state.value.set(componentName, {
      visible: false,
      height: 48,
      minHeight: 48,
      maxHeight: defaultMaxHeight,
      lastHeight: undefined,
      layers: 1,
      renderLayers: [],
      bottomBarRender: null
    })
  }

  const currentState = state.value.get(componentName)!

  // 计算属性：是否显示
  const isVisible = computed({
    get: () => currentState.visible,
    set: (value: boolean) => {
      if (value) {
        currentState.height = currentState.lastHeight || currentState.height
      } else {
        currentState.lastHeight = currentState.height
      }
      currentState.visible = value
      currentState.bottomBarRender = value
    }
  })

  // 高度相关方法
  const setHeight = (height: number) => {
    const newHeight = Math.max(
      currentState.minHeight,
      Math.min(currentState.maxHeight, height)
    )
    currentState.height = newHeight
  }

  const setMinHeight = (height: number) => {
    currentState.minHeight = height
    if (currentState.height < height) {
      currentState.height = height
    }
  }

  const setMaxHeight = (height: number) => {
    currentState.maxHeight = height
    if (currentState.height > height) {
      currentState.height = height
    }
  }

  const setBottomBarRender = (renderFn: any) => {
    currentState.bottomBarRender = renderFn
  }

  const setLayers = (count: number, layers?: LayerConfig[]) => {
    if (layers) {
      const prevLayerCount = currentState.renderLayers.length
      currentState.renderLayers = layers
      currentState.layers = layers.length

      if (layers.length === 0) {
        currentState.visible = false
        currentState.bottomBarRender = null
      } else {
        currentState.visible = true
        setBottomBarRender(() => layers)
      }
    } else {
      currentState.layers = count
      const newHeight = Math.max(
        currentState.minHeight * count,
        currentState.height
      )
      setHeight(newHeight)
    }
  }

  // 显示/隐藏方法
  const show = () => {
    isVisible.value = true
  }

  const hide = () => {
    isVisible.value = false
  }

  const toggle = () => {
    isVisible.value = !isVisible.value
  }

  // 通过 id 关闭指定的 layer
  const closeLayer = (id: string) => {
    const index = currentState.renderLayers.findIndex(
      (layer) => layer.id === id
    )
    if (index !== -1) {
      // 获取所有层的 DOM 节点
      const layerElements = document.querySelectorAll('.layer-wrapper')
      // 获取要关闭的层的实际高度（包括 padding 和 margin）
      const layerToClose = layerElements[index] as HTMLElement

      // 移除层
      currentState.renderLayers.splice(index, 1)
      currentState.layers = currentState.renderLayers.length

      if (currentState.renderLayers.length === 0) {
        currentState.visible = false
        currentState.bottomBarRender = null
      } else if (currentState.renderLayers.length === 1) {
        // 先更新渲染
        setBottomBarRender(() => currentState.renderLayers)
        // 在 DOM 更新后获取最后一层的高度
        nextTick(() => {
          const lastLayer = document.querySelector(
            '.layer-wrapper'
          ) as HTMLElement
          if (lastLayer) {
            const newHeight = Math.max(
              lastLayer.offsetHeight,
              currentState.minHeight
            )
            setHeight(newHeight)
          }
        })
      } else {
        // 多于一层时，减去关闭层的高度
        const heightToReduce = layerToClose
          ? layerToClose.offsetHeight
          : currentState.minHeight

        const newHeight = Math.max(
          currentState.height - heightToReduce,
          currentState.minHeight * currentState.layers
        )
        setHeight(newHeight)
        setBottomBarRender(() => currentState.renderLayers)
      }
    }
  }

  // 重置方法
  const reset = () => {
    currentState.visible = false
    currentState.height = 50
    currentState.minHeight = 50
    currentState.maxHeight = defaultMaxHeight
    currentState.lastHeight = undefined
    currentState.layers = 1
    currentState.renderLayers = []
    currentState.bottomBarRender = false
  }

  // 调整 bottomBar 高度的函数
  const adjustHeight = () => {
    if (currentState.visible && currentState.renderLayers.length > 0) {
      nextTick(() => {
        const layerElements = document.querySelectorAll('.layer-wrapper')
        if (layerElements.length > 0) {
          let totalHeight = 0
          layerElements.forEach((layer) => {
            const layerEl = layer as HTMLElement
            totalHeight += layerEl.offsetHeight
          })
          const newHeight = Math.max(
            totalHeight,
            currentState.minHeight * currentState.layers
          )
          setHeight(newHeight)
        }
      })
    }
  }

  // 监听窗口大小变化
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', () => {
      const newMaxHeight = Math.floor(window.innerHeight * 0.8)
      setMaxHeight(newMaxHeight)
    })
  }

  return {
    allState: state,
    state: currentState,
    isVisible,
    setHeight,
    setMinHeight,
    setMaxHeight,
    setLayers,
    show,
    hide,
    toggle,
    closeLayer,
    reset,
    adjustHeight,
    setBottomBarRender
  }
}

// 递归查找组件名称
function findComponentName(instance: any): string | undefined {
  if (!instance) return undefined

  // 如果当前实例有名称，直接返回
  if (instance.type?.name) {
    return instance.type.name
  }

  // 递归查找父组件
  if (instance.parent) {
    return findComponentName(instance.parent)
  }

  // 如果没有找到名称，返回一个默认值或生成一个唯一ID
  throw new Error('[useBottomBar]组件名称未找到')
}

export function useBottomBar(
  render: ((h: any) => any) | null,
  opts: Options = { id: null }
) {
  if (!opts.id) {
    console.error('[useBottomBar]请在确保options中传入id！')
  }
  // const route = useRoute()
  const instance = getCurrentInstance()
  //@ts-ignore
  instance.type.__barId ??= opts.id
  const componentName = opts.id ?? findComponentName(instance)
  // 使用提取出来的状态管理
  const {
    state: currentState,
    isVisible,
    setHeight,
    setMinHeight,
    setMaxHeight,
    setLayers,
    show,
    hide,
    toggle,
    closeLayer,
    reset,
    adjustHeight,
    setBottomBarRender
  } = useBottomBarState(componentName)

  // 创建一个延迟执行的 render 函数包装器
  const delayedRender = ref(null)

  // 在组件挂载后再设置 render 函数，避免过早执行
  onMounted(() => {
    delayedRender.value = render
  })

  // 监听渲染函数变化，更新层
  watch(
    () => {
      if (!delayedRender.value) return null
      try {
        const result = delayedRender.value(h)
        // 如果结果是 ref，则监听其值的变化
        return unref(result)
      } catch (error) {
        console.error('Error executing render function:', error)
        return null
      }
    },
    (newResult) => {
      try {
        if (newResult) {
          const layers = processRenderResult(newResult)
          currentState.renderLayers = layers
          currentState.layers = layers.length
          currentState.visible = true
          setBottomBarRender(() => currentState.renderLayers)
          // 调整高度
          adjustHeight()
        }
      } catch (error) {
        console.error('Error processing render result:', error)
      }
    }
  )

  // 渲染相关方法（当提供 render 函数时）
  if (render) {
    Object.assign(opts, {
      destroyWhenPathChange: true,
      destroy: true
    })

    const bottomBarRender = computed(() => currentState.bottomBarRender)
    const renderingBottomBar = () => {
      if (!delayedRender.value) return

      try {
        const result = delayedRender.value(h)
        const layers = processRenderResult(result)
        currentState.renderLayers = layers
        currentState.layers = layers.length
        setBottomBarRender(() => layers)

        // 调整高度
        adjustHeight()
      } catch (error) {
        console.error('Error in renderingBottomBar:', error)
      }
    }
    const destroyBottomBar = () => {
      currentState.renderLayers = []
      currentState.layers = 0
      setBottomBarRender(null)
    }

    onActivated(() => {
      if (!bottomBarRender.value && delayedRender.value) {
        renderingBottomBar()
      }
    })

    onMounted(() => {
      // 在组件挂载后执行渲染，此时所有变量都已初始化
      nextTick(() => {
        if (!bottomBarRender.value && delayedRender.value) {
          renderingBottomBar()
        }
      })
    })

    onBeforeUnmount(() => {
      if ((opts as Options).destroy) destroyBottomBar()
    })

    return {
      // 状态
      state,
      isVisible,
      bottomBarRender,

      // 高度控制
      setHeight,
      setMinHeight,
      setMaxHeight,
      setLayers,

      // 显示控制
      show,
      hide,
      toggle,
      closeLayer,

      // 重置
      reset,

      // 渲染控制
      renderingBottomBar,
      destroyBottomBar
    }
  }

  return {
    // 状态
    state,
    isVisible,

    // 高度控制
    setHeight,
    setMinHeight,
    setMaxHeight,
    setLayers,

    // 显示控制
    show,
    hide,
    toggle,
    closeLayer,

    // 重置
    reset
  }
}

// 为了保持向后兼容
export default useBottomBar
