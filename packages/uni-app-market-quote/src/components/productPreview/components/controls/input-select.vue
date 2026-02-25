<template>
  <input-wrapper
    v-slot="{ focus, blur }"
    :title="!!value ? `${props.label}${props.multiple ? '-多选' : ''}` : ''"
    :show="!!value"
  >
    <el-select
      v-model="value2"
      :placeholder="props.label"
      class="w-full"
      :disabled="props.disabled"
      v-bind="attrs"
      :multiple="props.multiple"
      @focus="focus"
      @blur="blur"
      @change="handleChange"
    >
      <el-option
        v-for="item in props.options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
        :disabled="item.disabled"
      />
    </el-select>
  </input-wrapper>
</template>

<script setup>
import inputWrapper from './input-wrapper'
// import { watch } from 'vue'
const props = defineProps({
  label: {
    type: String,
    default: ''
  },
  value: {
    type: [String, Number],
    default: ''
  },
  options: {
    type: Array,
    default: () => []
  },
  multiple: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const value2 = ref(
  props.multiple ? props.value.split(',').filter(Boolean) : props.value
)
// if (!props.multiple) {
//   const index = str.indexOf(target)
//   if (index !== -1) {
//     const removedStr = str.substring(0, index)
//
//     return removedStr
//   }
// }

const emit = defineEmits(['change'])

const attrs = useAttrs()

function handleChange(val) {
  const emitData = Array.isArray(val) ? val : [val]
  emit('change', emitData)
}

// 设置默认值
if (!props.disabled && props.value) {
  handleChange(value2.value)
}
</script>
