<template>
  <div class="register">
    <el-image style="position: absolute; z-index: 20" src="/image/login.svg" />
    <el-button
      :loading="loading"
      size="large"
      type="warning"
      style="margin-top: 30%; width: 30%; position: absolute; z-index: 30"
      @click="goLogin"
    >
      <span v-if="!loading">返回登录页</span>
      <span v-else>登 录 中...</span>
    </el-button>
  </div>
</template>

<script setup>
import useUserStore from '@/store/modules/user'
import { getSystem } from '@qiyin/utils'

const userStore = useUserStore()
const router = useRouter()
const loading = ref(false)

const getURLParameters = (url) =>
  (url.match(/([^?=&]+)(=([^&]*))/g) || []).reduce(
    (a, v) => (
      (a[v.slice(0, v.indexOf('='))] = v.slice(v.indexOf('=') + 1)), a
    ),
    {}
  )

const parameters = getURLParameters(location.href)
if (parameters.code) {
  loading.value = true
  userStore
    .loginWx(parameters.code)
    .then(() => {
      let final_url
      if (parameters.type === 'arrange') {
        parameters['normalArrangeNo'] = parameters.id
        final_url = `${getSystem('production')}production/${parameters.id ? 'arrangeOrderDetail' : 'arrangeOrderList'}`
      } else if (parameters.type === 'task') {
        parameters['order'] = parameters.id
        final_url = `${getSystem('production')}task/${parameters.id ? 'taskOrderDetail' : 'taskOrderList'}`
      } else if (parameters.type === 'flow') {
        parameters['flowProduceNo'] = parameters.id
        final_url = `${getSystem('production')}order/${parameters.id ? 'orderDetail' : 'orderList'}`
      } else if (parameters.type === 'produce') {
        parameters['produceFlowId'] = parameters.id
        final_url = `${getSystem('erp')}box/${parameters.id ? 'orderDetail' : 'orders'}`
      } else if (parameters.type === 'diansan') {
        parameters['systemOrderId'] = parameters.id
        final_url = `${getSystem('erp')}box/${parameters.id ? 'dSDetail' : 'order'}`
      } else if (parameters.type === 'purchase') {
        parameters['producePurchaseNo'] = parameters.id
        final_url = `${getSystem('production')}purchase/${parameters.id ? 'purchaseOrderDetail' : 'purchaseOrderList'}`
      } else if (parameters.type === 'editAddr') {
        parameters['flowProduceNo'] = parameters.id
        final_url = `${getSystem('production')}order/orderAddress`
      } else {
        if (parameters.redirect) {
          location.assign(decodeURIComponent(parameters.redirect))
        } else {
          router.push({ path: '/index' })
        }
        return
      }
      Object.keys(parameters)
        .filter((x) => parameters[x])
        .forEach((x) => {
          const start = final_url.indexOf('?') === -1 ? '?' : '&'
          final_url += `${start}${x}=${parameters[x]}`
        })
      console.log(parameters, final_url)
      location.assign(final_url)
    })
    .catch(() => {
      loading.value = false
    })
}

function goLogin() {
  router.push({ path: '/login' })
}
</script>

<style lang="scss" scoped>
.register {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;

  background-color: #7589ce;
  background-size: cover;
}
</style>
