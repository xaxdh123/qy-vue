<template>
  <div>
    <div class="flex justify-center items-center">
      <div class="w-full font-bold text-2xl my-2">录入订单信息</div>
      <el-autocomplete
        v-model="orderOrigin"
        :fetch-suggestions="querySearch"
        clearable
        class="w-1/2 mx-2"
        placeholder="请输入订单号"
        @select="handleSelect"
      />
      <el-button class="w-20" :loading="loading" @click="getOrderDetail">
        确定
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { S3API } from '@api/index'
import { ElMessage } from 'element-plus'
import { useRequest } from 'vue-request'
import { onActivated } from 'vue'

const props = defineProps({
  form: {
    type: Object,
    default: () => ({})
  }
})

const orderOrigin = ref('')
const orders = ref([])

const emit = defineEmits(['get-detail', 'clearFrom'])

const { run, loading } = useRequest(S3API.getS3OrderList, {
  manual: true
})
const querySearch = (queryString, cb) => {
  const results = queryString
    ? orders.value.filter(createFilter(queryString))
    : orders.value
  cb(results)
}

const createFilter = (queryString) => {
  const key = queryString?.trim() ?? ''
  return (order) => order.value.startsWith(key)
}

onActivated(() => {
  if (props.form && !props.form?.order?.systemOrderNoInfo) {
    orderOrigin.value = ''
    emit('get-detail', null)
  }
})
const handleSelect = (item) => {
  orderOrigin.value = item.value
  emit('clearFrom')
  getOrderDetail()
}

const fetchOrders = (refOid, pageSize) => {
  return run({ refOid, page: 1, pageSize })
}

async function getOrders() {
  const res = await fetchOrders('', 200)
  orders.value = res?.data?.records?.map((order) => ({
    label: order.refOid,
    value: order.refOid
  }))
}
async function getOrderDetail() {
  const refOid = orderOrigin.value?.trim()
  if (!refOid) return ElMessage.error('请先输入订单号')
  const res = await fetchOrders(refOid, 1)
  const detail = res.data.records?.[0] ?? null
  emit('get-detail', detail)
}

getOrders()
</script>
