<!-- 生成 生产 大单 组件  -->
<template>
  <qy-dialog
    :title="props.defaultForm.recordId ? '修改金额' : '确认订单信息'"
    width="80vw"
    :model-value="open"
    :confirm-props="confirmProps"
    @open="openHandle"
    @cancel="handleCancel"
    @confirm="handleConfirm"
  >
    <div>
      <!-- 收货信息部分 -->
      <delivery-info
        :order="order"
        :large-num="largeNum"
        :submit-ref="submitRef"
        :form="form"
        :edit-pay-data="editPayData"
        :afterData="afterData"
        @update:submit-ref="updateSubmitRef"
        :ref="
          (el) => {
            delivery = el
          }
        "
        :defaultForm="defaultForm"
        :key="key"
        :totalPay="form?.orderDetail?.totalPay ?? ''"
      />

      <!-- 货品信息部分 -->
      <product-info
        :key="key"
        :defaultForm="defaultForm"
        :forms="forms"
        :backStatus="backStatus"
        :designList
        @update:forms="updateForms"
        :isChange="props.defaultForm.recordId"
        :flag="route.query.afterSold?true:false"
        :ref="
          (el) => {
            productRef = el
          }
        "
      />
    </div>
  </qy-dialog>
</template>

<script setup lang="jsx">
import { uniq } from 'lodash-es'
import { computed, ref, defineProps, defineEmits, watch } from 'vue'
import { pakoEncode, pakoParse } from '@qiyin/utils/string'
import DeliveryInfo from './components/DeliveryInfo.vue'
import ProductInfo from './components/ProductInfo.vue'
import qyDialog from '@qiyin/components/qyDialog'
import { FlowAPI } from '@api/index'
import { useKey, useCreateInstance } from '@/hooks'
import { useRoute } from 'vue-router'
// import { useExpire } from '@qiyin/hooks'
import to from 'await-to-js'
const createInstance = useCreateInstance()
const [key, updateKey] = useKey()
const route = useRoute()
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  order: Object,
  form: Object,
  forms: Array,
  largeNum: Boolean,
  createPro: Object,
  orderDetail: Object,
  design: Object,
  image: String,
  designList: Array,
  defaultForm: {
    type: Object,
    default: () => ({})
  },
  repeatedFlowOrderNo: {
    type: String
  }
})

const emit = defineEmits(['cancel', 'confirm', 'update:forms'])

const productRef = ref(null)
// 状态管理
const btnLoading = ref(false)
const submitRef = ref(false)
const editPayData = ref(0)
const checkStatus = ref(false)
const canEdit = ref(true)
const afterData =ref()
const backStatus = ref()

const delivery = ref(null)
// 计算属性
const confirmProps = computed(() => ({
  loading: btnLoading.value
}))
// 方法定义
const handleCancel = () => {
  submitRef.value = false
  emit('cancel')
}
const handleConfirm = async () => {
  // const useExpireErp = useExpire('erp')
  // let checkStatus = await useExpireErp.checkExpire()
  // console.log('打印 测试 返回 状态：', checkStatus)
  // if (checkStatus) {
  //   const { destroy } = createInstance(
  //     <qyDialog
  //       width={600}
  //       modelValue={true}
  //       show-fullscreen={false}
  //       title="版本更新提示"
  //       confirmProps={computed(() => ({}))}
  //       onCancel={() => destroy()}
  //       onConfirm={async () => {}}
  //     >
  //       当前获取的资源文件不对，请刷新页面！！！
  //     </qyDialog>
  //   )
  //   return
  // }
  //   MARK-MAIN-DY
  // return
  btnLoading.value = true
  try {
    if (props.defaultForm.recordId) {
      await changeMoney()
    } else {
      await confirmData()
    }
  } finally {
    btnLoading.value = false
  }
}
async function openHandle() {
  if (props.defaultForm.recordId) {
    // console.log('修改', props.forms)
    editPayData.value = props.defaultForm.erpOrderTotalPay / 100 ?? 0
  } else {
    // console.log('新增', props.forms)
    editPayData.value = (props.form?.orderDetail?.payment)?(props.form?.orderDetail?.payment/ 100) : props.form?.orderDetail?.totalPay / 100 ?? 0
  }
  checkStatus.value = false
  updateKey()
  if(route.query.afterSold){
    console.log('afterSold', route.query.afterSold)
    confirmDesign()
  }
}
const confirmDesign = async () => {
  console.log('confirmDesign', props.forms)
  submitRef.value=true
  afterData.value={
    erpOrderPayType:'GC-PAY-T-ALL',
    erpOrderPayTax:1,
    erpOrderTotalPay:route.query.totalPay??0
  }
 
}
openHandle()
/**
 *  id  查询  数据 设置 为  传入的 参数  进行编辑
 */
