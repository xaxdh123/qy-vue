<template>
  <input-wrapper
    v-slot="{ focus, blur }"
    :custom-class="props.wrapperClass"
    :title="props.label"
    :show="value !== ''"
  >
    <div ref="inputWrapperRef">
      <el-input
        v-model="value"
        :formatter="formatter"
        :parser="parseValue"
        :placeholder="props.label"
        :disabled="props.disabled"
        v-bind="attrs"
        size="small"
        ref="inputRef"
        @keydown="(ev) => emit('keydown', ev)"
        @keydown.enter.prevent.stop="emit('keydownEnter')"
        @click="selectAllText"
        @input="handleChange"
        @focus="focus"
        @blur="blur"
      >
        <template v-if="props.suffix" #suffix>
          <div class="!text-[0.7rem]">
            {{ props.suffix }}
          </div>
        </template>
      </el-input>
    </div>
  </input-wrapper>
</template>

<script setup>
import format from 'number-format.js'
import inputWrapper from './input-wrapper'
import { inputAmountFormatter } from '@qiyin/utils'
import { setAnimate } from '../../utils'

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

const attrs = useAttrs()

function parseToNumber(val) {
  if (!val) return ''
  val = val.replace(/[^0-9\.]/g, '')
  return val
}
const formatter = (val) => {
  if (!val) return ''
  return val.substr(-1) === '.' ? val : inputAmountFormatter('#,##0.####')(val)
}
const inputRef = ref()
const inputWrapperRef = ref()
const value = ref(+props.value || 0)
value.value = formatter(value.value)

// 监听 props.value 变化，同步更新内部 value
watch(
  () => props.value,
  (newVal) => {
    const formatted = formatter(String(+newVal || 0))
    if (formatted !== value.value) {
      value.value = formatted
    }
  }
)

const emit = defineEmits(['change', 'keydownEnter', 'keydown'])

function parseValue(val) {
  return val.replace(/[^0-9\.]/g, '')
}

function handleChange(val, params) {
  emit('change', parseValue(val), params)
}

function selectAllText() {
  inputRef.value.ref.setSelectionRange(0, inputRef.value.ref.value.length)
}

defineExpose({
  setValue,
  setAnimate() {
    setAnimate(inputWrapperRef)
    //inputRef?.value()
  },
  setFocus() {
    const inputEl = inputRef.value?.$el.querySelector('input')
    if (inputEl) {
      inputEl.focus({ preventScroll: true })
    }
  },
  setBlur() {
    inputRef.value.blur()
  },
  selectAllText
})

function setValue(val, params) {
  value.value = format('#,##0.####', val)
  handleChange(val, params)
}
</script>
