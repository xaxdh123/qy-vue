<template>
  <el-checkbox
    v-bind="$attrs"
    v-model="value"
    :label="props.label"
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
  }
})

const value = ref(props.value)

const emit = defineEmits(['change'])
watch(value, () => {
  handleChange(value.value)
})

function handleChange (val) {
  emit('change', val)
}

// handleChange(false)

</script>
