<template>
  <qy-dialog
    :model-value="props.open"
    width="600"
    title="新增材质"
    destroy-on-close
    draggable
    @confirm="confirmHandle"
    @opened="openHandle"
    @cancel="emit('close')"
  >
    <el-form label-width="140px" v-bind="getFormProps()">
      <form-item prop="matchProductSkuName" />
      <form-item prop="matchProductSkuCode" />
      <el-form-item prop="matchDiansanSkuName" label="点三数据匹配字段名">
        <el-autocomplete
          v-model="modelForm.matchDiansanSkuName"
          :fetch-suggestions="querySearch"
          clearable
          class="w-1/2"
          placeholder="请输入店铺名"
          @select="handleSelect"
        />
      </el-form-item>
    </el-form>
  </qy-dialog>
</template>

<script setup lang="jsx">
import to from 'await-to-js'
import Spreadsheet from 'x-data-spreadsheet'
import { ElMessage } from 'element-plus'
import { ErpAfterSalesStatisticsAPI } from '@api/index'
import { ref, computed, onMounted } from 'vue'
import { useFormItem } from '@qiyin/hooks'
const emit = defineEmits(['update'])
const props = defineProps(['open', 'matchCaches'])
console.log(props.matchCaches)
const { formItems, modelForm, getFormProps, formItem, reset } = useFormItem([
  {
    label: 'SKU名称',
    type: 'string',
    key: 'matchProductSkuName'
  },
  {
    label: 'SKU编码',
    type: 'string',
    key: 'matchProductSkuCode'
  }
])
function confirmHandle() {
    console.log('modelForm', modelForm)
    emit('update', modelForm)
}
function openHandle() {
    reset()
    modelForm.matchDiansanSkuName = ''
}
const searchArr = computed(() => {
    return props.matchCaches.map(item => {
        item.value = item.specName
        return item
    })
})
const querySearch = (queryString, cb) => {
  const results = queryString
    ? searchArr.value.filter(createFilter(queryString))
    : searchArr.value
  cb(results)
}
const handleSelect = (item) => {
  modelForm.matchDiansanSkuName = item.value
}
const createFilter = (queryString) => {
  return (order) => {
    return order.value.indexOf(queryString) === 0
  }
}
</script>
