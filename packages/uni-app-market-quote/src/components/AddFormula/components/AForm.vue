<template>
  <el-dialog
    v-model="props.AformFlag"
    :title="'表单入参-' + row.formName"
    @close="close"
    @open="open"
    width="80%"
    draggable
    :append-to-body="true"
    top="10%"
  >
    <el-table :data="tableData" style="width: 100%" :border="true">
      <el-table-column prop="formResultTypeValue" label="表单类型" />
      <el-table-column prop="formResultChooseSection" label="选中区间" />
      <el-table-column
        prop="resultActualParamDetail.actualName"
        label="入参项"
      />
      <el-table-column
        prop="resultActualParamDetail.actualValue"
        label="入参值"
      />
      <el-table-column label="选中行" width="400">
        <template #default="{ row }">
          <el-tag
            v-for="item in row.formResultChooseItemAttrList"
            :key="item.basicAttrCode"
            >{{ item.basicAttrName + '：' + item.basicAttrValue }}</el-tag
          >
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>
<script setup>
import { ref, defineProps, defineEmits, onMounted } from 'vue'
const props = defineProps({
  AformFlag: {
    type: Boolean,
    default: false
  },
  row: {
    type: Object,
    default: {}
  }
})
const tableData = ref([])
const open = () => {
  tableData.value[0] = props.row
}
const emit = defineEmits()
const close = () => {
  emit('close')
}
</script>
<style scoped>
.el-tag {
  margin-right: 5px;
}
</style>
