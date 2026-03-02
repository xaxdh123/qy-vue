<template>
  <el-table
    border
    :data="props.widgets"
    max-height="500"
    row-key="flowProductCode"
  >
    <cols />
  </el-table>
</template>
<script setup lang="jsx">
import { useCol } from '@qiyin/hooks'
import { ElInputNumber } from 'element-plus'

const props = defineProps({
  widgets: {
    type: Array,
    default: []
  }
})

const { cols } = useCol([
  {
    label: '大单号',
    prop: 'produceFlowNo',
    showOverflowTooltip: false,
    render(h, { row }) {
      return (
        <span class={'text-xs w-[60px] text-center'}>{row.produceFlowNo}</span>
      )
    }
  },
  {
    label: '部件名称',
    prop: 'flowProductName'
  },
  {
    label: '数量',
    prop: 'planCount',
    width: 80,
    render(h, { row }) {
      return (
        <span class={'text-xs'}>
          {row.planCount === -1
            ? row.main.productRealNum
            : row.planCount}
        </span>
      )
    }
  },
  {
    label: '拼数',
    prop: 'widgetCountEachTypesetting',
    width: 90,
    render(h, { row }) {
      return (
        <ElInputNumber
          size="small"
          class={'w-[65px]'}
          modelValue={row.widgetCountEachTypesetting}
          onUpdate:modelValue={(val) => {
            row.widgetCountEachTypesetting = val
          }}
          controls-position="right"
        />
      )
    }
  }
])
</script>
