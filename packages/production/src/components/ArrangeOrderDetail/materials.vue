<template>
  <div>
    <h2
      class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
    >
      原材料信息
    </h2>
    <div>
      <el-table
        class="source"
        row-key="flowProduceNo"
        :data="props.arrangeOrderSourceList"
        height="100%"
        border
      >
        <colsMaterials />
      </el-table>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { sourceList } from '@/utils/dataList.jsx'
import { useCol } from '@qiyin/hooks'

const props = defineProps(['arrangeOrderSourceList'])

const { cols: colsMaterials } = useCol(sourceList)
</script>
