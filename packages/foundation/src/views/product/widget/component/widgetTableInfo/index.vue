<template>
  <div class="attribute-type-container">
    <select-proprietary-attribute
      :detail="props.detail"
      :config="props.config"
      @change="val=>form.proprietaryAttrList=val"
    />
    <select-material-attribute
      :detail="props.detail"
      :config="props.config"
      @change="val=>form.materialAttrList=val"
    />
    <select-craft-attribute
      :detail="props.detail"
      :config="props.config"
      @change="val=>form.craftAttrRelList=val"
    />
  </div>
</template>
<script setup name="WidgetTableInfo">
import selectCraftAttribute from './selectCraftAttribute.vue'
import selectMaterialAttribute from './selectMaterialAttribute.vue'
import selectProprietaryAttribute from './selectProprietaryAttribute.vue'
import { CODE_ENUM } from '@/utils/enum'

const props = defineProps({
  /**
   * 传入数据
   */
  detail: {
    type: Object,
    default: null
  },
  config: {
    type: Array,
    default: () => []
  }
})
const form = reactive(props.detail
  ? props.detail
  : {
      proprietaryAttrList: [],
      materialAttrList: [],
      craftAttrRelList: [],
      displayRelList: [],
      catePartCode: '',
      finishedProductCode: '',
      finishedProductName: '',
      productCateCode: route.query.catePartCode || '',
      remark: '',
      sortNo: 0,
      curStatus: 0,
      isDel: 0,
      productTypeCode: 'GC-FP-TY-WIDGET',
      updateVersion: 0,
      shortName: '',
      displayImage: '',
      tinyLogo: '',
      widgetNo: 0,
      parentProductCode: ''
    })
function flatSort (widget, ret = []) {
  widget = flatDeleteImg(widget)
  widget.forEach((val, index1) => {
    // val.sortNo = index1
    val.saleFinishedProductAttrValues.forEach((item, index) => {
      item.sortNo = index
    })
  })
  return widget
}

function flatDeleteImg(widget) {
  return widget.map((val, index1) => {
    return {
      ...val,
      saleFinishedProductAttrValues: val.saleFinishedProductAttrValues.filter(i => !i.attrValueDevelop.includes('$$_CLEAR'))
    }
  })
}

defineExpose({
  getForm: () => ({
    ...form,
    finishedProductCode: `${CODE_ENUM.PRODUCT_CODE}-${form.finishedProductCode}`,
    proprietaryAttrList: flatSort(form.proprietaryAttrList),
    materialAttrList: flatSort(form.materialAttrList),
    craftAttrRelList: flatSort(form.craftAttrRelList)
  })
})

</script>
