<template>
  <el-dialog
    v-model="props.MaterialFormulaFlag"
    :title="title"
    @closed="close"
    @opened="open"
    draggable
    width="80%"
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
        v-for="(item, index) in titleList"
        :key="index"
        :label="item.name"
        :prop="item.prop"
      />
      <el-table-column
        v-for="(item, index) in tableData[0]?.itemResultList"
        :key="index"
        :label="typeList[item.itemType] + '-' + item.itemName"
      >
        <template #default="{ row }"
          ><el-tag @click="openDialog(item)">{{
            item.itemResult
          }}</el-tag></template
        >
      </el-table-column>

      <el-table-column prop="formulaResultPrice" label="结果"
        ><template #default="{ row }"
          ><el-tag @click="openMaterialFormula2(row)">{{
            row.formulaResultPrice
          }}</el-tag></template
        ></el-table-column
      >
    </el-table>

    <AForm
      v-if="AformFlag"
      :AformFlag="AformFlag"
      :row="detail"
      @close="closeAform"
    ></AForm>
    <CustomInterval
      v-if="CustomIntervalFlag"
      :CustomIntervalFlag="CustomIntervalFlag"
      @closeCustom="CustomIntervalFlag = false"
      :row="detail"
    ></CustomInterval>

    <MaterialModel
      v-if="MaterialModelFlag"
      :MaterialModelFlag="MaterialModelFlag"
      @closeMaterialModel="clsoeMaterialModel"
      :row="detail"
    ></MaterialModel>
    <QuantitiesNum
      v-if="QuantitiesNumFlag"
      :QuantitiesNumFlag="QuantitiesNumFlag"
      @closeQuantitiesNum="closeQuantitiesNum"
      :row="detail"
    ></QuantitiesNum>
    <MaterialFormula2
      v-if="MaterialFormula2Flag"
      :MaterialFormula2Flag="MaterialFormula2Flag"
      @closeMaterialFormula2="closeMaterialFormula2"
      :row="detail"
    ></MaterialFormula2>
    <MaterialFormula
      v-if="flag"
      :MaterialFormulaFlag="flag"
      @closeMaterialFormula="flag = false"
      :row="detail"
    ></MaterialFormula>
  </el-dialog>
</template>
<script setup>
import { ref, defineProps, defineEmits } from 'vue'

import AForm from './AForm.vue'
import CustomInterval from './CustomInterval.vue'
import MaterialFormula2 from './MaterialFormula2.vue'
import QuantitiesNum from './QuantitiesNum.vue'
import MaterialModel from './MaterialModel.vue'
import QuoteAPI from '@/api/__generated__/Quote'
const props = defineProps({
  MaterialFormulaFlag: {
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
const flag = ref(false)
const title = ref('')
const detailData = ref()
const detail = ref()
const AformFlag = ref(false)
const MaterialFormula2Flag = ref(false)
const CustomIntervalFlag = ref(false)
const QuantitiesNumFlag = ref(false)
const MaterialModelFlag = ref(false)
const loading = ref(true)

const typeList = reactive({
  GC_FP_FORM: '表单入参',
  GC_FP_FORMULA: '公式入参',
  GC_FP_VARIABLE: '公共变量入参',
  GC_FP_RANGE: '自定义区间入参',
  GC_FP_FUNCTION: '自定义函数入参',
  GC_FP_MODEL: '计算模型入参'
})
const openDialog = (val) => {
  if (val.itemType == 'GC_FP_FORM') {
    AformFlag.value = true
  } else if (val.itemType == 'GC_FP_FORMULA') {
    flag.value = true
  } else if (val.itemType == 'GC_FP_RANGE') {
    CustomIntervalFlag.value = true
  } else if (val.itemType == 'GC_FP_FUNCTION') {
    QuantitiesNumFlag.value = true
  } else if (val.itemType == 'GC_FP_MODEL') {
    MaterialModelFlag.value = true
  }

  let obj = {
    itemCode: [...props.row.itemCode, val.itemCode],
    quoteKey: props.row.quoteKey
  }

  detail.value = obj
}
const open = async () => {
  const body = {
    quoteKey: props.row.quoteKey,

    itemCode: props.row.itemCode
  }
  const res = await QuoteAPI.getRedisQuoteDetails(body)
  title.value = '公式-' + res.data.formulaName
  tableData.value[0] = res.data

  titleList.value = []
  let data = tableData.value[0]
  let arr = []

  tableData.value[0].inputParamList.map((item, index) => {
    let obj = {}
    obj.prop = 'value' + index
    obj.name = '外部入参-' + item.attr_name
    data['value' + index] = item.attr_value
    arr.push(obj)
  })
  if (tableData.value[0].boxBasicAttrList) {
    tableData.value[0].boxBasicAttrList.map((item, index) => {
      let obj = {}
      obj.prop = 'value' + index
      obj.name = '中间箱入参-' + item.basicAttrName
      data['value' + index] = item.basicAttrValue
      arr.push(obj)
    })
  }
  titleList.value = arr
  loading.value = false
}

const emit = defineEmits()
const close = () => {
  emit('closeMaterialFormula')
}

const closeAform = () => {
  AformFlag.value = false
}

const closeCustomInterval = () => {
  CustomIntervalFlag.value = false
}

const clsoeMaterialModel = () => {
  MaterialModelFlag.value = false
}
const closeQuantitiesNum = () => {
  QuantitiesNumFlag.value = false
}
const closeMaterialFormula2 = () => {
  MaterialFormula2Flag.value = false
}
const getData = (row) => {
  detailData.value = row.formulaResultVOList
}
const openMaterialFormula2 = (val) => {
  detail.value = val
  MaterialFormula2Flag.value = true
}
</script>
<style scoped>
.el-tag {
  cursor: pointer;
}
</style>
