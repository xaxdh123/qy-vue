<template>
  <div class="mx-auto" id="showDiv">
    <createOrder
      ref="createRef"
      :order-detail="form.orderDetail"
      :form="form"
      @set-order="setOrder"
      @getNo="getBCDOrder"
    />
    <append
      ref="createAppend"
      :order-detail="form.orderDetail"
      :form="form"
      :key="key"
    />
    <createProductInfo
      ref="createPro"
      :key="key"
      :order-detail="form.orderDetail"
      :form="form"
    />
    <!-- :open="showDialog" -->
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
    <Relation
      v-if="!!showRelationCode"
      :open="!!showRelationCode"
      :code="showRelationCode"
      @submit="close"
      @close="close"
    />
  </div>
</template>

<script setup name="CreateOrder" lang="jsx">
import localForage from 'localforage'
import { useExpire } from '@qiyin/hooks'
import Relation from '@/components/relation/index.vue'
import OrderConfirmDialog from './orderConfirmation/index.vue'
import { dayjs, ElButton, ElMessage, ElMessageBox } from 'element-plus'
import createOrder from './createOrder'
import createProductInfo from './createProductInfo'
import append from './append'
import { useBottomBar, useKey, useRefresh } from '@/hooks'
import { useCreateInstance } from '@qiyin/hooks'
import qyDialog from '@qiyin/components/qyDialog'
import { useRouter } from 'vue-router'
import { emitter } from './mitt'
import { emitter as emitter1 } from './../transform/mitt'
import { editPay as editPayNew } from './editAmount.jsx'
import { amountFormatter, getSystem, request } from '@qiyin/utils'
import {
  nextTick,
  ref,
  computed,
  defineExpose,
  defineProps
} from 'vue'
import { uniqBy, cloneDeep } from 'lodash-es'
import useUserStore from '@/store/modules/user'
import { storeToRefs } from 'pinia'
const props = defineProps({
  hasData: {
    type: Boolean,
    default: false
  },
  activeTab: {
    type: String,
    default: 'one'
  }
})
const useExpireErp = useExpire('erp')
const userStore = useUserStore()
const { user } = storeToRefs(userStore)
const showDialog = ref(false)
const orderData = ref(null)
const formData = ref(null)
const productList = ref([])
const backArrary = ref([])
const showRelationCode = ref('')
const createDetail = ref({})
const designList = ref([]) // createAppend.designList()

const form = reactive({
  order: {
    systemOrderNoInfo: ''
  }
})
const tabs = {
  1: createOrder,
  2: createProductInfo,
  3: append
}
const repeatedFlowOrderNo = ref()
const createInstance = useCreateInstance()
const isActive = ref(false)
const router = useRouter()
const createRef = ref(null)
const createPro = ref(null)
const createAppend = ref(null)
const submitLoading = ref(false)
const largeNum = ref(false)
const refresh = useRefresh()

const remarkData = ref()
const remarkImg = ref()

const [key, updateKey] = useKey()
const { destroyBottomBar } = useBottomBar(
  (h) => {
    return props.activeTab === 'two'
      ? null
      : h('div', [
          h(
            ElButton,
            {
              type: 'primary',
              plain: true,
              loading: submitLoading.value,
              onClick: () => {
                createOrderSubmit(destroyBottomBar)
              }
            },
            { default: () => '提交' }
          ),
          h(
            ElButton,
            {
              onClick() {
                router.push({ name: 'Orders' })
              }
            },
            { default: () => '查看列表' }
          ),
          h(
            ElButton,
            {
              onClick() {
                refresh()
              }
            },
            { default: () => '重新录单' }
          ),
          h(
            ElButton,
            {
              onClick() {
                saveLocalData(1)
              }
            },
            { default: () => '保存' }
          ),
          h(
            ElButton,
            {
              type: props.hasData ? 'primary' : '',
              plain: true,
              onClick() {
                showLocalData(1)
              }
            },
            { default: () => '回显' }
          )
        ])
  },
  { destroy: true, id: 'ErpCreateOrder11' }
)

