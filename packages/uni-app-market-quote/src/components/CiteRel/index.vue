<template>
  <el-table :data="tableData" style="width: 100%" border>
    <el-table-column label="公式编码" align="center"
      ><template #default="{ row }">
        <span class="click" @click="checkFormula(row)">
          {{ row.formulaCode }}
        </span>
      </template></el-table-column
    >
    <el-table-column prop="formulaName" label="公式名称" align="center" />
  </el-table>
</template>
<script setup>
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether.ts'
import { ref, defineProps } from 'vue'
const props = defineProps({
  code: {
    type: String,
    default: ''
  }
})
const tableData = ref([])
const getData = async () => {
  if (props.code && props.code != '') {
    const res = await FormulaTogetherAPI.getItemCited({ code: props.code })
    tableData.value = res.data
  }
}

const checkFormula = (row) => {
  window.open(
    `/quotation/formulaStrategy/formula/detailsformula?code=${row.formulaCode}`
  )
}
watch(
  () => props.code,
  () => {
    getData()
  },
  { immediate: true }
)
</script>
<style scoped>
.click {
  color: rgb(37, 99, 235);
  text-decoration: underline;
  cursor: pointer;
}
</style>
