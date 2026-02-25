<template>
  <!-- 属性输入框 -->
  <div v-if="proprietaryAttrInput && inputabledAttrs.length" class="mb-3">
    <div
      class="mobile2XL:flex-col propertyInputWrapper mobile2XL:px-0 [&_.el-textarea\_\_inner]:!shadow-[0_0_0_2px_var(--product-primary)_inset] [&_.el-textarea\_\_inner]:px-2 [&_.el-textarea\_\_inner]:py-0.5 mobile2XL:[&_.el-textarea\_\_inner]:!shadow-[0_0_0_1px_var(--product-primary)_inset]"
    >
      <input-text
        :label="
          rows === 1
            ? safeParse(inputabledAttrs)
                .map((v) => v.attrName)
                .join(' * ')
            : null
        "
        size="default"
        :value="input"
        wrapper-class="!-top-[12px] !text-[16px]"
        class="!text-[15px]"
        ref="inputTextRef"
        type="textarea"
        :rows="rows"
        @change="handleInputChange"
        @paste="handlePaste"
      >
        <template #label>
          <div
            class="text-xs text-right mr-1 mobile2XL:w-full mobile2XL:text-center whitespace-nowrap"
          >
            <span
              v-for="(attr, index) in safeParse(inputabledAttrs)"
              :key="attr.attrCode"
              :class="[
                index < currentInput
                  ? 'text-[var(--product-primary)]'
                  : 'text-gray-400'
              ]"
              ><span v-if="index !== 0"> * </span>
              <span>
                {{ attr.attrName }}
              </span>
            </span>
          </div>
        </template>
      </input-text>
    </div>
  </div>
</template>
<script setup name="ProprietaryAttrInput" lang="jsx">
import { safeParse } from './utils'
import { EMITTER_EVENTS, KEY_TYPE_ENUM } from './constants'
import { useStore } from './context'
import useTrigger from './useTrigger'
import inputText from './components/controls/input-text'
import { useMagicKeys } from '@vueuse/core'
import { nextTick, watch } from 'vue'
import { noop } from 'lodash-es'

const props = defineProps({
  product: {
    type: Object,
    default: () => ({})
  },
  attrs: {
    type: Array,
    default: () => []
  }
})

defineExpose({
  get rows() {
    return rows.value
  }
})

const {
  context: { emitter, proprietaryAttrInput, regularAttr }
} = useStore()
const emit = defineEmits(['inputChange', 'inputConfirm'])

const input = ref('')
const inputTextRef = ref(null)
const rows = ref(1)
const { current, shift } = useMagicKeys({
  passive: false,
  onEventFired(e) {
    if (e.key === 'Enter' && !shift.value) {
      e.preventDefault()
    }
  }
})
const keysList = computed(() => Array.from(current))

watch(keysList, () => {
  if (!inputTextRef.value?.ref) return
  if (document.activeElement !== inputTextRef.value.ref) return
  emitter.emit(EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_KEYDOWN, {
    key: keysList.value[keysList.value.length - 1],
    rows: rows.value,
    value: input.value
  })

  if (
    !shift.value &&
    ['Enter', 'NumpadEnter'].some((i) => keysList.value.includes(i))
  ) {
    handleConfirm()
    // rows.value = 1
  }
})

watch(shift, () => {
  if (!shift.value) return
  if (document.activeElement !== inputTextRef.value.ref) return
  rows.value = Math.min(rows.value + 1, 5)
  insertNewlineAtCursor(inputTextRef.value.ref)
  nextTick(() => {
    inputTextRef.value.elInputRef.focus()
  })
})

watch(input, () => {
  emitter.emit(EMITTER_EVENTS._PROPRIETARY_ATTR_INPUT_VALUE_CHANGE, input.value)
})

useTrigger(() => {
  input.value = ''
})

const setFocus = () => {
  inputTextRef.value?.setFocus?.()
  inputTextRef.value.selectAllText()
}

