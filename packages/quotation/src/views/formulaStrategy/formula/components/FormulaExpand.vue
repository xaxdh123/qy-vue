<template>
  <el-table
    :data="tableData"
    style="width: 90%; margin: 0 auto"
    v-if="tableData.length"
    :border="true"
    @expand-change="getDetail"
  >
    <el-table-column type="expand">
      <template #default="scope">
        <FormulaExpand
          v-if="scope.row.formula"
          :data="scope.row.formula"
        ></FormulaExpand>

        <Range v-if="scope.row.range" :row="scope.row.range"> </Range>
      </template>
    </el-table-column>
    <el-table-column prop="formulaName" label="公式名称" />
    <el-table-column prop="formulaResultPrice" label="结果"
      ><template #default="{ row }"
        ><el-tag @click="openMaterialFormula2(row)">{{
          row.formulaResultPrice
        }}</el-tag></template
      ></el-table-column
    >
  </el-table>
</template>
<script setup>
import { ref, defineProps, defineEmits, onActivated } from 'vue'
import QuoteAPI from '@/api/__generated__/Quote'
const props = defineProps({
  row: {
    type: Array,
    default: []
  }
})
const tableData = ref([])
const titleList = ref([])

// watch(
//   () => props.detailData,
//   () => {
//     if (props.detailData.length) {
//       tableData.value = props.detailData

//       let arr = []
//       tableData.value[0].inputParamList.map((item, index) => {
//         let obj = {}
//         obj.prop = 'value' + index
//         obj.name = '外部入参-' + item.attr_name
//         tableData.value[0]['value' + index] = item.attr_value
//         arr.push(obj)
//       })
//       if (tableData.value[0].boxBasicAttrList) {
//         tableData.value[0].boxBasicAttrList.map((item, index) => {
//           let obj = {}
//           obj.prop = 'value' + index
//           obj.name = '中间箱入参-' + item.basicAttrName
//           tableData.value[0]['value' + index] = item.basicAttrValue
//           arr.push(obj)
//         })
//       }
//       titleList.value = arr
//     }
//   },
//   {
//     immediate: true
//   }
// )
const getDetail = async (val) => {
  const body = {}
  const res = await QuoteAPI.getRedisQuoteDetails(body)
  val.detail = [res.data]
}
const emit = defineEmits()
const close = () => {
  emit('closeMaterialFormula')
}
const openAform = (val) => {
  emit('openAform', val)
}
const openMaterialModel = (val) => {
  emit('openMaterialModel', val)
}
const openCustomInterval = (val) => {
  emit('openCustomInterval', val)
}

const openQuantitiesNum = (val) => {
  emit('openQuantitiesNum', val)
}
const openMaterialFormula2 = (val) => {
  emit('openMaterialFormula2', val)
}
</script>
<style scoped>
.el-tag {
  cursor: pointer;
}
</style>
