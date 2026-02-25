<template>
  <div>
    <el-table
      ref="tableRef"
      v-loading="loading"
      row-key="flowProduceNo"
      class="[&_.el-table\_\_expanded-cell]:bg-gray-100"
      :data="orders"
      highlight-current-row
      
      height="100%"
      border
      @row-click="handleSelectionChange"
    >
      <cols />
    </el-table>
    <div>
      <Pagination
        v-show="total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="total"
        @pagination="handleQuery"
      />
    </div>
    <div class="mt-8 flex justify-end">
      <el-button @click="emit('cancel')">取消</el-button>
      <el-button @click="confirm" type="primary" :disabled="!selection"
        >提交</el-button
      >
    </div>
  </div>
</template>
<script setup lang="tsx">
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'
import { ElMessage, ElTable } from 'element-plus'
import { OutgoAPI } from '@api/index'
import { useRequest } from 'vue-request'
import { ref, reactive, getCurrentInstance, computed } from 'vue'
import { amountFormatter } from '@qiyin/utils'

const emit = defineEmits(['confirm', 'cancel'])

const orders = ref([])
const appendOutgoMerchantDialog = ref(false)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const { wrapper, vCompute } = useHeight()
const { run, loading, error } = useRequest(OutgoAPI.getOutgoIncomplete)
const total = ref(0)
const selection = ref(null)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: ''
})

const { cols } = useCol(
  [
    {
      label: '外发单号',
      prop: 'outgoOrderNo'
    },
    {
      label: '外发工厂',
      prop: 'outgoMerchantName'
    },
    {
      label: '跟单人',
      prop: 'outgoFollowUserName'
    },
    {
      label: '完成数量',
      prop: 'outgoTargetCount'
    },
    {
      label: '预估费用',
      prop: 'outgoEstimateAmount',
      formatter(r, c, v) {
        return amountFormatter(v / 100)
      }
    },
    {
      label: '备注',
      prop: 'outgoRecordRemark'
    }
  ],
  {
    showOverflowTooltip: true
  }
)

async function confirm() {
  emit('confirm', selection.value)
}

async function handleQuery(pagination?) {
  loading.value = true
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm
  }
  const res = await run(body)
  if (error.value) return (loading.value = false)
  if (res?.data) {
    orders.value = res.data.records
    total.value = res.data.total
  }
  loading.value = false
}

function handleSelectionChange(val) {
  selection.value = val
}

handleQuery()
</script>
