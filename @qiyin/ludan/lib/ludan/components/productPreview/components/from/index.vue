<template>
  <div v-if="fromFormAttr(props.attrContent.attrKeyType)">
    <template
      v-if="props.attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_PRODUCT"
    >
      <from-product
        :size="props.size"
        :inner-class="props.innerClass"
        :attr-content="props.attrContent"
        :attr-item="attrItem"
        :default-value="fromProductDefaultValue"
        @input-change="handleInputChange"
      />
    </template>
    <template v-if="props.attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_ATTRS">
      <from-attr
        :size="props.size"
        :inner-class="props.innerClass"
        :attr-content="props.attrContent"
        :attr-item="attrItem"
        :default-value="fromAttrDefaultValue"
        @input-change="handleInputChange"
      />
    </template>
  </div>
</template>
<script setup name="From">
import { getTargetAttr, clone } from '../../utils'
import {
  KEY_TYPE_ENUM,
  fromformPopupSymbol,
  sizeInjectSymbol,
  isFromformSymbol
} from '../../constants'
import fromAttr from './from-attr'
import fromProduct from './from-product'
import { cloneDeep } from 'lodash-es'
const props = defineProps({
  attrContent: {
    type: Object,
    default: null
  },
  attrItem: {
    type: Object,
    default: null
  },
  defaultValue: {
    type: Object,
    default: null
  },
  size: {
    type: String,
    default: 'default'
  },
  /**
   * 如果有来源属性的时候传入的class
   */
  innerClass: {
    type: String,
    default: ''
  },
  /**
   * 是否作为弹窗内容
   */
  popup: {
    type: Boolean,
    default: false
  },
  /**
   * 当前来源表单的层级
   */
  level: {
    type: Number,
    default: 1
  }
})

const attrItem = ref(props.attrItem)

defineExpose({
  getAttrItem() {
    return attrItem.value
  }
})

provide(fromformPopupSymbol, props.popup)
provide(sizeInjectSymbol, props.size)
provide(isFromformSymbol, true)

const fromProductDefaultValue = computed(() => {
  return props.defaultValue?.select_product_list
})

const fromAttrDefaultValue = computed(() => {
  return props.defaultValue?.select_attr_list
})

const fromFormAttr = (attrKeyType) => {
  return [KEY_TYPE_ENUM.FROM_ATTRS, KEY_TYPE_ENUM.FROM_PRODUCT].includes(
    attrKeyType
  )
}

const emit = defineEmits(['input-change'])
const handleInputChange = () => {
  emit('input-change', attrItem.value)
}
</script>