const isFirst = ref(true)
emitter.on('set-orderNoInfo', (data) => {
  form.order.systemOrderNoInfo = data
})
// emitter.on('set-orderDetail', (data) => {
//   console.log({ form })
//   if (data) {
//     if (form.orderDetail.payment) {
//       form.orderDetail.payment = data.payment
//     }
//     console.log('2213', form.orderDetail)
//   }
// })

emitter.on('select-product', ({ widgets, widgetForms }) => {
  if (widgets[0].model.productCateCode !== 'PC-LH') return
  largeNum.value = false
  const order = createRef.value.order()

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

    createRef.value.setCompleteTime(order.orderPlanCompleteTime)
  }
})
init()
function getBCDOrder(e) {
  repeatedFlowOrderNo.value = e
}
function init() {
  isActive.value = true
  if (!user.value.phonenumber) {
    ElMessageBox.confirm('您当前未绑定手机号，是否前往绑定?', '提醒', {
      confirmButtonText: '前往绑定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        location.href = getSystem('permission') + 'user/profile'
      })
      .catch(() => {
        router.push({ name: 'Index' })
      })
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
      showRelationCode.value = backArrary.value[0].data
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
  })
}

function editPay(list) {
  const edit = ref()
  edit.value = amountFormatter(form?.orderDetail?.totalPay / 100)
  editPayNew(list, form?.orderDetail?.totalPay, createInstance)
}

