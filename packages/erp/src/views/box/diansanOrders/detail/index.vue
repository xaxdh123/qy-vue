<template>
  <div>
    <div v-if="!orderDetail">
      <el-skeleton animated :rows="16" />
    </div>
    <div v-else class="space-y-4">
      <div>
        <div class="orders-title">点三订单详情</div>
        <div class="">
          <order-form ref="orderFormRef" :data="orderDetail" />
        </div>
      </div>
      <div>
        <logItem :conditions="String(orderDetail.systemOrderId)"/>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx">
import logItem from '@/components/Log'
import orderForm from './form.vue'
import { OrderAPI } from '@api/index'
import { useRequest } from 'vue-request'
import { ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
const orderDetail = ref(null)
const orderFormRef = ref(null)
const route = useRoute()
const router = useRouter()
const { run, loading } = useRequest(route.query.systemOrderId?OrderAPI.getOrderDetails:OrderAPI.getDetailsByThirdNo)

async function init() {
  const { systemOrderId } = route.query
  const { systemOrderNo } = route.query
  
  if (!systemOrderId && !systemOrderNo) {
    router.push({ name: 'Order' })
    ElMessage.warning('未找到订单id')
    return
  }
  if(systemOrderId){
    const res = await run({ systemOrderId })
  orderDetail.value = res.data
  }
  if(systemOrderNo){
    const res = await run({ thirdOrderNo:systemOrderNo })
    orderDetail.value = res.data
  }
}

init()
</script>
<style lang="postcss">
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
    border-t-0 border-b-0 border-r-0
    text-2xl;
}
</style>
