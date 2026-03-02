<template>
  <div class="relative">
    <preview
      @proprietary-attr-input-confirm="handleAttrInputConfirm"
      @attribute-change="handleAttributeChange"
      ref="productRef"
      proprietary-attr-input
      resetabled
      :product-detail="productDetail"
      :regular-attr="props.ware?.wareAttrRelList"
    />
  </div>
</template>

<script setup>
import preview from '@qiyin/components/productPreview'
import { ElMessage } from 'element-plus'

const props = defineProps({
  ware: {
    type: Object,
    default: null
  }
})

const productDetail = ref([])
const productRef = ref(null)

defineExpose({
  getForm() {
    return productRef.value.getForm()
  },
  resetValue() {
    productRef.value.resetValue()
  }
})

const emit = defineEmits(['productCache', 'clearCache'])

watch(
  () => props.ware,
  () => {
    if (props.ware) init()
  },
  {
    immediate: true
  }
)

function init() {
  const nestWidgets = nestedWidgets(
    props.ware?.productDetailsVo?.widgetList || [],
    props.ware?.productDetailsVo?.finishedProductCode
  )
  productDetail.value = [
    {
      ...props.ware.productDetailsVo,
      children: nestWidgets
    }
  ]
}

function handleAttrInputConfirm(form) {
  emit('productCache', form)
}

function handleAttributeChange([form], attrContent, attrItem, value) {
  const index = form.own_attr.findIndex((attr) => attr === attrItem)
  if (index <= -1) {
    emit('clearCache')
  }
}

function nestedWidgets(list, productCode) {
  const ret = []
  for (const widget of list) {
    widget.children = widget.children || []
    if (!widget.parentProductCode) {
      continue
    }
    if (widget.parentProductCode === productCode) {
      ret.push(widget)
    } else {
      const parent = list.find(
        (i) => i.finishedProductCode === widget.parentProductCode
      )
      if (!parent) continue
      if (!parent.children) parent.children = []
      parent.children.push(widget)
    }
  }
  return ret
}
</script>
