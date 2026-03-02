import type { DirectiveBinding } from 'vue'

interface SelectAllOptions {
  /** 是否在获得焦点时自动全选，默认为 true */
  selectOnFocus?: boolean
  /** 是否在点击时全选，默认为 true */
  selectOnClick?: boolean
  /** 是否在双击时全选，默认为 false */
  selectOnDblClick?: boolean
}

/**
 * 点击后全选输入框的指令
 * 支持 input、textarea 等可输入元素
 */
export const vSelectAll = {
  mounted(el: HTMLElement, binding: DirectiveBinding<SelectAllOptions>) {
    const options: SelectAllOptions = {
      selectOnFocus: true,
      selectOnClick: true,
      selectOnDblClick: false,
      ...binding.value
    }

    // 检查元素是否支持文本选择
    const isInputElement = (element: HTMLElement): element is HTMLInputElement | HTMLTextAreaElement => {
      return element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement
    }

    if (!isInputElement(el)) {
      console.warn('v-select-all 指令只能用于 input 或 textarea 元素')
      return
    }

    const input = el as HTMLInputElement | HTMLTextAreaElement

    // 全选文本的辅助函数
    function selectAllText() {
      if (input.value) {
        input.select()
      }
    }

    // 处理焦点事件
    if (options.selectOnFocus) {
      input.addEventListener('focus', selectAllText)
    }

    // 处理点击事件
    if (options.selectOnClick) {
      input.addEventListener('click', (e: MouseEvent) => {
        // 延迟执行，确保点击事件完成后再全选
        setTimeout(() => {
          selectAllText()
        }, 0)
      })
    }

    // 处理双击事件
    if (options.selectOnDblClick) {
      input.addEventListener('dblclick', selectAllText)
    }

    // 存储清理函数到元素上，用于卸载时调用
    ;(el as any).__vSelectAllCleanup = () => {
      if (options.selectOnFocus) {
        input.removeEventListener('focus', selectAllText)
      }
      if (options.selectOnClick) {
        input.removeEventListener('click', input.querySelector('input')?.addEventListener as any)
      }
      if (options.selectOnDblClick) {
        input.removeEventListener('dblclick', selectAllText)
      }
    }
  },

  unmounted(el: HTMLElement) {
    // 清理事件监听器
    const cleanup = (el as any).__vSelectAllCleanup
    if (cleanup) {
      cleanup()
      delete (el as any).__vSelectAllCleanup
    }
  }
}
