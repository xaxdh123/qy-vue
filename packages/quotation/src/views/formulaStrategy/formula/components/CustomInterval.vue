<template>
  <el-dialog
    v-model="props.CustomIntervalFlag"
    :title="title"
    @closed="close"
    @opened="open"
    width="80%"
    draggable
    :append-to-body="true"
    top="10%"
    z-index="2000"
  >
    <el-table
      :data="tableData"
      style="width: 100%"
      :border="true"
      v-loading="loading"
    >
      <el-table-column
        v-for="item in parmeDetail"
        :label="item.inputParamTypeValue + '-' + item.inputParamName"
        ><template #default="{ row }"
          ><el-tag
            v-if="item.inputParamType == 'GC_FP_FORMULA'"
            @click="openFormula(item.inputParamValue)"
            >{{ item.resultValue }}</el-tag
          ><span v-else>{{ item.resultValue }}</span>
        </template></el-table-column
      >

      <el-table-column prop="rangeResultCondition" label="选中条件" />
      <el-table-column prop="rangeResultTypeValue" label="结果类型" />
      <el-table-column
        v-for="item in leftFormulaResultList"
        :label="'公式-' + item.formulaName"
        ><template #default="{ row }"
          ><el-tag @click="openFormula(item)">{{
            item.formulaResultPrice
          }}</el-tag>
        </template></el-table-column
      >
      <el-table-column
        v-if="tableData[0]?.formulaResult.formulaCode"
        :label="'公式-' + tableData[0]?.formulaResult.formulaName"
        ><template #default="{ row }"
          ><el-tag
            style="color: red"
            @click="openFormula(tableData[0].formulaResult)"
            >{{ tableData[0]?.formulaResult.formulaResultPrice }}</el-tag
          >
        </template></el-table-column
      >
      <el-table-column prop="rangeResultPrice" label="结果"
        ><template #default="{ row }"
          ><span v-if="row.rangeResultTypeValue !== '公式'">{{
            row.rangeResultPrice
          }}</span></template
        ></el-table-column
      >
    </el-table>
    <MaterialFormula
      v-if="formulaFlag"
      :MaterialFormulaFlag="formulaFlag"
      :row="detailData"
      :isgetApi="flag"
      @closeMaterialFormula="formulaFlag = false"
    ></MaterialFormula>
  </el-dialog>
</template>
<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import MaterialFormula from './MaterialFormula.vue'
import QuoteAPI from '@/api/__generated__/Quote'
const props = defineProps({
  CustomIntervalFlag: {
    type: Boolean,
    default: false
  },
  row: {
    type: Object,
    default: {}
  },
  isgetApi: {
    type: Boolean,
    default: false
  }
})
const tableData = ref([])
const titleList = ref([])
const formulaFlag = ref(false)
const detailData = ref()
const parmeDetail = ref([])
const flag = ref(false)
const loading = ref(true)
const title = ref('')
const leftFormulaResultList = ref([])
const open = async () => {
  const body = {
    quoteKey: props.row.quoteKey,
    itemCode: props.row.itemCode
  }

  const res = await QuoteAPI.getRedisQuoteDetails(body)
  tableData.value[0] = res.data
  title.value = '自定义区间-' + res.data.rangeName
  let arr = []

  leftFormulaResultList.value = tableData.value[0].leftFormulaResultList
  parmeDetail.value = tableData.value[0].paramDetails
  loading.value = false
}
const emit = defineEmits()
const close = () => {
  emit('closeCustom')
}
const openFormula = (val) => {
  val.itemCode = [...props.row.itemCode, val.formulaCode]
  val.quoteKey = props.row.quoteKey

  detailData.value = val

  formulaFlag.value = true
}
</script>
<style>
.el-tag {
  cursor: pointer;
}
</style>
