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
import { OrderAPI } from '@api/index'
import { ElMessage } from 'element-plus'
import to from 'await-to-js'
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
const orderDetail = ref(null)

const emit = defineEmits(['get-detail', 'clearFrom'])

const { run, loading } = useRequest(OrderAPI.getDetailsByNo)

const querySearch = (queryString, cb) => {
  const results = queryString
    ? orders.value.filter(createFilter(queryString))
    : orders.value
  cb(results)
}

const createFilter = (queryString) => {
  return (order) => {
    return order.value.indexOf(queryString) === 0
  }
}

onActivated(() => {
  if (props.form && !props.form?.order?.systemOrderNoInfo) {
    orderOrigin.value = ''
    emit('get-detail', null)
  }
})
const handleSelect = (item) => {
  orderOrigin.value = item.value
  getOrderDetail()
}

async function getOrders() {
  const res = await OrderAPI.getBoxOrderIds()
  orders.value = res.data.map((order) => ({
    label: order,
    value: order
  }))
}
async function getOrderDetail() {
  if (!orderOrigin.value) return ElMessage.error('请先输入订单号')
  const res = await run({ thirdOrderNo: orderOrigin.value })
  orderDetail.value = res.data
  emit('get-detail', res.data)
}

getOrders()
</script>
