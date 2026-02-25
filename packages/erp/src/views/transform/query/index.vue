<template>
  <div class="flex items-center">
    <div class="flex-1">
      <el-autocomplete
        v-model="orderOrigin"
        :fetch-suggestions="querySearch"
        clearable
        class="max-w-[120px]"
        placeholder="请输入订单号"
        size="small"
        @select="handleSelect"
        @keydown.enter="handleEnter"
      />
      <!-- <el-button
        type="primary"
        plain
        size="small"
        class="!px-2 ml-[2px]"
        @click="handleAddForm"
        >加货</el-button
      > -->
      <el-button
        type="danger"
        size="small"
        class="px-[2px] !ml-[2px]"
        @click="selectProduct"
        v-if="!order.includes('GC-FLOW-NEW')"
      >
        关联生产单
      </el-button>
    </div>
    <el-input
      size="small"
      class="mx-1 w-[110px]"
      placeholder="填写报价单,回车搜索"
      v-model="quoteOrderCode"
      @keydown.enter.prevent="huoquQuote"
    >
    </el-input>
  </div>
</template>

<script setup lang="jsx">
import { S3API, FlowAPI } from '@api/index'
import { ElMessage, ElScrollbar } from 'element-plus'
import to from 'await-to-js'
import { Right } from '@element-plus/icons-vue'
import { useRequest } from 'vue-request'
import { emitter } from '../mitt'
import ProdTable from '@/components/prodPreview'
import design from '../components/designMsg/index.vue'
import { useCreateInstance, useSyncQueryParams } from '@qiyin/hooks'
import Tables from './list/table.vue'
import qyDialog from '@qiyin/components/qyDialog'
import { reactive, ref, computed, watch, onMounted } from 'vue'
const createInstance = useCreateInstance()
const queryParams = reactive({
  orderOrigin: '',
  flowTbName: ''
})
useSyncQueryParams(queryParams)

const quoteOrderCode = ref('')
const box = ref(false)
const order = ref('GC-FLOW-NEW')
const searchList = ref([])
const props = defineProps({
  form: {
    type: Object,
    default: () => ({})
  }
})

const huoquQuote = () => {
  emitter.emit('huoquQuote', {
    quoteOrderCode: quoteOrderCode.value
  })
}
onMounted(() => {
  emitter.on('mark', (data) => {
    order.value = data
  })
  emitter.on('clearJQ', (data) => {
    quoteOrderCode.value = ''
  })
})
const orderOrigin = ref('')

const emit = defineEmits(['get-detail', 'get-repeatedFlowOrderNo'])

const { run, loading } = useRequest(S3API.getS3OrderList, {
  manual: true
})
function handleAddForm() {
  emitter.emit('addNewForm', {
    // 可以传递需要的参数
    formData: {},
    index: 0
  })
}
watch(
  () => orderOrigin.value,
  (newVal) => {
    emitter.emit('orderOriginChanged', !!newVal)
  }
)


const querySearch = (queryString, cb) => {
  searchList.value = []
  if (queryString) {
    run({ refOid: queryString, page: 1, pageSize: 20 })
      .then((res) => {
        const results = res.data.records.map((order) => ({
          label: order,
          value: order.refOid
        }))
        searchList.value = results
        cb(results)
      })
      .catch(() => cb([]))
  } else {
    cb([])
  }
}

