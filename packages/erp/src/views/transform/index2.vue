<template>
  <div class="mx-auto relative bg-gray-100 max-w-[640px] h-full">
    <query
      @get-detail="handleGetDetail"
      @get-repeatedFlowOrderNo="getRepeatedFlowOrderNo"
      :form="form"
      class=" z-[666] p-1 bg-white"
    />
    <div class="px-1">
      <createOrder
        ref="createRef"
        :order-detail="form.orderDetail"
        :form="form"
        :getData="data"
        class="mb-1"
      />
      <createProductInfo
        ref="createPro"
        :key="key"
        :order-detail="form.orderDetail"
        :form="form"
      />
      <append
        ref="createAppend"
        :order-detail="form.orderDetail"
        :form="form"
        :key="key"
      />
    </div>

    <OrderConfirmDialog
      v-if="showDialog"
      :open="true"
      :order="orderData"
      :form="formData"
      :forms="productList"
      :large-num="largeNum"
      :create-pro="createPro"
      @cancel="closeDialog"
      @confirm="handleConfirm"
      @update:forms="updateForms"
      :design="remarkData"
      :image="remarkImg"
      :designList="designList"
      :orderDetail="createDetail"
      :repeatedFlowOrderNo="repeatedFlowOrderNo"
    />

    <div class="bg-white sticky bottom-0 z-[555]">
      <div
        class="bottons-container bg-white w-full h-[40px] flex items-center justify-between"
      >
        <div class="ml-4">
          <el-button @click="addInvoice" plain type="primary" class="mr-4"
            >开票</el-button
          >
        </div>
        <div>
          <el-button @click="saveLocalData(1)">保存</el-button>

          <el-button
            @click="showLocalData(1)"
            :type="props.hasData ? 'primary' : ''"
            plain
            >回显</el-button
          >

          <el-button @click="submitHandle" type="primary" class="mr-4"
            >提交</el-button
          >
        </div>
      </div>
    </div>
    <Relation
      v-if="!!showRelationCode"
      :open="!!showRelationCode"
      :code="showRelationCode"
      type="PY"
      @submit="close"
      @close="close"
    />
    <Invoice
      :orderNo="orderNo"
      :open="showInvoice"
      @confirm="cancelInvoice"
      @cancel="cancelInvoice"
    />
  </div>
</template>

<script setup name="Transform" lang="jsx">
import localForage from 'localforage'
import Invoice from './components/invoice'
import Relation from '@/components/relation/index.vue'
import { S3API, FlowAPI } from '@api/index'
import { useRequest } from 'vue-request'
import query from './query'
// import qyDialog from '@lib/ludan/components/qyDialog'
// import Login from '../components/login/login.vue'
import OrderConfirmDialog from './orderConfirmation/index.vue'
import { dayjs, ElMessage, ElButton, ElMessageBox } from 'element-plus'
import createOrder from './createOrder'
import createProductInfo from './createProductInfo'
import append from './append'
import { useCreateInstance, useKey } from '@qiyin/hooks'
import { emitter } from './mitt'
import { editPay as editPayNew } from './editAmount.jsx'
import { amountFormatter } from '@qiyin/utils'
import QWebChannel from '@/utils/qwebchannel'
import {
  nextTick,
  ref,
  defineExpose,
  watch,
  defineProps,
  defineEmits
} from 'vue'
import { cloneDeep } from 'lodash-es'
import Cookies from 'js-cookie'
import { useRoute } from 'vue-router'
import to from 'await-to-js'

const emit = defineEmits(['close'])
const hasToken = ref(false)
const route = useRoute()
const props = defineProps({
  hasData: {
    type: Boolean,
    default: false
  }
})
watch(
  () => Cookies.get('Admin-Token'),
  (token) => {
    hasToken.value = !!token
  },
  { immediate: true }
)

