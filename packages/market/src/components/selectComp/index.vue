<template>
  <qy-dialog
    title="公司列表"
    :model-value="props.open"
    width="920px"
    draggable
    @confirm="saveGoods"
    @cancel="handleClosed"
  >
    <el-table
      :data="dataList"
      ref="tableRef"
      row-key="expressCode"
      border
      highlight-current-row
      @current-change="handleSelectionChange"
      
    >
      <el-table-column
        prop="expressCode"
        label="公司编码"
        align="center"
      >
      </el-table-column>
      <el-table-column
        prop="expressName"
        label="公司名称"
        align="center"
      ></el-table-column>
      <el-table-column
        prop="expressManager"
        label="负责人"
        align="center"
      ></el-table-column>
      <el-table-column
        prop="expressPhone"
        label="公司联系方式"
        align="center"
      />
    </el-table>
    <!-- <el-row justify="end" style="margin-top: 20px">
      <el-button type="primary" @click="saveGoods">确定</el-button></el-row
    > -->
  </qy-dialog>
</template>
<script setup>
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { regionData, CodeToText, TextToCode } from 'element-china-area-data'
import { AdminAPI } from '@api/index'
import qyDialog from '@qiyin/components/qyDialog'

import { ElMessage } from 'element-plus'
import { amountFormatRatio } from '@qiyin/utils'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  row: {
    type: Object,
    default: null
  },
  title: {
    type: String,
    default: '修改收货地址'
  },
  defaultFlag: {
    type: Boolean,
    default: true
  }
})
const emit = defineEmits(['close','save'])
const dataList = ref([])

const formRef = ref(null)
const handleClosed = () => {
  emit('close')
}
const selection = ref()
const handleSelectionChange = (val) => {
  selection.value = [val]
}
const init = async () => {
  const data = await AdminAPI.getExpressAllList()
  dataList.value = data.data
}

const saveGoods = async () => {
  emit('save', selection.value)
}
init()
</script>
<style scoped>
:deep(.el-input-number .el-input-number__decrease) {
  display: none;
}
</style>
