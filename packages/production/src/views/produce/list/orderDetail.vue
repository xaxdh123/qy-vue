<template>
  <div class="max-w-[84vw]">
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
    width: 160,
    prop: 'flowProductName',
    render(h, { row }) {
      return (
        <ElButton
          link
          type="primary"
          onClick={() =>
            handleProductDetail(row as ProduceFlowOrderVo['productMain'])
          }
        >
          {row?.flowProductName}
        </ElButton>
      )
    }
  },
  {
    label: '编码',
    width: 120,
    prop: 'flowProductCode'
  },
  {
    label: '订单数量',
    width: 80,
    align: 'center',
    prop: 'productRealNum'
  },
  {
    label: '属性',
    width: 200,
    prop: 'productSimpleInfo'
  },
  {
    label: '材质',
    width: 200,
    prop: 'productSimpleMaterial',
    render(h, { row }) {
      return (
        <ElButton link type="primary">
          <span style="word-wrap:break-word;word-break:break-all;white-space:pre-wrap !important;">
            {row?.productSimpleMaterial}
          </span>
        </ElButton>
      )
    }
  },
  {
    label: '工艺',
    width: 200,
    prop: 'productSimpleCraft'
  },
  {
    label: '设计图',
    width: 120,
    prop: 'flowProductName',
    render(h, { row }) {
      return (
        <ElButton link type="primary">
          {row?.flowProductName}
        </ElButton>
      )
    }
  },
  {
    renderHeader(h) {
      return (
        <span>
          订单备注<span class="text-red-500">[仔细核对]</span>
        </span>
      )
    },
    render(h, { row }) {
      return (
        <span v-html={row?.flowProductRemark.replaceAll('\n', '<br>')}></span>
      )
    }
  }
])
</script>
