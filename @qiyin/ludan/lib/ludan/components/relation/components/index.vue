<template>
  <div>
    <div class="flex items-center">
      <div class="ml-10 font-bold flex items-center">
        订单来源：
        <el-radio-group
          v-model="orderSourceType"
          :disabled="isDetail || isEdit"
        >
          <el-radio-button value="D3" size="small" v-if="!props.data"
            >D3</el-radio-button
          >
          <el-radio-button value="S3" size="small">S3</el-radio-button>
        </el-radio-group>
      </div>
    </div>
    <div v-if="initLoading">
      <el-skeleton animated :rows="16" />
    </div>
    <div v-else class="space-y-8">
      <Form
        ref="detailRef"
        :detail="detail"
        :orderSourceType="orderSourceType"
        :isDetail
        :isEdit
        :type="props.data"
      />
    </div>
  </div>
</template>

<script setup lang="jsx">


import Form from './form.vue'
import to from 'await-to-js'
import { RelationAPI } from '@api/index'
// import {  useReload } from  '@lib/hooks'



const orderSourceType = ref('D3')
const formRef = ref(null)
const detail = ref(null)
const detailRef = ref(null)
const initLoading = ref(false)
const list = ref([])
const route = useRoute()
const queryId = ref(1)
const submitLoading = ref(false)
const isEdit = ref(false)
const isDetail = ref(false)

const props = defineProps({
  data: {
    type: Object,
    default: null
  }
})

async function save() {
  let formData = await detailRef.value?.modelForm()
  submitLoading.value = true
  let [err, res] = await to(
    RelationAPI.addRelation({
      ...formData,
      operateAmount: +formData.operateAmount * 100,
      orderAmount: +formData.orderAmount * 100,
      orderSource: orderSourceType.value
    })
  )
  if (!err) {
  
    ElMessage.success('新增成功')
  }
  submitLoading.value = false
}
defineExpose({
  getData: async () => {
    let formData = await detailRef.value?.modelForm()
    return {
      ...formData,
      operateAmount: +formData.operateAmount * 100,
      orderAmount: +formData.orderAmount * 100,
      orderSource: orderSourceType.value
    }
  }
})
async function updateRelation(params) {
  let formData = await detailRef.value?.modelForm()
  submitLoading.value = true
  let [err, res] = await to(
    RelationAPI.updateRelation({
      ...formData,
      operateAmount: +formData.operateAmount * 100,
      orderAmount: +formData.orderAmount * 100,
      orderSource: orderSourceType.value,
      auditTime: new Date(formData.auditTime)
    })
  )
  if (!err) {
    ElMessage.success('更新成功')
  }
  submitLoading.value = false
}

async function getDetail(params) {
  let [err, res] = await to(RelationAPI.getRelationDetails(params))
  if (!err) {
    let data = res.data
    orderSourceType.value = res.data.orderSource
    detail.value = data
  }
}
watch(
  () => props.data,
  () => {
    if (props.data) {
      console.log('props.data', props.data)
      detail.value = props.data
      detail.value.originalOrderNo = props.data.systemOrderNoInfo
      detail.value.relatedFlowNo = props.data.flowProduceNo
      orderSourceType.value = 'S3'
      console.log(detailRef.value)
      nextTick(() => {
        detailRef.value?.getProductsFun(props.data.systemOrderNoInfo)
        detailRef.value?.createAfterSaleOrderCode()
      })
      console.log('detail.value', detail.value)
      // orderSourceType.value = props.data.orderSource
    }
  },
  { immediate: true }
)
</script>

<style lang="postcss" scoped>
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
          border-t-0 border-b-0 border-r-0
          text-2xl;
}
</style>
