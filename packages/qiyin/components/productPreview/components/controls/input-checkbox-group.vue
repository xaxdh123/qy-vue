<template>
  <div ref="divRef">
    <InputCheckbox
      v-for="item in props.options"
      :model-value="
        props.multiple ? value?.includes(item.value) : value === item.value
      "
      :is-multi="props.multiple"
      :key="item.value"
      :label="item.label"
      :class="customCheckBoxGroupClass"
      :customCheckClass="props.customCheckClass"
      :value="item.value"
      :disabled="props.disabled || item.disabled"
      :remark-flag="props.remarkFlag"
      :readonly="props.readonly"
      @handle-check="handleCheck"
      @label-click="handleLabelClick(item)"
      @blank-click="handleLabelClick(item)"
      @dblclick="handleLabelDblClick(item)"
      @touchstart="handleTouchStart(item)"
      @touchend="handleTouchEnd(item)"
    >
      <template
        #suffix-icon
        v-if="props.remarkFlag && value?.includes(item.value)"
      >
        <MaterialRemark
          :attr-item="item.attrItem"
          @change="(val) => handleRemarkChange(val, item)"
          ref="remarkRef"
          :key="item.value"
          :visible="popoverVisibleMap.get(item.value)"
          :readonly="props.readonly"
          @visibleChange="(visible) => handleVisibleChange(visible, item)"
        >
          <template #icon> &nbsp; </template>
        </MaterialRemark>
      </template>
      <template #suffix-icon v-else> </template>
      <template #append="{ checked }" v-if="slots.append">
        <slot name="append" :item :checked />
      </template>
    </InputCheckbox>
  </div>
</template>

<script setup>
import { setAnimate } from '../../utils'
import InputCheckbox from './input-checkbox'
import MaterialRemark from '../material-remark'

const props = defineProps({
  label: {
    type: String,
    default: ''
  },
  customLabel: {
    type: String,
    default: ''
  },
  value: {
    type: [String, Number, Array],
    default: ''
  },
  // 值的类型 string | object
  valueType: {
    type: String,
    default: 'string'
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
  customCheckBoxGroupClass: {
    type: String,
    default: ''
  },
  customCheckClass: {
    type: String,
    default: ''
  },
  remarkFlag: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const value = ref(getValue())
const emit = defineEmits(['change', 'handle-label-click'])
const attrs = useAttrs()
const divRef = ref()
const timer = new Map()
const remarkRef = ref()

defineExpose({
  setValue,
  setAnimate() {}
})

const popoverVisibleMap = ref(new Map())

watch(
  () => props.value,
  () => {
    value.value = getValue()
  },
  { immediate: true }
)

const slots = useSlots()

function getValue() {
  if (props.valueType === 'object') {
    return props.multiple ? (props.value ?? []) : (props.value?.[0] ?? [])
  }

  return formatValue(props.value)
}

let clickTimer = null

function handleLabelClick(item) {
  if (popoverVisibleMap.value.get(item.value)) return
  emit('handle-label-click', item)
}

const handleLabelDblClick = (item) => {
  clearTimeout(clickTimer)
  // 关闭其他所有 popover
  popoverVisibleMap.value.forEach((_, key) => {
    if (key !== item.value) {
      popoverVisibleMap.value.set(key, false)
    }
  })
  // 切换当前 popover 状态
  const currentVisible = popoverVisibleMap.value.get(item.value) || false
  popoverVisibleMap.value.set(item.value, !currentVisible)
}

const handleVisibleChange = (visible, item) => {
  // 如果当前 popover 打开，关闭其他所有 popover
  if (visible) {
    popoverVisibleMap.value.forEach((_, key) => {
      if (key !== item.value) {
        popoverVisibleMap.value.set(key, false)
      }
    })
  }
  popoverVisibleMap.value.set(item.value, visible)
}

const touchStartTime = ref(0)
const longPressDuration = 500 // 长按时间阈值，单位毫秒

function handleTouchStart(item) {
  touchStartTime.value = Date.now()
}

function handleTouchEnd(item) {
  const touchDuration = Date.now() - touchStartTime.value
  if (touchDuration >= longPressDuration) {
    handleLongPress(item)
  }
}

function handleLongPress(item) {
  if (!value.value?.includes(item.value)) {
    emit('handle-label-click', item)
  } else {
    // 关闭其他所有 popover
    popoverVisibleMap.value.forEach((_, key) => {
      if (key !== item.value) {
        popoverVisibleMap.value.set(key, false)
      }
    })
    // 切换当前 popover 状态
    popoverVisibleMap.value.set(
      item.value,
      !popoverVisibleMap.value.get(item.value)
    )
  }
}

function handleCheck(item, checked) {
  if (!value.value) value.value = []
  if (props.multiple) {
    const index = value.value.findIndex((i) => i === item)
    if (checked) {
      if (index > -1) return

      if (props.multiple) {
        value.value.push(item)
      } else {
        value.value = [item]
      }
    } else {
      if (index <= -1) return
      value.value.splice(index, 1)
    }
  } else {
    value.value = item
  }

  handleChange(value.value)
}

function handleChange(val, params) {
  const emitData = Array.isArray(val) ? val : [val]
  emit('change', emitData, params)
}

function formatValue(val) {
  if (!val) return []

  if (props.multiple) {
    const list = Array.isArray(val) ? val : val.split(',')
    return list.filter(Boolean)
  } else {
    return Array.isArray(val) ? val[0] : val
  }
}

/**
 * @param {*} val 多选可以是[1,2,3] 也可以是'1,2,3',单选可以是10, 也可以是[10]
 */
function setValue(val, params = { mouseEvent: false }) {
  value.value = formatValue(val)
  handleChange(value.value, params)
}

const handleRemarkChange = (val, item) => {
  if (item.attrItem.select_sku_list.length > 0) {
    item.attrItem.select_sku_list[0].remark = val
  }
}
</script>
