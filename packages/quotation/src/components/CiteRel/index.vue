<template>
  <el-table
    :data="tableData"
    style="width: 100%"
    border
    :key="props.code + Math.random() * 10000"
  >
    <el-table-column label="公式编码" align="center"
      ><template #default="{ row }">
        <span class="click" @click="checkFormula(row)">
          {{ row.formulaCode }}
        </span>
      </template></el-table-column
    >
    <el-table-column prop="formulaName" label="公式名称" align="center" />
    <el-table-column prop="formulaName" label="绑定产品" align="center">
      <template #default="{ row }">
        <div @click="openDialog(row)">
          {{
            (() => {
              const labels = Object.values(row.relProductMap || {})
              const show = labels.slice(0, 4)
              const rest = labels.length - show.length
              return show.join(',') + (rest > 0 ? `.... (+${rest}个)` : '')
            })()
          }}
        </div>
      </template>
    </el-table-column>
  </el-table>
  <qyDialog
    :model-value="dialogOpen"
    width="1200px"
    destroy-on-close
    align-center
    title="绑定产品列表"
    append-to-body
    draggable
    @opened="init"
    @closed="handleClosed"
    @confirm="submit"
  >
    <el-table border :data="dialogData" max-height="500px">
      <el-table-column prop="code" label="产品编码" />
      <el-table-column prop="name" label="产品名称" />
    </el-table>
  </qyDialog>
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

const dialogOpen = ref(false)
const tableData = ref([])
const dialogData = ref([])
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

const openDialog = (row) => {
  dialogOpen.value = true
  // 将 row.relProductMap 转换为数组格式，用于在弹窗中显示
  const productArray = []
  for (const [key, value] of Object.entries(row.relProductMap || {})) {
    productArray.push({
      code: key, // 产品编码
      name: value // 产品名称
    })
  }
  dialogData.value = productArray
}

const init = () => {}

const submit = () => {
  dialogOpen.value = false
  dialogData.value = []
}

const handleClosed = () => {
  dialogOpen.value = false
  dialogData.value = []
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
