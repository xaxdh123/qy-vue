<template>
  <el-dialog
    v-model="props.MaterialModelFlag"
    :title="title"
    @closed="close"
    draggable
    width="80%"
    @opened="open"
    top="10%"
    z-index="2000"
  >
    <el-table :data="tableData" style="width: 100%" border v-loading="loading">
      <el-table-column prop="modelKeyValue" label="模型类型" />

      <el-table-column
        prop="resultActualParamDetail.inputParamName"
        label="入参项"
      />
      <el-table-column
        prop="resultActualParamDetail.resultValue"
        label="入参值"
      />
      <el-table-column prop="formResultVO.formName" label="选中表单"
        ><template #default="{ row }"
          ><el-tag @click="openForm(row)">{{
            row.formResultVO.formName
          }}</el-tag></template
        ></el-table-column
      >
    </el-table>
    <AForm
      v-if="AformFlag"
      :AformFlag="AformFlag"
      :row="detail"
      @close="AformFlag = false"
    ></AForm>
  </el-dialog>
</template>
<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import AForm from './AForm.vue'
import QuoteAPI from '@/api/__generated__/Quote'
const props = defineProps({
  MaterialModelFlag: {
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
const emit = defineEmits()
const AformFlag = ref(false)
const detail = ref()
const title = ref('')
const loading = ref(true)
const close = () => {
  emit('closeMaterialModel')
}
const open = async () => {
  const body = {
    quoteKey: props.row.quoteKey,

    itemCode: props.row.itemCode
  }
  const res = await QuoteAPI.getRedisQuoteDetails(body)
  tableData.value[0] = res.data
  loading.value = false
  title.value = '计算模型-' + res.data.formModelName
}
const openForm = (val) => {
  val.formResultVO.quoteKey = props.row.quoteKey
  val.formResultVO.itemCode = [...props.row.itemCode, val.formResultVO.formCode]
  detail.value = val.formResultVO

  AformFlag.value = true
}
</script>