function selectProduct() {
  const btnLoading = ref(false)
  const loadingHuoqu = ref(false)
  const select = ref({})
  const { destroy } = createInstance(
    <qyDialog
      width="94%"
      modelValue={true}
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      show-fullscreen={false}
      title="关联生产单"
      onCancel={() => destroy()}
      onConfirm={async () => {
        btnLoading.value = true
        await huoqu()
        destroy()
        btnLoading.value = false
      }}
    >
      <Tables
        onSelect={(no) => {
          select.value = no
        }}
      ></Tables>
    </qyDialog>
  )
  async function huoqu() {
    if (!select.value?.flowProduceNo) {
      return ElMessage.warning('选择大单')
    }
    emit('get-repeatedFlowOrderNo', select.value.flowProduceNo)
    if (order.value.includes('GC-FLOW-BCD')) {
      emitter.emit('BCDCover', {
        flowStoreName: select.value.flowStoreName,
        flowTbName: select.value.flowTbName,
      })
      return
    }
    loadingHuoqu.value = true
    const [err, res] = await to(
      FlowAPI.getDetailsByNo({ no: select.value.flowProduceNo })
    )
    loadingHuoqu.value = false
    const data = res.data
    const { destroy } = createInstance(
      <qyDialog
        title="使用历史信息"
        width="94vw"
        layout={false}
        onCancel={() => {
          destroy()
        }}
      >
        <div class={'h-[86vh]'}>
          {!box.value && (
            <div class={'flex  items-stretch'}>
              <div
                class={
                  ' hover:bg-blue-400 hover:text-white  w-[55px] self-auto text-blue-400 bg-blue-50 border border-solid  border-blue-400 cursor-pointer rounded flex items-center  justify-center'
                }
                onClick={() => {
                  orderCover('orderCover')
                  orderCover('flowProductRemark')
                  {
                    /* modelForm.flowProductRemark = data.flowProductRemark */
                  }
                }}
              >
                覆盖订单
                <ElIcon>
                  <Right />
                </ElIcon>
              </div>
              <div class="w-full ml-2 p-2  rounded-t-none bg-[#2289ff16] shadow rounded-lg">
                <div class={'text-lg font-bold text-center'}>订单信息</div>
                <ElDescriptions
                  direction="horizontal"
                  column={3}
                  size="small"
                  border
                  id="descriptionContainer"
                >
                  <ElDescriptionsItem label="收件人姓名">
                    <div class="break-all">{data.flowRecvName}</div>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="收件人电话">
                    <div class="break-all">{data.flowRecvPhone}</div>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="收货省市区">
                    <div class="break-all">{data.flowRecvAddress}</div>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="收货详细地址">
                    <div class="break-all">{data.flowRecvArea}</div>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="样品信息">
                    <div class="break-all">{data.flowSampleInfo}</div>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="快递信息">
                    <div class="break-all">{data.isPostage}</div>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="付款信息">
                    <div class="break-all">{data.payType}</div>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="货品备注">
                    <div class="break-all">{data.flowProductRemark}</div>
                  </ElDescriptionsItem>
                  <ElDescriptionsItem label="客户名">
                    <div class="break-all">{data.flowTbName}</div>
                  </ElDescriptionsItem>
                </ElDescriptions>
              </div>
            </div>
          )}

          {!box.value && (
            <div class={'flex mt-2 items-stretch'}>
              <div
                class={
                  ' hover:bg-blue-400 hover:text-white  w-[55px] self-auto  text-blue-400 bg-blue-50 border border-solid  border-blue-400 cursor-pointer rounded flex items-center  justify-center'
                }
                onClick={() => {
                  orderCover('designCover')
                }}
              >
                覆盖设计
                <ElIcon>
                  <Right />
                </ElIcon>
              </div>
              <div
                class=" ml-2  p-2 rounded-t-none bg-[#2289ff16] shadow rounded-lg "
                style="width :85%"
              >
                <div class={'text-lg font-bold text-center'}>设计信息</div>
                <ElScrollbar height={250}>
                  <design
                    produceFlowId={data.produceFlowId}
                    design={data.designList}
                    orderNo={data.systemOrderNoInfo}
                    isDetails
                    isCover
                    isDetail={true}
                  />
                </ElScrollbar>
              </div>
            </div>
          )}
          <div class={'flex mt-2 items-stretch'}>
            <div
              class={
                ' hover:bg-blue-400 hover:text-white  w-[55px] self-auto  text-blue-400 bg-blue-50 border border-solid  border-blue-400 cursor-pointer rounded flex items-center  justify-center'
              }
              onClick={() => {
                orderCover('designProdcut')
                orderCover('flowProductRemark')
                {
                  /* refresh.value = !refresh.value
                const detail = JSON.parse(data.product)
                modelForm.finishedProductCode = detail.prod_code
                modelForm.productCateCode = data.flowProductCate
                detailDeafult.value = detail

                productDetail.value = [detail[PARAMS_LABEL.MODEL]]
                quoteOrderCode.value = ''
                ElMessage.success('覆盖成功') */
                }
              }}
            >
              覆盖货品
              <ElIcon>
                <Right />
              </ElIcon>
            </div>
            <div class="ml-2  p-2 rounded-t-none bg-[#2289ff16] shadow rounded-lg flex-1 flex-row">
              <div class={'text-lg font-bold text-center '}>货品信息</div>
              <div class={'overflow-x-scroll flex-1'}>
                <ProdTable
                  class="mb-2 "
                  name={data.flowProductName}
                  flowProductRemark={data.flowProductRemark}
                  treeProd={[JSON.parse(data.product)]}
                />
              </div>
            </div>
          </div>
        </div>
      </qyDialog>
    )
    function orderCover(tag) {
      if (tag === 'flowProductRemark') {
        if (data.flowProductRemark) {
          emitter.emit('flowProductRemark', {
            flowProductRemark: data.flowProductRemark
          })
        }
        return
      }
      if (tag === 'designProdcut') {
        emitter.emit(tag, { data, select: select.value })
      } else {
        emitter.emit(tag, data)
      }
      ElMessage.success('覆盖成功')
    }
  }
}

const handleSelect = (item) => {
  orderOrigin.value = item.value
  if (queryParams.flowTbName) {
    emit('get-detail', {
      ...item.label,
      openBuyerNick: queryParams.flowTbName
    })
  } else {
    emit('get-detail', item.label)
  }
}
function handleEnter() {
  if (searchList.value.length) {
    if (queryParams.flowTbName) {
      emit('get-detail', {
        ...searchList.value[0].label,
        openBuyerNick: queryParams.flowTbName
      })
    } else {
      emit('get-detail', searchList.value[0].label)
    }
  }
}

async function init() {
  //  url 是否 有客户名称
  if (queryParams.flowTbName) {
    const [err, res] = await to(
      S3API.getS3OrderList({
        page: 1,
        pageSize: 1,
        openBuyerNick: queryParams.flowTbName
      })
    )
    if (!err) {
      if (res?.data?.records[0]) {
        orderOrigin.value = res?.data?.records[0]?.refOid
        if (!orderOrigin.value) return
        querySearch(orderOrigin.value, (results) => {
          if (results.length) {
            emit('get-detail', {
              ...results[0].label,
              openBuyerNick: queryParams.flowTbName
            })
          }
        })
      } else {
        emit('get-detail', { openBuyerNick: queryParams.flowTbName })
      }
    }
    //  替换下名字
  }
  //  url 是否 有订单号
  if (queryParams.orderOrigin) {
    orderOrigin.value = queryParams.orderOrigin
    if (!orderOrigin.value) return
    querySearch(orderOrigin.value, (results) => {
      if (results.length) {
        if (queryParams.flowTbName) {
          emit('get-detail', {
            ...results[0].label,
            openBuyerNick: queryParams.flowTbName
          })
        } else {
          emit('get-detail', results[0].label)
        }
      }
    })
  }
}
init()
</script>
