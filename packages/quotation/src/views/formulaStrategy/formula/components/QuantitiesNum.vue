<template>
  <el-dialog
    v-model="props.QuantitiesNumFlag"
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
        v-for="(item, index) in actual"
        :key="index"
        :label="item.inputParamTypeValue + '-' + item.inputParamName"
        ><template #default="{ row }"
          ><el-tag
            @click="openFormula(item)"
            v-if="item.inputParamType == 'GC_FP_FORMULA'"
            >{{ item.resultValue }}</el-tag
          ><span v-else>{{ item.resultValue }}</span></template
        ></el-table-column
      >
      <el-table-column prop="funcResultPrice" label="结果" />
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
  QuantitiesNumFlag: {
    type: Boolean,
    default: true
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
const actual = ref([])
const detailData = ref()
const formulaFlag = ref(false)
const flag = ref(false)
const loading = ref(true)
const title = ref('')
const open = async () => {
  const body = {
    quoteKey: props.row.quoteKey,
    itemCode: props.row.itemCode
  }
  const res = await QuoteAPI.getRedisQuoteDetails(body)
  tableData.value[0] = res.data

  let arr = []
  actual.value = tableData.value[0].actualParamDetails
  title.value = '自定义函数-' + res.data.funcName
  loading.value = false
}
const emit = defineEmits()
const close = () => {
  emit('closeQuantitiesNum')
}
const openFormula = (val) => {
  val.itemCode = [...props.row.itemCode, val.inputParamCode]
  val.quoteKey = props.row.quoteKey

  detailData.value = val
  formulaFlag.value = true
}
</script>
