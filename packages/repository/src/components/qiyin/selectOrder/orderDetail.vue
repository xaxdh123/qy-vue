<template>
  <div class="max-w-[1400px]">
    <el-table border :data="[row.productMain]">
      <cols />
    </el-table>
    <product-detail
      :open="dialog.product"
      :flow-product-id="productId"
      @close="dialog.product = false"
    />
  </div>
</template>
<script setup lang="tsx">
import { ElButton, ElTable } from 'element-plus'
import { ref, reactive } from 'vue'
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'
import { useConfig } from '@/hooks'
import type {
  ProduceFlowOrderQo,
  ProduceFlowOrderVo
} from '@api/data-contracts'
import productDetail from './productDetail.vue'

const props = defineProps({
  row: {
    type: Object,
    default: () => ({})
  }
})

const productId = ref<number | null>(null)
const dialog = reactive({
  product: false
})

function handleProductDetail(row: ProduceFlowOrderVo['productMain']) {
  productId.value = row?.flowProductId as number
  dialog.product = true
}

const { cols } = useCol([
  {
    label: '货品名称[详情]',
    prop: 'flowProductName',
    render(h, { row }) {
      return (
        <ElButton link type="primary" onClick={() => handleProductDetail(row)}>
          {row?.flowProductName}
        </ElButton>
      )
    }
  },
  {
    label: '编码',
    prop: 'flowProductCode'
  },
  {
    label: '货品数量',
    prop: 'productRealNum'
  },
  {
    label: '属性',
    prop: 'productSimpleInfo'
  },
  {
    label: '材质',
    prop: 'productSimpleMaterial',
    render(h, { row }) {
      return (
        <ElButton link type="primary">
          {row?.productSimpleMaterial}
        </ElButton>
      )
    }
  },
  {
    label: '工艺',
    prop: 'productSimpleCraft'
  },
  {
    label: '备注',
    prop: 'flowProductRemark'
  },
  {
    label: '设计图',
    prop: 'flowProductName',
    render(h, { row }) {
      return (
        <ElButton link type="primary">
          {row?.flowProductName}
        </ElButton>
      )
    }
  }
])
</script>
