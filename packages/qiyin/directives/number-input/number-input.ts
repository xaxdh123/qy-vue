import type { DirectiveBinding } from 'vue'

interface NumberInputOptions {
  allowDecimal?: boolean
  allowNegative?: boolean
  maxLength?: number
}

function sanitizeNumberInput(
  value: string,
  options: NumberInputOptions = {}
): string {
  const { allowDecimal = true, allowNegative = false } = options

  // 移除非数字字符，保留小数点和负号
  let sanitized = value.replace(/[^\d.\-]/g, '')

  // 处理负号
  if (!allowNegative) {
    sanitized = sanitized.replace(/-/g, '')
  } else if (sanitized.indexOf('-') !== -1) {
    // 确保负号只出现在开头
    sanitized = '-' + sanitized.replace(/-/g, '')
  }

  // 处理小数点
  if (!allowDecimal) {
    sanitized = sanitized.replace(/\./g, '')
  } else if (sanitized.indexOf('.') !== sanitized.lastIndexOf('.')) {
    // 只保留第一个小数点
    const parts = sanitized.split('.')
    sanitized = parts[0] + '.' + parts.slice(1).join('')
  }

  return sanitized
}

export const vNumberInput = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    const options: NumberInputOptions = binding.value || {}

    // 处理输入事件
    el.addEventListener('input', (e: Event) => {
      const input = e.target as HTMLInputElement
      const sanitized = sanitizeNumberInput(input.value, options)
      if (sanitized !== input.value) {
        input.value = sanitized
        // 触发input事件以更新v-model
        input.dispatchEvent(new Event('input'))
      }
    })

    // 处理粘贴事件
    el.addEventListener('paste', (e: ClipboardEvent) => {
      e.preventDefault()
      const pastedText = e.clipboardData?.getData('text') || ''
      const input = e.target as HTMLInputElement
      const sanitized = sanitizeNumberInput(pastedText, options)
      // 获取当前选区
      const start = input.selectionStart || 0
      const end = input.selectionEnd || 0
      // 将粘贴的内容插入到当前位置
      const newValue =
        input.value.slice(0, start) + sanitized + input.value.slice(end)
      input.value = sanitizeNumberInput(newValue, options)
      // 设置光标位置
      input.setSelectionRange(
        start + sanitized.length,
        start + sanitized.length
      )
      // 触发input事件以更新v-model
      input.dispatchEvent(new Event('input'))
    })
  }
}
