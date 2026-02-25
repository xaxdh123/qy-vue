<template>
  <div class="ml-4 mr-4">
    <h2 class="text-3xl">售后详情</h2>
    <div v-if="queryId && !detail">
      <el-skeleton animated :rows="16" />
    </div>
    <div v-if="queryId && detail || !queryId">
        <Form :detail="detail" />
    </div>
  </div>
</template>

<script setup lang="jsx" name="dsOrdersAfterSalesDetail">
import to from 'await-to-js'
import { S3API } from '@api/index'
import { useRoute, useRouter } from 'vue-router'
import Form from './form.vue'
const route = useRoute()
const detail = ref(null)
const queryId = ref(route.query.id)
onMounted(() => {
  if (route.query.id) {
    getDetail({
      id: route.query.id
    })
  }
})
async function getDetail(params) {
  console.log(params)
  let [err, res] = await to(S3API.getS3RefundDetails(params))
  if (!err) {
    detail.value = res.data
    console.log('详情: ', res.data)
  }
}
</script>

<style lang="postcss" scoped>
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
          border-t-0 border-b-0 border-r-0
          text-2xl;
}
</style>
