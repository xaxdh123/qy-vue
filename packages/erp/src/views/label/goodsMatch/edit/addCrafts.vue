<template>
  <qy-dialog
    :model-value="props.open"
    width="600"
    title="工艺列表"
    destroy-on-close
    draggable
    @confirm="confirmHandle"
    @opened="openHandle"
    @cancel="emit('close')"
  >
    <el-form label-width="140px" v-bind="getFormProps()">
      <formItem prop="matchProductCraftName" />
      <formItem prop="matchProductCraftCode" />
      <formItem prop="productCraftAttrCode" />
      <formItem prop="productCraftAttrValueCode" />
      <el-form-item prop="matchDiansanCraftName" label="点三数据匹配字段名">
        <el-autocomplete
          v-model="modelForm.matchDiansanCraftName"
          :fetch-suggestions="querySearch"
          clearable
          class="w-1/2"
          @select="handleSelect"
        />
      </el-form-item>
      <formItem prop="matchExtraAttrType" />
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
const props = defineProps(['open', 'craftRes'])
console.log(props.matchCaches)
const { formItems, modelForm, getFormProps, formItem, reset } = useFormItem([
  {
    label: '工艺名称',
    type: 'string',
    key: 'matchProductCraftName'
  },
  {
    label: '工艺编码',
    type: 'string',
    key: 'matchProductCraftCode'
  },
  {
    label: '属性',
    type: 'string',
    key: 'productCraftAttrCode'
  },
  {
    label: '编码',
    type: 'string',
    key: 'productCraftAttrValueCode'
  },
  {
    label: '属性类型',
    key: 'matchExtraAttrType',

    type: 'select',
    options: [
      {
        label: '无属性',
        value: 0
      },
      {
        label: '1个数字属性',
        value: 1
      }
    ]
  }
])
function confirmHandle() {
  console.log('modelForm', modelForm)
  emit('update', modelForm)
}
function openHandle() {
  reset()
  modelForm.matchDiansanCraftName = ''
}
const searchArr = computed(() => {
  return props.craftRes.map((item) => {
    item.value = item.craftName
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
  modelForm.matchDiansanCraftName = item.value
}
const createFilter = (queryString) => {
  return (order) => {
    return order.value.indexOf(queryString) === 0
  }
}
</script>
