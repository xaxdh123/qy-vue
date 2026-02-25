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
          :type="props.inputType"
          :autosize="props.autosize"
          :rows="props.rows"
          @paste="handplePaste"
          @keydown="(ev) => emit('keydown', ev)"
          @keydown.enter="emit('onKeydownEnter')"
          @click="selectAllText"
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
import inputWrapper from '@lib/ludan/components/productPreview/components/controls/input-wrapper.vue'
import { setAnimate } from '@lib/ludan/components/productPreview/utils.js'
import { sizeInjectSymbol } from '@lib/ludan/components/productPreview/constants.js'
import { useAttrs } from 'vue'

const props = defineProps({
  inputType: {
    type: String,
    default: ''
  },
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
  e.preventDefault()
  if (!e.clipboardData.files.length) {
    const val = e.clipboardData.getData('text')
    value.value = value.value + val
    handleChange(value.value)
    return
  }

  for (const clipboardItem of e.clipboardData.files) {
    if (clipboardItem.type.startsWith('image/')) {
      emit('paste-image', clipboardItem, e)
    } else {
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
