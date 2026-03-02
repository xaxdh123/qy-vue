<template>
  <div class="flex">
    <input-select
      ref="selectRef"
      :key="props.options"
      :label="props.label"
      :value="currentValue"
      :options="props.options"
      :multiple="props.multiple && isChild"
      :disabled="props.disabled || props.readonly"
      v-bind="attrs"
      @change="handleChange"
    />
    <template v-if="value.length && !isChild && currentSelect.children">
      <input-link-control
        ref="childRef"
        :index="props.index + 1"
        :label="currentSelect.label"
        :link-value="[...props.linkValue, ...value]"
        :value="childValue"
        :options="currentSelect.children"
        :multiple="props.multiple"
        :readonly="props.readonly"
        v-bind="{
          ...props.childProps,
          ...attrs
        }"
        @change="handleEmit"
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
  childProps: {
    type: Object,
    default: () => ({})
  },
  index: {
    type: Number,
    default: 1
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const isChild = computed(() =>
  props.options.every((option) => !option.children?.length)
)
const attrs = useAttrs()
const selectRef = ref()
const childRef = ref()
const value = ref(props.value ? props.value?.slice(0, props.index) : [])

const emit = defineEmits(['change', 'link-change'])

const currentValue = computed(() =>
  isChild.value ? value.value.join(',') : value.value[0]
)
const childValue = computed(() => props.value?.slice(props.index))
const currentSelect = computed(() => {
  if (!value.value || isChild.value) return null
  return props.options.find((i) => i.value === value.value[0])
})

watch(
  () => props.disabled,
  () => {
    value.value = !props.disabled ? value.value : []
  }
)

defineExpose({
  setValue,
  setAnimate() {
    nextTick(() => {
      selectRef.value?.setAnimate()
      childRef.value?.setAnimate()
    })
  }
})

function setValue(val, params, index = 0) {
  let material = val ? val : [props.options[0].value]
  const setV = isChild.value ? material.slice(index) : material.slice(index, 1)
  value.value = setV
  selectRef.value?.setValue(isChild.value ? setV.join(',') : setV[0], params)
  nextTick(() => {
    childRef.value?.setValue(material, params, index + 1)
  })
}

function handleChange(val, params) {
  const { mouseEvent } = params
  value.value = Array.isArray(val) ? val : [val]
  if (!isChild.value) {
    /**
     * 如果是手动选择的
     * 会导致子选择框的值还是旧的值
     * 所以要手动重新赋值
     */
    if (mouseEvent) {
      const item = props.options.find((opt) => opt.value === val[0])
      nextTick(() => {
        childRef.value?.setValue(
          [...props.linkValue, val[0], item.children[0]?.value],
          params,
          props.index
        )
      })
    }
  } else {
    emit('change', [...props.linkValue, ...value.value], params)
  }
}

function handleEmit(val, params) {
  emit('change', val, params)
}
</script>