const showRelationCode = ref('')
const showDialog = ref(false)
const orderData = ref(null)
const formData = ref(null)
const repeatedFlowOrderNo = ref('')
const productList = ref([])
const createDetail = ref({})
const designList = ref([]) // createAppend.designList()
const isQt = ref(false)

const form = reactive({
  order: {
    systemOrderNoInfo: ''
  }
})
const createInstance = useCreateInstance()
const showInvoice = ref(false)
const orderNo = ref('')
const createRef = ref(null)
const createPro = ref(null)
const createAppend = ref(null)
const submitLoading = ref(false)
const largeNum = ref(false)
const backArrary = ref([])
const data = ref()

const remarkData = ref()
const remarkImg = ref()

const [key, updateKey] = useKey()

const isActive = ref(false)

emitter.on('select-product', ({ widgets, widgetForms }) => {
  if (widgets[0].model.productCateCode !== 'PC-LH') return
  largeNum.value = false
  const order = createRef.value.formRef()?.modelForm()

  if (
    dayjs()
      .add(order._generateCompleteTime, 'day')
      .startOf('day')
      .toDate()
      .getTime() ===
    dayjs(order.orderPlanCompleteTime).startOf('day').toDate().getTime()
  ) {
    let day = 0
    const maxNum = +widgetForms.productRealNum

    if (10 <= maxNum && maxNum < 1000) day = 5
    else if (1000 <= maxNum && maxNum < 3000) day = 7
    else if (3000 <= maxNum && maxNum < 5000) day = 10
    else {
      day = 0
      largeNum.value = true
    }

    if (day + order._generateCompleteTime > 18) {
      day = 18
    }
    order.orderPlanCompleteTime = dayjs(new Date(order.orderPlanCompleteTime))
      .add(day, 'day')
      .toDate()
    createRef.value.formRef().setCompleteTime(order.orderPlanCompleteTime)
  }
})
async function saveLocalData(type) {
  let createOrder = await createRef.value.formRef().getFormData()
  let products = cloneDeep(await createPro.value.getFormsData())
  let remark = createAppend.value.remarkData()
  let imgs = createAppend.value.image()
  let designList = createAppend.value?.designList()
  products.forEach((item) => {
    let objData = item
      ?.productRef()
      ?.getForm({ removeProperty: ['__parent'] })?.[0]
    item.defaultData = {}
    if (objData) item.defaultData.product = JSON.stringify(objData)
    item.defaultData.flowProductCate = item.form.productCateCode
    item.defaultData.productRealNum = item.form.productRealNum
    item.defaultData.quoteOrderCode = item.form.quoteOrderCode
    item.defaultData.sellingWareCode = item.form.sellingWareCode
  })
  await localForage.setItem(
    'transformData',
    JSON.stringify({
      createOrder,
      products,
      remark,
      imgs,
      designList,
      form,
      repeatedFlowOrderNo: repeatedFlowOrderNo.value
    })
  )
  if (type) {
    ElMessage.success('保存成功')
    emitter.emit('changeHasData', true)
  }
}


async function showLocalData(type) {
  // 从本地local里拿数据
  const localData = (await localForage.getItem('transformData'))
    ? JSON.parse(await localForage.getItem('transformData'))
    : null
  if (localData) {
    emitter.emit('designCover', {
      designList: localData?.designList,
      content: localData?.remark.flowCommentContent
    })
    emitter.emit('orderAsync', localData?.createOrder)
    emitter.emit('transform', localData)
    emitter.emit('orderImgs', localData?.imgs)
    Object.assign(form, localData.form)
    repeatedFlowOrderNo.value = localData?.repeatedFlowOrderNo
  }
  if (type) emitter.emit('changeHasData', false)
}

