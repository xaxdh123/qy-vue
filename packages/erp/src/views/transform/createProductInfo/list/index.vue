<template>
  <qy-table
    ref="tableRef"
    :data="list"
    border
    height="100%"
    tooltip-effect="dark"
    class="text-xs [&_td_.cell]:px-[2px]"
  >
    <cols />
  </qy-table>
</template>
<script setup lang="jsx">
import { ref } from 'vue'
import { useCol, useCreateInstance } from '@qiyin/hooks'
import to from 'await-to-js'
// import qyTable from '@lib/ludan/components/qyTable'
const createInstance = useCreateInstance()
const props = defineProps({
    list: {
        type: Array,
        default: () => []
    }
})
const { cols } = useCol(
  [
    {
      type: 'index',
      label: '序号',
      width: '55'
    },
    {
      prop: 'form.finishedProductName',
      label: '货品名称'
    },
    {
      prop: 'form.finishedProductCode',
      label: '货品编号'
    },
    {
        prop: 'form.productCateCode',
      label: '货品分类'
    },
    {
        prop: 'form.productRealNum',
      label: '货品数量'
    },
    {
        prop: 'form.productSimpleInfo',
      label: '基础信息'
    },
    {
        prop: 'form.productSimpleMaterial',
      label: '材质信息'
    },
    {
        prop: 'form.productSimpleCraft',
      label: '工艺信息'
    },
    {
        prop: 'form.flowProductRemark',
      label: '备注'
    }
  ],
)
function handleSelect(val) {}

async function init() {}
init()
</script>
<style scoped></style>
