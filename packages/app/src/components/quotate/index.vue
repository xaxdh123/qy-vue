<template>
  <div class="relative border-gray-300">
    <preview
      @proprietary-attr-input-confirm="handleAttrInputConfirm"
      @attribute-change="handleAttributeChange"
      ref="productRef"
      :product-detail="productDetail"
      @attributeChange="changeNum"
      :num="num"
      :flag="flag"
      :defaultData="defaultData"
      :disabled="disabled"
      :unitMap="unitMap"
      @reset-all-widget-value="handleClearCache"
      @craft-change="handleClearCache"
      :proprietaryAttrInput="proprietaryAttrInput"
      :isApp="true"
      :readonly="readonly"
    />
  </div>
</template>

<script setup>
import preview from '@qiyin/components/productPreview'
import { ElMessage } from 'element-plus'
import { nestedWidgets } from '@qiyin/utils'

const props = defineProps({
  ware: {
    type: Object,
    default: null
  },
  num: {
    type: Number,
    default: 10
  },
  flag: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: null
  },
  unitMap: {
    type: Array,
    default: []
  },
  proprietaryAttrInput: {
    type: Boolean,
    default: false
  },
  productDetails: {
    type: Object,
    default: {}
  },
  shareFlag: {
    type: Boolean,
    default: false
  },
  defaultData: {
    type: Object,
    default: null
  },
  share: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const productDetail = ref([])
const productRef = ref(null)
const defaultData = ref()
const show = ref(false)
defineExpose({
  getRawForm() {
    return productRef.value.getRawForm()
  },
  getForm() {
    return productRef.value.getForm()
  },
  setValue(attr, value) {
    return productRef.value.setValue(attr, value)
  }
})

const emit = defineEmits([
  'productCache',
  'clearCache',
  'attributeChange',
  'handleClearCache',
  'changeNum'
])

watch(
  () => props.ware,
  () => {
    if (props.ware) {
      if (props.flag) {
        if (props.share) {
          defaultData.value = props.defaultData

          defaultData.value.own_attr.map((item) => {
            item.attr_value = `${item.attr_value}`
          })
          init()
        } else {
          defaultData.value = props.defaultData
          console.log(props.defaultData)
          defaultData.value.own_attr.map((item) => {
            item.attr_value = `${item.attr_value}`
          })

          const nestWidgets = nestedWidgets(
            props.productDetails?.productDetailsVo?.widgetList || [],
            props.productDetails?.productDetailsVo?.finishedProductCode
          )
          productDetail.value = [
            {
              ...props.productDetails.productDetailsVo,
              children: nestWidgets
            }
          ]

          console.log(312312312, productDetail.value)
        }
      } else {
        if (props.ware) init()
      }
    }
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
    emit('handleClearCache')
  }
}
const handleClearCache = () => {
  emit('handleClearCache')
}
const changeNum = (val) => {
  emit('changeNum')
}
</script>
