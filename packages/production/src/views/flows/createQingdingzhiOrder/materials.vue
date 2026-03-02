<template>
  <el-table class="mt-2" ref="widgetsTableRef" :data="props.materials" border>
    <cols />
  </el-table>
</template>
<script setup lang="jsx">
import { useCol } from '@qiyin/hooks'
import CutPaperForm from '@/components/CutPaperForm'

const props = defineProps(['materials'])
const { cols } = useCol([
  {
    label: '材质类型',
    prop: 'isHalfProduct',
    formatter(row, col, val) {
      return val ? '半成品' : '原材料'
    }
  },
  {
    label: '产品id',
    prop: 'widgetId',
    width: 100
  },
  {
    label: '任务单号',
    prop: 'arrangeNo',
    width: 160
  },
  {
    label: '材料名称',
    prop: 'sourceName',
    showOverflowTooltip: true,
    width: 200
  },
  {
    label: '长(mm)',
    prop: 'sourceLength'
  },
  {
    label: '宽(mm)',
    prop: 'sourceWidth'
  },
  {
    label: '需求数量',
    prop: 'sourceNeedCount'
  },
  {
    label: '材料编码',
    prop: 'sourceCode',
    showOverflowTooltip: true,
    width: 150
  },

  {
    label: '备注',
    prop: 'sourceRemark',
    type: 'edit-input',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    }
  },
  {
    label: '备注图片',
    prop: 'image',
    type: 'image',
    width: 90
  },

  {
    label: '补料数量',
    prop: 'pagerCount'
  },
  {
    label: '开数',
    prop: 'pagerCutCount'
  },
  {
    label: '买纸规格(长)',
    prop: 'pagerLength',
    width: 115
  },
  {
    label: '买纸规格(宽)',
    prop: 'pagerWidth',
    width: 115
  },
  {
    label: '库存',
    prop: 'repoInfo.huowei',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '地址',
    prop: 'repoInfo.dizhi',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '剩余数量',
    prop: 'sourceCount',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  },
  {
    label: '供应商',
    prop: 'repoInfo.gongyingshang',
    width: 200,
    formatter(r, c, v) {
      return r.isHalfProduct ? '-' : v ? v : '请手动填写'
    },
    controlProps({ row }) {
      return {
        disabled: !!row.isHalfProduct
      }
    }
  }
])
</script>
