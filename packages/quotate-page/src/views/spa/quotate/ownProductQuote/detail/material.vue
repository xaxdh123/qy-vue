<template>
  <div>
    <el-table
      v-if="props.materials.length"
      border
      :data="props.materials"
      row-class-name="!bg-sky-50"
    >
      <cols />
    </el-table>
  </div>
</template>
<script setup lang="jsx">
import { useCol } from '@qiyin/hooks'
import { ElTable } from 'element-plus'

const props = defineProps({
  materials: {
    type: Array,
    default: () => []
  }
})

const { cols } = useCol([
  {
    type: 'setup'
  },
  {
    label: '材质组',
    prop: 'sourceAttrName',
    width: 150
  },
  {
    label: '选中材质',
    prop: 'sourceAttrValue',
    width: 150
  },
  {
    label: '公式名',
    prop: 'formulaName',
    width: 150
  },
  {
    label: '重量',
    prop: 'weight',
    width: 150
  },
  {
    label: '详情',
    prop: 'formulaDetail'
  },
  {
    label: '价格',
    prop: 'widgetItemPrice',
    width: 150,
    fixed: 'right'
  }
], { id: 'QuoteDetailMaterialTable'})
</script>
