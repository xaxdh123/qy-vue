<template>
  <el-dialog
    v-model="props.open"
    @closed="emit('close')"
    width="80%"
    ref="dialog"
    top="10px"
    close-on-press-escape
    draggable
    z-index="2000"
  >
    <div ref="centent">
      <keep-alive>
        <div style="height: 100px" v-if="loading" v-loading="loading"></div>
        <Formula :row="tableData" title="" v-else></Formula
      ></keep-alive>
    </div>
  </el-dialog>
</template>
<script setup>
import { defineEmits, defineProps, ref } from 'vue'
import QuoteAPI from '@/api/__generated__/Quote'
import Formula from './formula.vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  keyCode: {
    type: String,
    default: ''
  }
})
const emit = defineEmits()
const tableData = ref([])
const loading = ref(true)

const dialog = ref(null)
const centent = ref(null)

const getData = async () => {
  const res = await QuoteAPI.getRedisQuoteDetails({
    quoteKey: props.keyCode,
    itemCode: []
  })

  tableData.value[0] = res.data
  changeData2(tableData.value[0])

  loading.value = false
}

getData()

const changeData2 = (val) => {
  if (val.formModelResultVOList.length) {
    val.formModelResultVOList.map((item) => {
      if (
        item.formResultVO.resultActualParamDetail &&
        item.formResultVO.resultActualParamDetail.inputParamType ==
          'GC_FP_FORMULA'
      ) {
        item.formResultVO.formula = [
          item.formResultVO.resultActualParamDetail.inputParamValue
        ]
        changeData2(item.formResultVO.resultActualParamDetail.inputParamValue)
      }
    })
  }
  if (val.formResultVOList.length) {
    val.formResultVOList.map((item) => {
      if (
        item.resultActualParamDetail &&
        item.resultActualParamDetail.inputParamType == 'GC_FP_FORMULA'
      ) {
        item.formula = [item.resultActualParamDetail.inputParamValue]
        changeData2(item.resultActualParamDetail.inputParamValue)
      }
    })
  }
  if (val.formulaResultVOList.length) {
    val.formulaResultVOList.map((item) => {
      changeData2(item)
    })
  }
  if (val.rangeResultVOList.length) {
    val.rangeResultVOList.map((item) => {
      item.paramDetails.map((item2) => {
        item.formula = []
        if (item2.inputParamType == 'GC_FP_FORMULA') {
          changeData2(item2.inputParamValue)
          item.formula.push(item2.inputParamValue)
          delete item2.inputParamValue
        }
      })
      if (item.rangeResultTypeValue == '公式') {
        if (item.leftFormulaResultVOList) {
          item.leftFormulaResultVOList.push(item.formulaResultVO)
        } else {
          item.leftFormulaResultVOList = [item.formulaResultVO]
        }
        item.leftFormulaResultVOList.map((item2) => {
          changeData2(item2)
        })
        delete item.formulaResultVO
      }
    })
  }
  if (val.selfDefiningFuncResultVOList.length) {
    val.selfDefiningFuncResultVOList.map((item) => {
      item.formula = []
      item.actualParamDetails.map((item2) => {
        if (item2.inputParamType == 'GC_FP_FORMULA') {
          changeData2(item2.inputParamValue)
          item.formula.push(item2.inputParamValue)
          delete item2.inputParamValue
        }
      })
    })
  }
}
</script>