async function createOrderSubmit(isContinue = false) {
  if (submitLoading.value) return
  try {
    const order = await createRef.value.order() //    获取 订单  输入 from
    // GC-FLOW-BACK GC-FLOW-AS GC-FLOW-REPAIR GC-FLOW-BCD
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
      // 这里的 validate() 返回的是校验结果（布尔或错误/Promise），需要显式返回
      valid = await Promise.all([createRef.value.form.validate()])
      // 如果需要 return，则在调用函数上一层 return valid
    } else {
      valid = await Promise.all([
      createRef.value.form.validate(),
      createPro.value.validate()
    ])
    }
    console.log(123132132, valid)
    // const valid = await Promise.all([
    //   createRef.value.form.validate(),
    //   createPro.value.validate()
    // ])
    if (!valid.every(Boolean)) return
    let checkStatus = await useExpireErp.checkExpire()
    console.log('打印 测试 返回 状态：', checkStatus)
    if (checkStatus) {
      const { destroy } = createInstance(
        <qyDialog
          width={600}
          modelValue={true}
          show-fullscreen={false}
          title="版本更新提示"
          confirmProps={computed(() => ({}))}
          onCancel={() => destroy()}
          onConfirm={async () => destroy()}
        >
          当前获取的资源文件不对，请刷新页面。
        </qyDialog>
      )
      return
    }
    if (
      (!remarkData.value.flowCommentContent ||
      remarkData.value.flowCommentContent === '<p><br></p>') && !order.mark?.includes('GC-FLOW-BCD')
    ) {
      ElMessage.warning('请输入工单详情')
      return
    }
    console.log('提交之前 标识：', order?.mark)
    const orderDetail = createRef.value.orderDetail() //  订单 信息 - 收件等
    const defaultPay = ref(form?.orderDetail?.totalPay / 100 ?? 0)
    designList.value = createAppend.value?.designList() ?? []
    let productInfo = order.mark?.includes('GC-FLOW-BCD')
      ? []
      : reactive(await createPro.value.getData())
    if (!order.systemOrderNoInfo.trim()) {
      //  录入  订单  录入 信息 订单 号
      return ElMessage.warning('请输入订单编号')
    }
    const soleList = uniqBy(productInfo, 'quoteOrderCode')
    // const [err, res] = await to(
    //   Promise.all(
    //     soleList.map((item) => {
    //       return new Promise(async (resolve, reject) => {
    //         if (item?.quoteOrderCode === '') {
    //           item.costCostAmount = 0
    //           item.freight = 0
    //           resolve({
    //             success: item.success
    //           })
    //         } else {
    //           const [err, res] = await to(
    //             RequestAPI.getQuoteOrderSimpleDetail({
    //               quoteOrderCode: item.quoteOrderCode
    //             })
    //             //  获取 成本 和 运费
    //           )
    //           if (!err) {
    //             item.costCostAmount = res.data?.costPrice
    //             item.freight = res.data.freight
    //             resolve({
    //               success: item.success
    //             })
    //           } else {
    //             item.costCostAmount = 0
    //             item.freight = 0
    //             resolve({
    //               success: item.success
    //             })
    //           }
    //         }
    //       })
    //     })
    //   )
    // )

    //防止重复请求
    // productInfo.map((item) => {
    //   const curIndex = soleList.findIndex(
    //     (val) => val.quoteOrderCode === item.quoteOrderCode
    //   )
    //   item.costCostAmount = soleList[curIndex].costCostAmount
    //   item.freight = soleList[curIndex].freight
    // })

    remarkImg.value = createAppend.value.image()

    orderData.value = order
    formData.value = form
    let postage = order?.isPostage?.split(':')
    productList.value = productInfo.map((item) => {
      // console.log(11, item)
      if (item.status != 'success') {
        item.isPostage = postage[postage.length - 1]
        if (!item.costCostAmount) item.costCostAmount = ''
        if (!item.freight) item.freight = 0 //  设置
      }
      item.designList = designList.value
      return item
    })
    createDetail.value = createRef.value.orderDetail()
    let canShow = productList.value.findIndex(
      (itemF) => itemF.status != 'success'
    )
    if (canShow > -1 || order.mark?.includes('GC-FLOW-BCD')) {
      // const nameJSON = JSON.stringify({
      //   event: 'comfirmOrderName',
      //   data: order
      // })
      // if (isQt.value) {
      //   window.pyBridge?.on_web_button_clicked(nameJSON)
      // } else {
      //   showDialog.value = true
      // }
      showDialog.value = true
    }

    return
  } catch (error) {
  } finally {
    submitLoading.value = false
  }
  // 先预览显示
}
async function saveLocalData(type) {
  let createOrder = await createRef.value?.form?.getFormData()
  let products = cloneDeep(await createPro.value.getFormsData())
  let remark = createAppend.value.remarkData()
  let imgs = createAppend.value.image()
  let designList = createAppend.value?.designList()
  console.log('products数据', products)
  products.forEach((item) => {
    let objData = item
      .productRef()
      ?.getForm({ removeProperty: ['__parent'] })?.[0]

    console.log({ objData })
    item.defaultData = {}
    if (objData) item.defaultData.product = JSON.stringify(objData)
    item.defaultData.flowProductCate = item.form.productCateCode
    item.defaultData.productRealNum = item.form.productRealNum
    item.defaultData.quoteOrderCode = item.form.quoteOrderCode
    item.defaultData.sellingWareCode = item.form.sellingWareCode
  })
  console.log('products数据-最后', products)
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
    emitter1.emit('changeHasData', true)
  }
}
async function showLocalData(type) {
  const localData = (await localForage.getItem('transformData'))
    ? JSON.parse(await localForage.getItem('transformData'))
    : null
  if (localData) {
    console.log('订单 本地 数据:', localData)
    nextTick(() => {
      emitter.emit('designCover', {
        designList: localData?.designList,
        content: localData?.remark.flowCommentContent
      })
      emitter.emit('orderAsync', localData.createOrder)
      emitter.emit('transform', localData)
      emitter.emit('orderImgs', localData.imgs)
      Object.assign(form, localData.form)
      console.log({ form }, localData.form)
    repeatedFlowOrderNo.value = localData?.repeatedFlowOrderNo
    })
  }
  if (type) emitter1.emit('changeHasData', false)
}
const setOrder = ({ orderDetail, order }) => {
  console.log('获取 订单 信息:', orderDetail, order)

  form.orderDetail = orderDetail
  form.order = order
  if (!isFirst.value) {
    updateKey()
  }
  isFirst.value = false
  console.log({ form })
}
emitter1.on('afterSold', (data) => {
  let dataJson = cloneDeep(data)
  if (dataJson.flowProductRemark) {
    emitter.emit('flowProductRemark', {
      flowProductRemark: dataJson.flowProductRemark
    })
  }
  emitter.emit('orderAsync', dataJson)
  emitter.emit('designProdcut', { data: dataJson })
  emitter.emit('designCover', dataJson)
  Object.assign(form, dataJson.form)
})

defineExpose({
  saveLocalData: () => saveLocalData(),
  showLocalData: () => showLocalData()
})
</script>
