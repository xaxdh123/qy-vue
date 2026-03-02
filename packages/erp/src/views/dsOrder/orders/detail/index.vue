<template>
  <div>
    <h2 class="text-3xl">
      {{ title }}
    </h2>
    <div v-if="!orderDetail">
      <el-skeleton animated :rows="16" />
    </div>
    <div v-else class="space-y-8">
      <div>
        <div class="orders-title">订单信息</div>
        <div>
          <order-form ref="orderFormRef" :data="orderDetail" />
        </div>
      </div>
      <div>
        <widget
          ref="productRef"
          :snap="productSnap"
          :data="orderDetail"
          :name="name"
        />
      </div>
      <div>
        <div class="flex items-end mb-6">
          <div class="orders-title">设计信息</div>
        </div>
        <design
          :produce-flow-id="orderDetail.produceFlowId"
          :design="orderDetail.designList"
          :orderNo="orderDetail.systemOrderNoInfo"
          :key="loadingKey"
          isEdit
          :isDetail="isDetail"
          @update-data="
            () => {
              init()
            }
          "
        />
      </div>
      <div>
        <comment :comments="orderDetail.comments" />
      </div>
      <div>
        <logItem v-if="isDetail" :flowRecords="orderDetail.flowRecords" />
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx" name="BoxOrderEdit">
import widget from './widget'
import orderForm from './form'
// import design from './design'
import design from '@/components/designMsg/index.vue'
import comment from './comment'
import logItem from './logItem.vue'
import { FlowAPI } from '@/api/system'
import { useRequest } from 'vue-request'
import { usePageTitle, useReload, useRefresh } from '@qiyin/hooks'
import { ElButton, ElMessage } from 'element-plus'
import { useBottomBar } from '@/hooks'
import { afterSubmit } from '@/hooks'
import { pick } from 'lodash-es'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import pako from 'pako'
import to from 'await-to-js'
const orderDetail = ref(null)
const orderFormRef = ref(null)
const productRef = ref(null)
const { run, loading } = useRequest(FlowAPI.getProduceDetails)

const useSubmit = afterSubmit()
const refresh = useRefresh()
const loadingKey = ref(false)
const updateLoading = ref(false)

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.PRODUCE_ORDER_EDIT)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.PRODUCE_ORDER_DETAIL
)

provide('pageState', {
  isEdit,
  isDetail
})

const title = usePageTitle({
  [ROUTE_NAME_ENUM.PRODUCE_ORDER_DETAIL]: '生产大单详情',
  [ROUTE_NAME_ENUM.PRODUCE_ORDER_EDIT]: '编辑生产大单'
})

useBottomBar(
  () => {
    return !isDetail.value ? (
      <div>
        <ElButton
          type="primary"
          loading={updateLoading.value}
          onClick={() => handleUpdate()}
        >
          确认编辑
        </ElButton>
      </div>
    ) : null
  },
  { id: 'BoxOrderEdit' }
)

const productSnap = computed(() => {
  if (!orderDetail.value) return
  try {
    return Array.isArray(JSON.parse(orderDetail.value.product))
      ? JSON.parse(orderDetail.value.product)[0]
      : JSON.parse(orderDetail.value.product)
  } catch (err) {
    return ''
  }
})

const name = ref('')

async function handleUpdate() {
  const valid = await orderFormRef.value.valid()
  if (!valid) return
  updateLoading.value = true
  let updateOrderRecord = []
  const getForm = orderFormRef.value.getForm()
  const getLabel = orderFormRef.value.getLabel()
  delete getForm['createTime']
  for (const key in getForm) {
    if (getForm[key] !== orderDetail.value[key]) {
      updateOrderRecord.push([
        key,
        {
          name: getLabel.find((val) => val.key === key).label,
          oldValue: orderDetail.value[key],
          newValue: getForm[key]
        }
      ])
    }
  }
  // productRef.value.updateProductRecord()
  updateOrderRecord = Object.fromEntries(updateOrderRecord)
  const [err, res] = await to(
    FlowAPI.updateProduceFlow({
      ...pick(orderDetail.value, [
        'createTime',
        'produceFlowId',
        'flowProduceNo',
        'updateVersion',
        'produceFlowId',
        'flowCreateUser',
        'flowTypesettingInfo',
        'orderDesignedTime',
        'systemOrderId'
      ]),
      ...orderFormRef.value.getForm(),
      product: JSON.stringify(productRef.value.getProduct()),
      // 更新数据
      updateOrderRecord: {
        ...updateOrderRecord
      },
      updateProductRecord: {
        ...Object.fromEntries(productRef.value.updateProductRecord())
      }
    })
  )
  if (!err) {
    ElMessage.success('更新生产单成功')
    useSubmit({ to: 'Orders' })
  }
  updateLoading.value = false
}

function base64ToUint8Array(base64String) {
  let padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  let base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/')

  let rawData = window.atob(base64)
  let outputArray = new Uint8Array(rawData.length)

  for (var i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

async function init() {
  loadingKey.value = true
  const { produceFlowId } = route.query
  if (!produceFlowId) {
    router.push({ name: 'Orders' })
    ElMessage.warning('未找到订单id')
    return
  }
  const res = await run(produceFlowId)

  let base = base64ToUint8Array(res.data)
  const output = pako.inflate(base, { to: 'string' })
  let data = JSON.parse(output)
  console.log(data)

  name.value = data.flowProductName
  orderDetail.value = data
  loadingKey.value = false
}

useReload('produceFlowId', () => {
  refresh()
  // 防止多次请求
  // init()
})

init()
</script>
<style lang="postcss">
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
    border-t-0 border-b-0 border-r-0
    text-2xl;
}
</style>
