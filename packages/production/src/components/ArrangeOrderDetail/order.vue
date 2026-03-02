<template>
  <div>
    <h2
      class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
    >
      大单详情
    </h2>
    <div>
      <el-table row-key="flowProduceNo" :data="props.produceFlowOrderList" height="100%" border>
        <orderCols />
      </el-table>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { useCol } from '@qiyin/hooks'
import { produce } from '@/utils/dataList.jsx'

const props = defineProps(['produceFlowOrderList'])

const { cols: orderCols } = useCol(produce, {
  showOverflowTooltip: true,
  width: 140,
  defaultValue: '-'
})

</script>
