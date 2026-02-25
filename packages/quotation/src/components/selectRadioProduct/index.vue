<template>
  <Dialog
    :open="open"
    :category="ProductAPI.getProductCategory"
    :categoryFormatter="['cateName', 'cateProductCode']"
    :query="ProductAPI.getProductList"
    :tagName="'finishedProductName'"
    :mainKey="'finishedProductCode'"
    :title="'选择产品'"
    @close="emit('close')"
    @submit="save"
    width="1000px"
    height="500px"
    :selected="defaultSelection"
    :selection="tableType"
  >
    <template v-slot:cols>
      <el-table-column
        label="编码"
        property="finishedProductCode"
        align="center"
      >
      </el-table-column>
      <el-table-column
        property="finishedProductName"
        label="名称 "
        align="center"
      /> </template
  ></Dialog>
</template>
<script setup>
import Dialog from '@qiyin/components/Dialog'
import ProductAPI from '@/api/__generated__/Product'
import { ref, defineProps, defineEmits } from 'vue'
import { usePaginationSelect } from '@qiyin/hooks'
import OrgProductRelAPI from '@/api/__generated__/OrgProductRel'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  defaultCodes: {
    type: Array,
    default: []
  },
  tableType: {
    type: String,
    default: 'single'
  }
})
// console.log(props.defaultCodes)
const emit = defineEmits()
const { selection, defaultSelection, setDefaultSelect } = usePaginationSelect({
  service: ProductAPI.getProductDetails,
  defaultCodes: props.defaultCodes
})

const save = ({ selection }) => {
  emit('save', selection)
}
setDefaultSelect()
</script>
