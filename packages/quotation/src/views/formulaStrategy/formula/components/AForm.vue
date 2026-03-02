<template>
  <el-dialog
    v-model="props.AformFlag"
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
      <el-table-column prop="formResultTypeValue" label="表单类型" />
      <el-table-column prop="formResultMatchItem" label="匹配项" />
      <!-- <el-table-column prop="formResultChooseSection" label="选中区间" /> -->
      <el-table-column
        v-if="tableData[0]?.resultActualParamDetail"
        :label="
          tableData[0]?.resultActualParamDetail.inputParamTypeValue +
          '-' +
          tableData[0]?.resultActualParamDetail.inputParamName
        "
        ><template #default="{ row }"
          ><el-tag
            @click="openFormula(row.resultActualParamDetail.inputParamValue)"
            v-if="row.resultActualParamDetail.inputParamType == 'GC_FP_FORMULA'"
            >{{ row.resultActualParamDetail.resultValue }}</el-tag
          >
          <span v-else>{{
            row.resultActualParamDetail.resultValue
          }}</span></template
        ></el-table-column
      >

      <el-table-column label="选中行" width="600px">
        <template #default="{ row }">
          <el-tag
            v-for="item in row.formResultChooseItemAttrList"
            :key="item.basicAttrCode"
            >{{ item.basicAttrName + '：' + item.basicAttrValue }}</el-tag
          >
        </template>
      </el-table-column>
    </el-table>
    <MaterialFormula
      v-if="formulaFlag"
      :MaterialFormulaFlag="formulaFlag"
      :row="detailData"
      @closeMaterialFormula="formulaFlag = false"
    ></MaterialFormula>
  </el-dialog>
</template>
<script setup>
import { ref, defineProps, defineEmits, onMounted } from 'vue'
import MaterialFormula from './MaterialFormula.vue'
import QuoteAPI from '@/api/__generated__/Quote'
const props = defineProps({
  AformFlag: {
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
const formulaFlag = ref(false)
const detailData = ref()
const title = ref()
const loading = ref(true)
const open = async () => {
  if (props.isgetApi) {
    const body = {
      quoteKey: props.row.quoteKey,
      itemCode: props.row.itemCode
    }
    const res = await QuoteAPI.getRedisQuoteDetails(body)
    tableData.value[0] = res.data
    title.value = '表单-' + res.data.formName
    loading.value = false
  } else {
    tableData.value[0] = props.row
    title.value = '表单-' + props.row.formName
    loading.value = false
  }
}
const emit = defineEmits()
const close = () => {
  emit('close')
}
const openFormula = (val) => {
  val.itemCode = [...props.row.itemCode, val.formulaCode]
  val.quoteKey = props.row.quoteKey

  detailData.value = val
  formulaFlag.value = true
}
</script>
<style scoped>
.el-tag {
  margin-right: 5px;
}
</style>
