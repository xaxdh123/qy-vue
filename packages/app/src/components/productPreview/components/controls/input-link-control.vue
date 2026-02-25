<template>
  <div class="flex space-x-1">
    <input-select
      :key="props.options"
      :label="props.label"
      :value="currentValue"
      :options="props.options"
      :multiple="props.multiple && isChild"
      :disabled="props.disabled"
      :disabled2="props.disabled2"
      v-bind="attrs"
      @change="handleChange"
    />
    <template v-if="value.length && !isChild && currentSelect.children">
      <input-link-control
        :label="currentSelect.label"
        :link-value="[...props.linkValue, ...value]"
        :value="value.slice(1)"
        :options="currentSelect.children"
        :multiple="props.multiple"
        v-bind="attrs"
        @change="handleEmit"
        :disabled="props.disabled"
        :disabled2="props.disabled2"
      />
    </template>
  </div>
</template>

<script setup>
import { nextTick } from 'vue'
import { inputSelect } from './index'
const props = defineProps({
  label: {
    type: String,
    default: ''
  },
  value: {
    type: Array,
    default: () => []
  },
  linkValue: {
    type: Array,
    default: () => []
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
  },
  disabled2: {
    type: Boolean,
    default: false
  }
})

const attrs = useAttrs()

const value = ref(props.value ? props.value : [])

const emit = defineEmits(['change', 'link-change'])

const isChild = computed(() =>
  props.options.every((option) => !option.children?.length)
)
const currentValue = computed(() =>
  isChild.value ? value.value.join(',') : value.value[0]
)
const currentSelect = computed(() => {
  if (!value.value || isChild.value) return null
  return props.options.find((i) => i.value === value.value[0])
})

watch(
  () => props.options,
  () => {
    value.value = props.value ? props.value : []
  }
)

watch(
  () => props.disabled,
  () => {
    value.value = !props.disabled ? value.value : []
  }
)

function handleChange(val) {
  value.value = Array.isArray(val) ? val : [val]
  if (isChild.value) {
    emit('change', [...props.linkValue, ...value.value])
  }
}

function handleEmit(val) {
  emit('change', val)
}
</script>