async function addInvoice() {
  let x = await createRef.value.formRef()?.modelForm()
  if (x.systemOrderNoInfo) {
    showInvoice.value = true
    orderNo.value = x.systemOrderNoInfo
  } else {
    ElMessage.error('暂无单号')
  }
  // showInvoice.value = true
}
function cancelInvoice() {
  showInvoice.value = false
  orderNo.value = ''
}
async function handleGetDetail(detail) {
  const [err, res] = await to(
    FlowAPI.getFlowCount({
      systemNo: detail.refOid
    })
  )
  if (!err) {
    if (res.data > 0 && detail.refOid) {
      ElMessageBox.alert(
        detail.refOid + '已经录过【' + res.data + '】条生产单',
        '提示',
        {
          confirmButtonText: '确定'
        }
      )
    }
  }

  createRef.value.formRef()?.clearFrom()
  createPro.value.clearForms()
  createAppend.value.restFileList()
  emitter.emit('designCover', {})
  // repeatedFlowOrderNo.value = ''
  if (detail.markFlag && detail.markFlag.includes('MARK-OFF')) {
    detail.posCode = ''
  }
  console.log({ detail })
  data.value = detail
  setOrder({
    orderDetail: data.value
  })
  const dataJSON = JSON.stringify({
    event: 'comfirmOrderNo',
    data: data.value
  })
  if (isQt.value) window.pyBridge?.on_web_button_clicked(dataJSON)

  if (
    detail.orderStatus == 'CLOSE' ||
    detail?.markFlag?.includes('S-MARK_REFUND')
  ) {
    ElMessage.warning(detail.refOid + '该订单出现异常可能存在退货单')
  }
}
function getRepeatedFlowOrderNo(no) {
  repeatedFlowOrderNo.value = no
}
async function submitHandle() {
  if (submitLoading.value) return
  try {
    const order = await createRef.value.formRef()?.modelForm()
    console.log('提交之前获取 标识：', order.mark)
    // if (order.mark?.includes('GC-FLOW-BCD') && !repeatedFlowOrderNo.value) {
    //   ElMessage.warning('补差单必须选择关联单号')
    //   return
    // }
    let typeArr = ['GC-FLOW-BACK', 'GC-FLOW-AS','GC-FLOW-REPAIR','GC-FLOW-BCD']
    if (order.mark?.split(',').some((m) => typeArr.includes(m)) && !repeatedFlowOrderNo.value) {
      ElMessage.warning('必须选择关联单号')
      return
    }
    remarkData.value = createAppend.value.remarkData()
    // console.log('remarkData.value', remarkData.value)
    
    submitLoading.value = true
    let valid
    if (order.mark?.includes('GC-FLOW-BCD')) {
      valid = await Promise.all([createRef.value.formRef().validate()])
    } else {
      valid = await Promise.all([
        createRef.value.formRef().validate(),
        createPro.value.validate()
      ])
    }
    if (!valid.every(Boolean)) return
    //    获取 订单  输入 from
    if (
      (!remarkData.value.flowCommentContent ||
      remarkData.value.flowCommentContent === '<p><br></p>') && !order.mark?.includes('GC-FLOW-BCD')
    ) {
      ElMessage.warning('请输入工单详情')
      return
    }
    let productInfo = order.mark?.includes('GC-FLOW-BCD')
      ? []
      : reactive(await createPro.value.getData())
    const defaultPay = ref(form?.orderDetail?.totalPay / 100 ?? 0)
    designList.value = createAppend.value?.designList() ?? []
    if (!order.systemOrderNoInfo.trim()) {
      //  录入  订单  录入 信息 订单 号
      return ElMessage.warning('请输入订单编号')
    }
    // const soleList = uniqBy(productInfo, 'quoteOrderCode')

    // remarkData.value = createAppend.value.remarkData()
    remarkImg.value = createAppend.value.image()

    orderData.value = order

    formData.value = form
    let postage = order.isPostage.split(':')
    productList.value = productInfo.map((item) => {
      if (item.status != 'success') {
        item.isPostage = postage[postage.length - 1]
        if (!item?.costCostAmount) item.costCostAmount = ''
        if (!item.freight) item.freight = 0 //  设置
      }
      item.designList = designList.value
      return item
    })
    createDetail.value = createRef.value.getData()
    let canShow = productList.value.findIndex(
      (itemF) => itemF.status != 'success'
    )
    console.log('提交之前获取 标识-2222：', order.mark)
    if (canShow > -1 || order.mark?.includes('GC-FLOW-BCD')) {
      const nameJSON = JSON.stringify({
        event: 'comfirmOrderName',
        data: order
      })
      if (isQt.value) {
        window.pyBridge?.on_web_button_clicked(nameJSON)
      } else {
        showDialog.value = true
      }
    }

    return
  } catch (error) {
  } finally {
    submitLoading.value = false
  }
}

