<template>
  <input-wrapper
    v-slot="{ focus, blur }"
    :title="props.label"
    :show="value !== ''"
  >
    <el-input
      v-model="value"
      :formatter="formatValue"
      :parser="parseValue"
      :placeholder="props.label"
      :disabled="props.disabled"
      v-bind="$attrs"
      @input="handleChange"
      @focus="focus"
      @blur="blur"
    >
      <template
        v-if="props.suffix"
        #suffix
      >
        <div>
          {{ props.suffix }}
        </div>
      </template>
    </el-input>
  </input-wrapper>
</template>

<script setup>
import format from 'number-format.js'
import inputWrapper from './input-wrapper'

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
  }
})

const value = ref(+props.value || 0)
value.value = formatValue(value.value)

const emit = defineEmits(['change'])

function formatValue (val) {
  if (!val) return val
  return format('#,##0.', val)
}

function parseValue (val) {
  return val.replace(/,/g, '')
}

function handleChange (val) {
  emit('change', parseValue(val))
}

</script>
