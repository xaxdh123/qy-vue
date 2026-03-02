<template>
  <input-wrapper
    :custom-class="props.wrapperClass"
    :title="props.label"
    :show="value !== ''"
  >
    <template #title>
      <slot name="label"> </slot>
    </template>
    <template #default="{ focus, blur }">
      <div ref="inputWrapperRef">
        <el-input
          v-model="value"
          v-bind="attrs"
          :placeholder="props.label"
          :disabled="props.disabled"
          :size="size"
          ref="inputRef"
          @paste="handplePaste"
          @keydown="(ev) => emit('keydown', ev)"
          @keydown.enter="emit('keydownEnter')"
          @click="
            () => {
              if (attrs.rows === 1) selectAllText()
            }
          "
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
import inputWrapper from './input-wrapper'
import { setAnimate } from '../../utils'
import { sizeInjectSymbol } from '../../constants'
import { useAttrs } from 'vue'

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
  wrapperClass: {
    type: String,
    default: ''
  }
})

const slots = useSlots()
const attrs = useAttrs()

const size = 'small' // inject(sizeInjectSymbol, attrs.size ?? 'small')
const value = ref(props.value)
const inputWrapperRef = ref()
const inputRef = ref()

const emit = defineEmits(['change', 'keydownEnter', 'keydown', 'paste-image'])

watch(
  () => props.value,
  () => {
    value.value = props.value
  },
  { immediate: true }
)

defineExpose({
  setValue,
  setAnimate() {
    setAnimate(inputWrapperRef)
  },
  setFocus() {
    const inputEl = inputRef.value?.ref
    if (inputEl) {
      inputEl.focus({ preventScroll: true })
    }
  },
  setBlur() {
    inputRef.value.blur()
  },
  selectAllText,
  get ref() {
    return inputRef.value.ref
  },
  get elInputRef() {
    return inputRef.value
  }
})

function handplePaste(e) {
  if (!e.clipboardData.files.length) return

  e.preventDefault()
  for (const clipboardItem of e.clipboardData.files) {
    if (clipboardItem.type.startsWith('image/')) {
      emit('paste-image', clipboardItem, e)
    }
  }
}

function handleChange(val, params) {
  emit('change', val, params)
}

function setValue(val, params) {
  value.value = val
  handleChange(val, params)
}

function selectAllText() {
  inputRef.value.ref.setSelectionRange(0, inputRef.value.ref.value.length)
}
</script>
