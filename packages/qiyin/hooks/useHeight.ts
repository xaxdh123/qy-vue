/**
 * todo: 支持跨层级组件计算高度...
 */

import {
  ref,
  onMounted,
  h,
  onBeforeUnmount,
  nextTick,
  type Directive,
  type SetupContext
} from 'vue'

interface Opts {
  /**
   * 最小高度，单位px
   */
  minHeight?: string
  /**
   * 减去高度，单位px
   */
  minus?: string
  /**
   * 多余的高度，单位px
   */
  defaultHeight?: string
}

/**
 * 自动计算满屏高度减去目标后的高度
 * v-compute绑定需要减去高度的元素
 * v-compute.target或者v-compute.gap绑定需要减去margin和padding的元素
 * @example
 * ```html
 * <template>
 *  <div v-compute>...</div>
 *  <wrapper>
 *    <el-table v-compute.target>...</el-table>
 *  </wrapper>
 *  <div v-compute>...</div>
 * </template>
 * ...
 * ```
 * ```javascript
 * const { wrapper, vCompute } = useHeight()
 * ```
 */
function generateRandomString(length: number) {
  let result = ''
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const charactersLength = characters.length
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength))
  }
  return result
}

export default function (opts: Opts = {}) {
  const defaultOpts: Opts = {
    minHeight: '800px',
    minus: '0px',
    defaultHeight: '136px'
  }
  opts = Object.assign(defaultOpts, opts)
  const height = ref('')
  const observer = ref<InstanceType<typeof MutationObserver> | null>(null)
  const targetRect = ref(0)
  const id = '__Computed_Wrapper'
  // 头部、导航条以及padding的高度
  /**
   * 要减去的高度的元素标识符，用data-h=[hLabel]来标记
   */
  const hLabel = generateRandomString(16)

  onMounted(() => {
    window.addEventListener('resize', setHeights)
    setHeights()
    observe()
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', setHeights)
    observer.value?.disconnect()
  })

  const getHeight = (heights: number[]) => {
    let str = '100vh'
    const minus = (px: string) => {
      str += ` - ${px}`
    }

    minus(opts.defaultHeight as string)
    minus(`${targetRect.value}px`)
    minus(`${opts.minus}`)
    heights.forEach((i) => minus(`${i}px`))
    return `calc(${str})`
  }

  function checkMinHeight() {
    const el = document.getElementById(id) as HTMLElement
    if (!el) return
    const elHeight = el.getBoundingClientRect().height
    if (elHeight <= 200) height.value = opts.minHeight as string
  }

  function observe() {
    const nodes = document.querySelectorAll(`[data-h="${hLabel}"]`)
    observer.value = new MutationObserver(setHeights)
    nodes.forEach((node) => {
      observer.value?.observe(node, {
        childList: true,
        subtree: true,
        attributes: true
      })
    })
  }

  function getNodesHeight(hLabel: string) {
    const nodes = document.querySelectorAll(`[data-h="${hLabel}"]`)
    const heights: number[] = []
    nodes.forEach((node) => {
      heights.push(getAbsoluteHeight(node as HTMLElement))
    })
    return heights
  }

  function getAbsoluteHeight(el: HTMLElement) {
    const styles = window.getComputedStyle(el)
    const margin = getGap(styles)
    return Math.ceil(el.offsetHeight + margin)
  }

  function setHeights() {
    const heights = getNodesHeight(hLabel)
    height.value = getHeight(heights)
    nextTick(() => {
      checkMinHeight()
    })
  }

  function getGap(styles: CSSStyleDeclaration) {
    return (
      parseFloat(styles.marginTop) +
      parseFloat(styles.marginBottom) +
      parseFloat(styles.paddingTop) +
      parseFloat(styles.paddingBottom)
    )
  }

  const vCompute: Directive<HTMLElement> = {
    mounted(el, { modifiers }, vnode) {
      if (modifiers.target || modifiers.gap) {
        const styles = window.getComputedStyle(el)
        targetRect.value += getGap(styles)
      } else {
        el.setAttribute('data-h', hLabel)
      }
    }
  }

  const wrapper = (props: any, { slots }: SetupContext) =>
    h(
      'div',
      {
        style: { height: height.value, overflow: 'auto' ,width:'100%'},
        id
      },
      slots.default?.()
    )

  return { hLabel, height, wrapper, vCompute, setHeights, observe }
}
