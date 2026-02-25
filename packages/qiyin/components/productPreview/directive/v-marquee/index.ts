import { nextTick } from 'vue'

interface MarqueeOptions {
  speed?: number // px/s
  paused?: boolean
}

interface MarqueeInstance {
  wrapper: HTMLElement
  observer: ResizeObserver
  mutationObserver: MutationObserver
  animationStyle: string
  isHovering: boolean
  contentSpan: HTMLElement
}

const marqueeMap = new WeakMap<HTMLElement, MarqueeInstance>()

function ensureMarqueeStyleInjected() {
  if (document.getElementById('__marquee_style__')) return

  const style = document.createElement('style')
  style.id = '__marquee_style__'
  style.innerHTML = `
    @keyframes marqueeMove {
      0% { transform: translateX(0); }
      100% { transform: translateX(calc(-50% - 20px)); }
    }
  `
  document.head.appendChild(style)
}

export default {
  mounted(el: HTMLElement, binding: { value?: MarqueeOptions }) {
    ensureMarqueeStyleInjected()

    const speed = binding.value?.speed || 50
    // 增加默认参数处理 ▼
    const options = {
      speed: 50,
      paused: false,
      ...binding.value
    }

    // 创建基础结构
    const wrapper = document.createElement('div')
    wrapper.style.display = 'inline-flex'
    wrapper.style.whiteSpace = 'nowrap'
    wrapper.style.alignItems = 'center'

    // 创建主内容容器
    const contentSpan = document.createElement('span')
    while (el.firstChild) {
      contentSpan.appendChild(el.firstChild)
    }
    wrapper.appendChild(contentSpan)

    el.innerHTML = ''
    el.style.overflow = 'hidden'
    el.appendChild(wrapper)

    // 创建观察者
    const mutationObserver = new MutationObserver(() => {
      const instance = marqueeMap.get(el)
      if (!instance) return

      // 同步克隆节点内容
      const cloneSpan = instance.wrapper.querySelector('span:last-child')
      if (cloneSpan && cloneSpan !== instance.contentSpan) {
        cloneSpan.innerHTML = instance.contentSpan.innerHTML
      }

      // 内容变化后重新计算布局
      nextTick(() => calcAndAnimate(el))
    })

    const observer = new ResizeObserver(() =>
      nextTick(() => calcAndAnimate(el))
    )

    // 初始化实例
    const instance: MarqueeInstance = {
      wrapper,
      observer,
      mutationObserver,
      animationStyle: '',
      isHovering: false,
      contentSpan
    }
    marqueeMap.set(el, instance)

    // 事件监听
    const handleMouseEnter = () => {
      instance.isHovering = true
      updateAnimationState(el, options)
    }
    const handleMouseLeave = () => {
      instance.isHovering = false
      updateAnimationState(el, options)
    }

    el.addEventListener('mouseenter', handleMouseEnter)
    el.addEventListener('mouseleave', handleMouseLeave)

    // 初始布局计算
    observer.observe(el)
    observer.observe(contentSpan)
    mutationObserver.observe(contentSpan, {
      childList: true,
      subtree: true,
      characterData: true
    })

    // 清理函数
    el._marqueeCleanup = () => {
      el.removeEventListener('mouseenter', handleMouseEnter)
      el.removeEventListener('mouseleave', handleMouseLeave)
    }

    nextTick(() => calcAndAnimate(el))
  },

  updated(el: HTMLElement, binding: { value?: MarqueeOptions }) {
    const instance = marqueeMap.get(el)
    if (!instance) return

    // 更新后重新计算动画
    nextTick(() => {
      calcAndAnimate(el)
      updateAnimationState(el, binding.value || {})
    })
  },

  unmounted(el: HTMLElement) {
    const instance = marqueeMap.get(el)
    if (instance) {
      instance.observer.disconnect()
      instance.mutationObserver.disconnect()
      if (el._marqueeCleanup) el._marqueeCleanup()
      marqueeMap.delete(el)
    }
  }
}

function calcAndAnimate(el: HTMLElement) {
  const instance = marqueeMap.get(el)
  if (!instance) return

  const { wrapper, contentSpan } = instance
  const containerWidth = el.clientWidth
  const contentWidth = contentSpan.scrollWidth
  const options = (el as any)._vue_marquee_options || {}

  // 清除现有克隆节点
  const existingClones = Array.from(wrapper.children).filter(
    (child) => child !== contentSpan
  )
  existingClones.forEach((clone) => wrapper.removeChild(clone))

  // 需要跑马灯的情况
  if (contentWidth > containerWidth) {
    // 创建克隆节点
    const cloneSpan = contentSpan.cloneNode(true) as HTMLElement
    cloneSpan.style.marginLeft = '20px'
    wrapper.appendChild(cloneSpan)

    // 计算动画参数
    const totalMove = contentWidth + 20
    const duration = totalMove / (options.speed || 50)
    instance.animationStyle = `marqueeMove ${duration}s linear infinite`
  }

  updateAnimationState(el, options)
}

function updateAnimationState(el: HTMLElement, options: MarqueeOptions) {
  const instance = marqueeMap.get(el)
  if (!instance) return

  const { wrapper, animationStyle, isHovering } = instance
  // 修改这里 ▼ 处理undefined情况
  const shouldAnimate = !options.paused && isHovering && animationStyle

  wrapper.style.animation = shouldAnimate ? animationStyle : 'none'
  wrapper.style.transform = shouldAnimate ? 'none' : 'translateX(0)'
}
