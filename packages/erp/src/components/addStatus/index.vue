<template>
  <qy-dialog
    title="状态集"
    :model-value="props.open"
    width="920px"
    draggable
    @confirm="saveGoods"
    @cancel="handleClosed"
  >
    <qy-table
      :data="dataList"
      ref="tableRef"
      row-key="idConfig"
      border
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column prop="idConfig" label="编号" align="center">
      </el-table-column>
      <el-table-column prop="globalKey" label="key值" align="center">
      </el-table-column>
      <el-table-column
        prop="globalValue"
        label="名称"
        align="center"
      ></el-table-column>
    </qy-table>
    <!-- <el-row justify="end" style="margin-top: 20px">
      <el-button type="primary" @click="saveGoods">确定</el-button></el-row
    > -->
  </qy-dialog>
</template>
<script setup>
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { regionData, CodeToText, TextToCode } from 'element-china-area-data'
import qyDialog from '@qiyin/components/qyDialog'
import { GlobalAPI, DianSanAPI } from '@api/index'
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
const emit = defineEmits(['close', 'save'])
const dataList = ref([])
const tableRef = ref(null)
const formRef = ref(null)
const handleClosed = () => {
  emit('close')
}
const selection = ref()
const handleSelectionChange = (val) => {
  selection.value = val
}
const init = async () => {
  const res = await GlobalAPI.getConfig({ num: 24 })
  dataList.value = res.data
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
.selected-attrs {
  display: flex;
  height: 24px;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 10px;
  }
}
</style>
