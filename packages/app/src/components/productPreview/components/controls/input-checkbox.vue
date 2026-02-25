<template>
  <el-checkbox
    v-bind="$attrs"
    v-model="value"
    :label="props.label"
    :disabled="props.disabled"
  >
    <slot />
  </el-checkbox>
</template>

<script setup>
const props = defineProps({
  label: {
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

const value = ref(props.value)

const emit = defineEmits(['change'])
watch(value, () => {
  handleChange(value.value)
})

function handleChange(val) {
  emit('change', val)
}

defineExpose({
  setValue
})

function setValue(val) {
  value.value = val
  handleChange(val)
}

// handleChange(false)
</script>