const { run, loading } = useRequest(S3API.getS3OrderList, {
  manual: true
})
async function init() {
  isActive.value = true
  if (window.QObject) {
    isQt.value = true
  } else {
    isQt.value = false
  }
  window.setTbName = function (name) {
    if (name) {
      data.value = { ...data.value, openBuyerNick: name }
    }
  }
  window.showOrderDialog = function () {
    showDialog.value = true
  }
  window.setOrderNo = function (name) {
    if (name) {
      run({ refOid: name, page: 1, pageSize: 20 }).then((res) => {
        if (res.data.records.length) {
          handleGetDetail(res.data.records[0])
        }
      })
    }
  }
  if (isQt.value) {
    new QWebChannel(qt.webChannelTransport, function (channel) {
      // 获取Python端注册的名为 'pyBridge' 的对象
      window.pyBridge = channel.objects.pyBridge
      // 找到按钮并添加点击事件监听器
    })
  }
  if(route.query.afterSold){
    repeatedFlowOrderNo.value = route.query.afterSold
  }
}

function updateForms(data) {
  let findX = productList.value.findIndex((item) => item.index === data.index)
  createPro.value.setProName(findX, data.finishedProductName)
}
function closeDialog() {
  showDialog.value = false
}
function handleConfirm(e) {
  showDialog.value = false
  // repeatedFlowOrderNo.value = ''
  if (orderData.value.mark.includes('GC-FLOW-AS')) {
    backArrary.value = e.map((item) => {
      item.relationStatus = false
      return item
    })
    if (backArrary.value.length) {
      emit('close', backArrary.value[0].data)
    }
  }
}
function close() {
  backArrary.value.forEach((item) => {
    if (item.data == showRelationCode.value) item.relationStatus = true
  })
  showRelationCode.value = ''
  nextTick(() => {
    let obj = backArrary.value.find((item) => !item.relationStatus)
    showRelationCode.value = obj ? obj.data : ''
    console.log('123', showRelationCode.value)
  })
}

function editPay(list) {
  const edit = ref()
  edit.value = amountFormatter(form?.orderDetail?.totalPay / 100)
  editPayNew(list, form?.orderDetail?.totalPay, createInstance)
}
const setOrder = ({ orderDetail, order }) => {
  form.orderDetail = orderDetail
  if (orderDetail?.itemList?.length) {
    createPro.value.setForms(orderDetail?.itemList)
  }
  form.order = order
}

emitter.on('afterSold', (data) => {
  let dataJson = cloneDeep(data)
  if (dataJson.flowProductRemark) {
    emitter.emit('flowProductRemark', {
      flowProductRemark: dataJson.flowProductRemark,
      cover: true
    })
  }
  emitter.emit('orderAsync', {...dataJson, afterSold: true})
  emitter.emit('designProdcut', { data: dataJson, afterSold: true })
  emitter.emit('designCover', dataJson)

  // emitter.emit('orderImgs', dataJson?.imgs)
  Object.assign(form, dataJson.form)
})
defineExpose({
  saveLocalData: () => saveLocalData(),
  showLocalData: () => showLocalData()
})
init()
</script>
<style scoped>
.bottons-container {
  border-top: solid 1px rgba(64, 158, 255, 0.14);
}

.border-bottom-gray {
  border-bottom: 2px solid #f5f5f5;
}
</style>
