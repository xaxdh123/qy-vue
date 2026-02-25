<template>
  <input-wrapper :title="props.label" :show="value !== ''">
    <template #default="{ focus, blur }">
      <div ref="inputWrapperRef">
        <el-input
          v-model="value"
          :placeholder="props.label"
          :disabled="props.disabled"
          v-bind="attrs"
          :size="size"
          ref="inputRef"
          type="textarea"
          :autosize="props.autosize"
          :rows="props.rows"
          @paste="handplePaste"
          @keydown="(ev) => emit('keydown', ev)"
          @keydown.enter="emit('onKeydownEnter')"
          @focus="focus"
          @blur="blur"
          @input="handleChange"
        >
          <template v-if="props.suffix" #suffix>
            <div>
              {{ props.suffix }}
            </div>
          </template>
        </el-input>
      </div>
    </template>
  </input-wrapper>
</template>

<script setup>
import inputWrapper from '@qiyin/components/productPreview/components/controls/input-wrapper.vue'
import { setAnimate } from '@qiyin/components/productPreview/utils.js'
import { sizeInjectSymbol } from '@qiyin/components/productPreview/constants.js'
import { useAttrs, nextTick } from 'vue'

const props = defineProps({
  label: {
    type: String,
    default: ''
  },
  suffix: {
    type: String,
    default: ''
  },
  value: {
    type: [String, Number],
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  autosize: {
    type: Boolean,
    default: false
  },
  isInputType: {
    type: Boolean,
    default: false
  },
  rows: {
    type: [String, Number],
    default: '6'
  },
  width: {
    type: String,
    default: '330'
  }
})

const slots = useSlots()
const attrs = useAttrs()

const size = inject(sizeInjectSymbol, attrs.size ?? 'small')
const value = ref(props.value)
const inputWrapperRef = ref()
const inputRef = ref()

watch(
  () => props.value,
  () => {
    if (!props.value) return
    value.value = props.value
  },
  { immediate: true }
)

const emit = defineEmits(['change', 'onKeydownEnter', 'keydown', 'paste-image'])

defineExpose({
  setValue,
  setAnimate() {
    setAnimate(inputWrapperRef)
  },
  setFocus() {
    inputRef.value.focus()
  },
  selectAllText
})

function handplePaste(e) {
  // 检查是否有图片文件
  const hasImageFiles =
    e.clipboardData.files.length > 0 &&
    Array.from(e.clipboardData.files).some((file) =>
      file.type.startsWith('image/')
    )
  if (!hasImageFiles) {
    return
  }
  e.preventDefault()
  if (!hasImageFiles) {
    // 尝试多种方式获取文本内容
    let val =
      e.clipboardData.getData('text/plain') ||
      e.clipboardData.getData('text') ||
      e.clipboardData.getData('text/html')

    // 如果是HTML内容，提取纯文本
    if (val && val.includes('<')) {
      // 创建临时DOM元素来解析HTML
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = val
      val = tempDiv.textContent || tempDiv.innerText || val
    }

    if (val) {
      // 获取光标位置
      const textarea = inputRef.value.ref
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const currentValue = value.value

      // 在光标位置插入粘贴的内容
      const newValue =
        currentValue.substring(0, start) + val + currentValue.substring(end)
      value.value = newValue
      handleChange(newValue)

      // 设置新的光标位置
      nextTick(() => {
        const newCursorPos = start + val.length
        textarea.setSelectionRange(newCursorPos, newCursorPos)
      })
    }
    return
  }

  // 处理图片文件
  for (const clipboardItem of e.clipboardData.files) {
    if (clipboardItem.type.startsWith('image/')) {
      emit('paste-image', clipboardItem, e)
    }
  }
}

function handleChange(val) {
  emit('change', val)
}

function setValue(val) {
  value.value = val
  handleChange(val)
}

function selectAllText() {
  inputRef.value.ref.setSelectionRange(0, inputRef.value.ref.value.length)
}
</script>