async function getIdForm(val) {
  let payData = {}
  const [[err1, res1], [err2, res2]] = await Promise.all([
    await to(
      // 单条
      // FlowAPI.getProduceDetails({
      //   id: val.produceFlowId
      // })
      FlowAPI.getGroupProduce({
        id: val.produceFlowId
      })
    ),
    await to(
      FlowAPI.getFinanceOrderByNo({
        flowNo: val.flowProduceNo
      })
    )
  ])
  let form = {
    orderDetail: {
      totalPay: 0
    }
  }
  if (!err2) {
    if (!res2.data) {
      ElMessage.warning('查无数据')
      emit('cancel')
      return
    }
    let newData = res2.data
    payData = newData
    form.orderDetail.totalPay = payData['erpOrderTotalFee'] ?? 0
  }
  let designList = []
  let design = {
    flowCommentAt: '',
    flowCommentContent: ''
  }
  let image = ''
  let order = {}
  let formKey = [
    { key: 'costCostAmount', originKey: 'erpFlowCostPay' },
    { key: 'autoProduction', originKey: 'sellingWareCode' },
    { key: 'productRealNum', originKey: 'productRealNum' },
    { key: 'productSimpleInfo', originKey: 'productSimpleInfo' },
    { key: 'productSimpleMaterial', originKey: 'productSimpleMaterial' },
    { key: 'finishedProductCode', originKey: 'flowProductCode' },
    { key: 'finishedProductName', originKey: 'flowProductName' },
    { key: 'flowProductRemark', originKey: 'flowProductRemark' },
    { key: 'productCateCode', originKey: 'flowProductCate' },
    { key: 'quoteOrderCode', originKey: 'quoteOrderCode' },
    { key: 'freight', originKey: 'erpFlowExpressFee' },
    { key: 'product', originKey: 'product' },
    { key: 'flowSplice', originKey: 'flowSplice' },
    { key: 'amountImg', originKey: 'erpFlowPayImg' }
  ]
  let formsItems = []
  let orderKeys = [
    { key: 'systemOrderNoInfo', originKey: 'systemOrderNoInfo' },
    { key: 'flowStoreName', originKey: 'flowStoreName' },
    { key: 'thirdUserNick', originKey: 'thirdUserNick' },
    { key: 'flowTbName', originKey: 'flowTbName' },
    { key: 'flowRecvName', originKey: 'flowRecvName' },
    { key: 'isPostage', originKey: 'isPostage' },
    { key: 'payType', originKey: 'payType' },
    { key: 'flowRecvAddress', originKey: 'flowRecvAddress' },
    { key: 'flowRecvArea', originKey: 'flowRecvArea' },
    { key: 'flowRecvPhone', originKey: 'flowRecvPhone' },
    { key: 'flowLogisticsNo', originKey: 'flowLogisticsNo' },
    { key: 'flowLogisticsInfo', originKey: 'flowLogisticsInfo' },
    { key: 'mark', originKey: 'flowMarkList' },
    { key: 'orderPlanCompleteTime', originKey: 'orderPlanCompleteTime' }
  ]
  let findObj = ''
  if (!err1) {
    let newRes = JSON.parse(pakoParse(res1.data))
    if (newRes.length) {
      findObj = newRes.find(
        (itemF) => itemF.produceFlowId === val.produceFlowId
      )
      newRes.forEach((itemN, indexN) => {
        itemN.product = JSON.parse(itemN.product)
        let itemPayData = payData?.financeFlowList.find(
          (item) => item.erpProduceFlowNo == itemN.flowProduceNo
        )
        itemN.payData = itemPayData
        if (itemPayData) {
          // 优化：使用 forEach 替代 map，减少冗余判断，提升可读性
          let formObj = {
            index: indexN,
            parentIndex: 0,
            children: [],
            relFlowId: itemPayData.relFlowId
          }
          formKey.forEach(({ key, originKey }) => {
            switch (key) {
              case 'freight':
                formObj[key] =
                  Number(itemPayData['erpFlowExpressFee'] ?? 0) / 100
                break
              case 'costCostAmount':
                formObj[key] = Number(itemPayData?.erpFlowCostPay ?? 0) / 100
                break
              case 'amountImg':
                formObj[key] = itemPayData[originKey] ?? ''
                break
              case 'product':
                formObj[key] = [itemN[originKey]]
                break
              default:
                formObj[key] = itemN[originKey]
                break
            }
          })
          formsItems.push(formObj)
        }
      })
      if (Array.isArray(findObj?.comments) && findObj.comments.length > 0) {
        const [firstComment] = findObj.comments
        design.flowCommentAt = firstComment.comments ?? ''
        design.flowCommentContent = firstComment.flowCommentContent ?? ''
        design.image = firstComment.image ?? ''
      }
      for (const { key, originKey } of orderKeys) {
        order[key] = findObj?.[originKey] ?? ''
      }
      designList = findObj?.designList ?? []
    }
  }
  if (formsItems.length) {
    const flowSpliceArr = uniq(
      formsItems
        .filter((item) => !!item.flowSplice)
        .map((item) => item.flowSplice)
    )

    if (flowSpliceArr.length) {
      flowSpliceArr.forEach((flowSplice, spliceIdx) => {
        const parentIndex = formsItems.length + spliceIdx

        // 找出所有属于当前 flowSplice 的子项
        const childrenItems = formsItems.filter(
          (item) => item.flowSplice === flowSplice
        )
        const childrenIndexes = childrenItems.map((item) => item.index)

        // 批量设置子项的 parentIndex
        childrenItems.forEach((item) => {
          item.parentIndex = parentIndex
        })

        // 取第一个子项作为父项的基础数据
        const payDataObj = childrenItems[0] ?? {}

        // 构造父项对象
        const parentForm = {
          ...payDataObj,
          amountImg: '',
          finishedProductName: flowSplice,
          index: parentIndex,
          parentIndex: 0,
          children: childrenIndexes
        }

        formsItems.unshift(parentForm)
      })
    }
  }
  console.log({ formsItems })
  return {
    order,
    form,
    forms: formsItems,
    largeNum: {},
    remarkData: {},
    remarkImg: {},
    createDetail: {},
    designList: designList,
    design,
    image,
    defaultForm: payData
  }
}
async function confirmData() {
  if (!canEdit.value) return
  let result = await Promise.all([ 
    productRef.value.validate(),
    delivery.value.getForms()
  ])
  let newInput = await delivery.value.getForms()
  // console.log('222', newInput)
  if (!submitRef.value) return ElMessage.warning('请确认交货时间')
  let tag = props.forms.some((val) => {
    if (val.quoteOrderCode !== '') {
      return !val.costCostAmount
    } else {
      return (
        (!val.amountImg || !val.costCostAmount) && !(val.status === 'success')
      )
    }
  })
  let valid = true
  props.forms.forEach((form, index) => {
    if (form.status === 'success') return
    if (!form.finishedProductName && !form.children.length) {
      props.createPro?.setTabStatus(index, 'warning', '必须输入货品名称')
      valid = false
    }
  })
  if (!valid) {
    ElMessage.error('所有货品都要有货品名称')
    return
  }
  let comments = []
    // console.log(231, props.design.flowCommentContent, props.image)
  if (!props.design.flowCommentContent && !props.image) {
    comments = []
  } else {
    comments = [
      {
        flowCommentAt: props.design.flowCommentAt,
        flowCommentContent: props.design.flowCommentContent,
        flowCommentImg: props.image
      }
    ]
  }
  btnLoading.value = true
  let validArr = []
  let flowList = []
  let allCost = 0 //  计算的 陈本  newInput.erpOrderTotalPay   erpOrderNotPay
  let orderDetail = props.orderDetail
  props.forms.map((item, index) => {
    if (item.status === 'success') {
      validArr.push({
        success: true,
        resolved: true
      })
      return
    }
    // console.log('成本===', item.costCostAmount, '此时总:', allCost)
    let findData = item.parentIndex
      ? props.forms.find((itemF) => {
          return itemF.index == item.parentIndex
        })
      : item
    if (!item.parentIndex) {
      allCost =
        +allCost +
        +findData.costCostAmount +
        (props.order.isPostage === '不包邮' ? 0 : +findData.freight)
    }
    // console.log('查找-', props.forms.find(itemF => itemF.index == item.parentIndex))
    flowList.push({
      children: item.children,
      index: item.index,
      flowSplice: !item?.parentIndex? '' : props.forms.find((itemF) => itemF.index == item.parentIndex)
        ?.finishedProductName,
      parentIndex: item.parentIndex,
      amountImg: findData.amountImg,
      costCostAmount: findData.costCostAmount * 100,
      erpFlowExpressFee:
        props.order.isPostage === '不包邮'
          ? 0
          : findData.freight
            ? findData.freight * 100
            : findData.freight,

      product: pakoEncode(JSON.stringify(item.product[0])),
      sellingWareCode: item.autoProduction,
      productRealNum: item.productRealNum,
      productSimpleInfo: item.productSimpleInfo,
      productSimpleMaterial: item.productSimpleMaterial,
      productSimpleCraft: (Array.isArray(item.productSimpleCraft)
        ? item.productSimpleCraft.join(',')
        : item.productSimpleCraft),
  
      flowProductCode: item.finishedProductCode,
      flowProductName: item.finishedProductName,
      flowProductRemark: item.flowProductRemark,
      flowProductCate: item.productCateCode,
      quoteOrderCode: item.quoteOrderCode,
      designList: item.designList,

      repeatedFlowOrderNo: props.order.mark?.includes('GC-FLOW-NEW') //  接口不接收
        ? ''
        : props.repeatedFlowOrderNo
    })
    if (
      (Array.isArray(item.productSimpleCraft)
        ? item.productSimpleCraft.map((v) => v).join(',') !== item.compCraft
        : item.productSimpleCraft !== item.compCraft) &&
      !item.children.length
    ) {
      ElMessage.warning(item.finishedProductName + '的工艺不一致,请重新确认')
      validArr.push({
        success: false,
        res: '工艺不一致'
      })
    } else {
      validArr.push({
        success: true,
        res: ''
      })
    }
  })
  let pay = +newInput.erpOrderTotalPay + +newInput.erpOrderNotPay
  let stoppStatus = await handleWarning(props.order.mark, pay, allCost)
  if (stoppStatus) return
  let findIndex = -1
  validArr.map((res, index) => {
    if (!res.success) {
      findIndex = index
      props.createPro?.setTabStatus(index, 'error', res.res.message)
    }
  })
  const flowListFilter = flowList.filter((itemFF) => !itemFF.children.length)
  // console.log({ flowListFilter })
  if (findIndex < 0) {
    let req_data = {
      systemOrderNoInfo: props.order.systemOrderNoInfo?.trim(),
        isDel: 0,
        totalPay: editPayData.value * 100,
        flowStoreName: props.order.flowStoreName,
        thirdUserNick: props.order.thirdUserNick,
        flowTbName: props.order.flowTbName,
        flowRecvName: props.order.flowRecvName,
        isPostage: props.order.isPostage,
        repeatedFlowOrderNo: props.repeatedFlowOrderNo,
        payType: props.order.payType,
        flowRecvAddress: props.order.flowRecvAddress,
        flowRecvArea: props.order.flowRecvArea,
        flowRecvPhone: props.order.flowRecvPhone,
        flowLogisticsNo: props.order.flowLogisticsNo,
        flowLogisticsInfo: props.order.flowLogisticsInfo,
        flowMarkList: props.order.mark,
        orderPlanCompleteTime: props.order.orderPlanCompleteTime,
        systemOrderId: orderDetail?.systemOrderId,
        flowSampleInfo: props.order.flowSampleInfo,

        // 这里使用了对象展开，确保 productSimpleCraft 字段始终有值
        // 如果不生效，可能是对象结构、响应性或数据流向问题
        // 推荐用具名功能函数来保证每一项 craft 的赋值正确，并用解构返回新对象
        flowList: flowListFilter.map(function(itemI) {
          return {
            ...itemI,
            // 保证 productSimpleCraft 的显示逻辑明确、且为字符串类型
            productSimpleCraft: itemI.productSimpleCraft && Array.isArray(itemI.productSimpleCraft)
              ? itemI.productSimpleCraft.join(',') 
              : (itemI.productSimpleCraft ? itemI.productSimpleCraft: '无')
          }
        }),
        comments,
        // designList: props.designList,

        financeOrder: {
          ...newInput,
          erpOrderOtherFee: newInput.erpOrderOtherFee * 100,
          erpOrderTotalPay: newInput.erpOrderTotalPay * 100,
          erpOrderNotPay: newInput.erpOrderNotPay * 100,
          erpOrderPayTax: newInput.erpOrderPayTax
        }
    }
    let err, res
      // props.order.mark
      if (props.order.mark?.includes('GC-FLOW-BCD')) {
        // if(!props.repeatedFlowOrderNo) {

        // }
        [err, res] = await to(FlowAPI.additionalFlow(req_data))
      } else {
        delete req_data.repeatedFlowOrderNo

        ;[err, res] = await to(FlowAPI.createBatchProduceFlow(req_data))
      }
    btnLoading.value = false
    if (!err) {
      if (!(res.data.findIndex((itemFlow) => itemFlow.isSuccess == -1) > -1)) {
        canEdit.value = false
      }
      backStatus.value = res.data
      let failTip = false
      if (res.data.length) {
        flowListFilter.forEach((itemE, indexE) => {
          itemE.status = res.data[indexE].isSuccess == 1 ? 'success' : 'error'
          itemE.statusText = res.data[indexE].data
        })
        flowList.forEach((itemF) => {
          if (itemF.children.length) {
            itemF.status = 'success'
            itemF.statusText = ''
          } else {
            let findObj = flowListFilter.find(
              (itemFlow) => itemFlow.index == itemF.index
            )
            itemF.status = findObj.status
            itemF.statusText = findObj.statusText
          }
          if (itemF.parentIndex) {
            itemF.flowSplice = flowList.find(
              (itemFlow) => itemFlow.index == itemF.index
            )?.flowProductName + '-' + itemF.parentIndex
          } else {
            itemF.flowSplice = ''
          }
        })
        failTip =
          flowList.findIndex((itemFlow) => itemFlow.status == 'error') > -1
            ? true
            : false
        // console.log(1, flowList)
        // form.flowSplice = props.forms.find(itemFF => itemFF.index == form.parentIndex)

        flowList.map((rItem, rIndex) => {
          // console.log(
          //   rIndex,
          //   rItem.index,
          //   failTip && rItem.status == 'success' ? 'success1' : rItem.status,
          //   failTip && rItem.status == 'success'
          //     ? '数据正确，但未提交，请勿删除。'
          //     : rItem.statusText
          // )
          if (rItem.children.length) {
            let sonArray = flowList
              .filter((itemFilter) => {
                return rItem.children?.includes(itemFilter.index)
              })
              .map((itemS) => {
                return itemS.status
              })
            // console.log('11', sonArray, sonArray.includes('error'))
            if (sonArray?.includes('error')) {
              props.createPro?.setTabIndexStatus(rItem.index, 'error')
            } else if (sonArray?.includes('success') && failTip) {
              props.createPro?.setTabIndexStatus(rItem.index, 'success1')
            } else {
              props.createPro?.setTabIndexStatus(rItem.index, 'success')
            }
          } else {
            props.createPro?.setTabIndexStatus(
              rItem.index,
              failTip && rItem.status == 'success' ? 'success1' : rItem.status,
              failTip && rItem.status == 'success'
                ? '数据正确，但未提交，请勿删除。'
                : rItem.statusText
            )
          }
        })
      }
      if (failTip) {
        ElMessage.error('提交失败!')
      } else {
        ElMessage.success('提交成功')
        emit('confirm', res.data)
      }
    }
  }
}
async function changeMoney() {
  let result = await Promise.all([
    productRef.value.validate(),
    delivery.value.getForms()
  ])
  let newInput = await delivery.value.getForms()
  let tag = props.forms.some((val) => {
    if (val.quoteOrderCode !== '') {
      return !val.costCostAmount
    } else {
      return (
        (!val.amountImg || !val.costCostAmount) && !(val.status === 'success')
      )
    }
  })

  await productRef.value.validate()
  // if (tag && !props.order.mark.includes('MARK-MAIN-DY')) {
  //   return ElMessage.warning('所有金额 | 附图不能为空')
  // }

  // if (!props.order.mark.includes('MARK-MAIN-DY')) {
  //   return ElMessage.warning('此处是打样拦截-----')
  // }
  let financeFlowList = []
  let allCost = 0 //  计算的 陈本  newInput.erpOrderTotalPay   erpOrderNotPay
  props.forms
    .filter((itemP) => !itemP.children.length)
    .map((item, index) => {
      let findObj =
        props.forms.find((itemPf) => itemPf.index == item.parentIndex) ?? item
      // console.log('findObj', findObj)
      financeFlowList.push({
        erpFlowPayImg: findObj.amountImg,
        erpFlowQuoteCode: item.quoteOrderCode,

        erpFlowExpressFee:
          props.order.isPostage === '不包邮'
            ? 0
            : findObj.freight
              ? findObj.freight * 100
              : findObj.freight, //    包邮  ''   ---  不包邮 0
        erpFlowCostPay: findObj.costCostAmount * 100,
        relFlowId: item['relFlowId'] //recordId,   //  主id
      })
      allCost =
        +allCost +
        +findObj.costCostAmount +
        (props.order.isPostage === '不包邮' ? 0 : +findObj.freight)
    })
  let pay = +newInput.erpOrderTotalPay + +newInput.erpOrderNotPay
  // let stopStatus = await handleWarning(props.order.mark, pay, allCost)
  // if (stopStatus) return
  const [err, res] = await to(
    FlowAPI.updateFinanceOrder({
      recordId: props.defaultForm.recordId, //recordId,   //  主id

      ...newInput,
      erpOrderOtherFee: newInput.erpOrderOtherFee * 100,
      erpOrderNotPay: newInput.erpOrderNotPay * 100,
      erpOrderTotalPay: newInput.erpOrderTotalPay * 100,
      // erpOrderRushFee: newInput.erpOrderRushFee * 100,
      erpOrderPayTax: newInput.erpOrderPayTax,

      financeFlowList: financeFlowList
    })
  )
  if (!err) {
    ElMessage.success('修改成功')
    emit('confirm')
  }
}
function handleWarning(mark, pay, allCost) {
  if (mark?.includes('MARK-MAIN-DY')) {
    if (allCost > pay) {
      // el-message-box__message
      if (!checkStatus.value) {
        ElMessageBox.confirm(
          h('div', [
            h(
              'div',
              {
                style: {
                  color: '#000',
                  fontSize: '14px'
                }
              },
              '此打样单的应付金额少于成本！是否还要提交？'
            ),
            h(
              'div',
              {
                style: {
                  color: 'red',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  marginTop: '8px',
                  textAlign: 'center'
                }
              },
              '提交后联系店长确认!!!'
            )
          ]),
          '提示',
          {
            type: 'error',
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            customClass: 'custom-message-box-tips'
          }
        )
          .then(async () => {
            checkStatus.value = true
            await handleConfirm()
          })
          .catch(() => {
            checkStatus.value = false
          })
      }
      return checkStatus.value ? false : true
    }
  }
}
const updateSubmitRef = (value) => {
  submitRef.value = value
}
const updateForms = (newForms) => {
  emit('update:forms', newForms)
}
defineExpose({
  getIdForm
})

</script>
<style></style>
