<template>
  <div>
    <div class="flex items-center">
      <h3 class="text-3xl font-bold">{{ title }}</h3>
      <!-- <div class="ml-10 font-bold">
        订单来源：
        <el-radio-group
          v-model="orderSourceType"
          :disabled="isDetail || isEdit"

        >
          <el-radio-button value="D3" size="large" v-if="!props.data">D3</el-radio-button>
          <el-radio-button value="S3" size="large">S3</el-radio-button>
        </el-radio-group>
      </div> -->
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
import { timeFormat, YYYYMMDD, amountFormatter } from '@qiyin/utils'
import afterSubmit from '@/hooks/afterSubmit'
import Form from './form.vue'
import to from 'await-to-js'
import { RelationAPI } from '@api/index'
import { useCol, usePageTitle, useReload } from '@qiyin/hooks'
import { useBottomBar } from '@/hooks'
import { orderSource } from '../jsonConfig'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const useSubmit = afterSubmit()
const orderSourceType = ref('S3')
const formRef = ref(null)
const detail = ref(null)
const detailRef = ref(null)
const initLoading = ref(false)
const list = ref([])
const route = useRoute()
const queryId = ref(+route.query.id)
const submitLoading = ref(false)
const isEdit = computed(() => route.name === 'RelationEdit')
const isDetail = computed(() => route.name === 'RelationDetail')
const title = usePageTitle({
  RelationEdit: '关联订单编辑',
  RelationDetail: '关联订单详情',
  RelationAppend: '新建关联订单'
})
const props = defineProps({
  data: {
    type: Object,
    default: null
  }
})
if (!isDetail.value) {
  useBottomBar((h) => {
    return (
      <div>
        <ElButton
          loading={submitLoading.value}
          type="primary"
          onClick={submitFun}
        >
          提交
        </ElButton>
        <ElButton
          loading={submitLoading.value}
          type="primary"
          onClick={submitFun}
        >
          选择生产单
        </ElButton>
      </div>
      
    )
  })
}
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
    useSubmit({ to: 'RelationList' })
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
      id: route.query.id,
      operateAmount: +formData.operateAmount * 100,
      orderAmount: +formData.orderAmount * 100,
      orderSource: orderSourceType.value,
      auditTime: new Date(formData.auditTime)
    })
  )
  if (!err) {
    ElMessage.success('更新成功')
    router.push({
      name: 'RelationList'
    })
  }
  submitLoading.value = false
}
async function init(params) {
  initLoading.value = true

  if (route.query.id) {
    await getDetail({
      id: route.query.id
    })
  }

  initLoading.value = false
}
async function submitFun() {
  if (+queryId.value) {
    await updateRelation()
  } else {
    await save()
  }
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
      detail.value.originalOrderNo=props.data.systemOrderNoInfo
      detail.value.relatedFlowNo=props.data.flowProduceNo
      orderSourceType.value = 'S3'
      console.log(detailRef.value)
      nextTick(()=>{
        detailRef.value.getProductsFun(props.data.systemOrderNoInfo)
        detailRef.value.createAfterSaleOrderCode()
      })
      console.log('detail.value', detail.value)
      // orderSourceType.value = props.data.orderSource
    }
  },
  { immediate: true }
)
useReload('id', init)
init()
</script>

<style lang="postcss" scoped>
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
          border-t-0 border-b-0 border-r-0
          text-2xl;
}
</style>