window.setProprietaryAttrInputFocus = setFocus

onMounted(async () => {
  await nextTick()
  if (!inputTextRef.value) return
  inputTextRef.value?.setFocus?.()

  emitter.on(EMITTER_EVENTS._PROPRIETARY_ATTR_INPUT_FOCUS, () => {
    inputTextRef.value?.setFocus?.()
    inputTextRef.value.selectAllText()
  })

  emitter.on(EMITTER_EVENTS._SET_PROPRIETARY_ATTR_INPUT_VALUE, (value) => {
    input.value = value
    rows.value = value.split('\n').length
  })

  emitter.on(EMITTER_EVENTS._CLEAR_PROPRIETARY_ATTR_INPUT_VALUE, () => {
    input.value = ''
  })

  const textarea = inputTextRef.value.ref
  textarea.addEventListener('keydown', function (event) {
    setTimeout(() => {
      if (event.key === 'Backspace') {
        const cursorPosition = this.selectionStart // 获取光标位置
        const value = this.value
        // 检查光标前一个字符是否是换行符
        // 并且光标不在文本开头
        if (cursorPosition > 0 && value[cursorPosition - 1] === '\n') {
          // 使用setTimeout确保在值更新后执行
          setTimeout(() => {
            const lines = this.value.split('\n').length
            // 保证rows至少为1，或者根据初始值
            rows.value = Math.max(1, Math.min(lines, 5))
          }, 0)
        } else if (
          value.length === 0 ||
          (value.length === 1 && value[0] === '\n' && cursorPosition === 1) ||
          !input.value
        ) {
          // 处理删除最后一个字符是换行符，或者文本为空的情况
          setTimeout(() => {
            rows.value = 1
          }, 0)
        }
      }
    })
  })
})

function insertNewlineAtCursor(textareaElement) {
  if (!textareaElement) {
    return
  }

  const currentValue = textareaElement.value
  const selectionStart = textareaElement.selectionStart
  const selectionEnd = textareaElement.selectionEnd // 一般情况下，插入时start和end相同

  // 文本分为三部分：光标前，换行符，光标后
  const textBeforeCursor = currentValue.substring(0, selectionStart)
  const textAfterCursor = currentValue.substring(
    selectionEnd,
    currentValue.length
  )

  // 插入换行符并更新文本
  textareaElement.value = textBeforeCursor + '\n' + textAfterCursor

  // 更新光标位置到换行符之后
  const newCursorPosition = selectionStart + 1 // 因为插入了一个字符 '\n'
  textareaElement.selectionStart = newCursorPosition
  textareaElement.selectionEnd = newCursorPosition

  // 使textarea获得焦点，以便用户可以继续输入
  textareaElement.focus()
  textareaElement.scrollTop = textareaElement.scrollHeight
}

const inputabledAttrs = computed(() => {
  // 获取符合条件属性的attrCode数组
  const regularCodes = regularAttr
    .filter(
      (attr) =>
        attr.attrCode &&
        !attr.effectCraftCode &&
        attr.finishedProductCode === props.product.prod_code
    )
    .map((attr) => attr.attrCode)

  return props.attrs.filter(
    (attr) =>
      (attr.attrKeyType === KEY_TYPE_ENUM.INTEGER ||
        attr.attrKeyType === KEY_TYPE_ENUM.TEXT) &&
      !regularCodes.includes(attr.attrCode) &&
      attr.curStatus !== -1
  )
})

const currentInput = computed(() => {
  const inputs = input.value.split('*')
  return inputs.length
})

function handleInputChange(val) {
  input.value = val
  emit('inputChange', input.value, inputabledAttrs.value)
}

function handleConfirm() {
  emitter.emit(EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_CONFIRM, input.value)
}

function handlePaste(e) {
  setTimeout(() => {
    const lines = input.value.split('\n').length
    rows.value = lines > 5 ? 5 : lines
  })
}
</script>
<style lang="scss"></style>
