<template>
  <qyDialog :model-value="props.open" width="1600px" top="59px" destroy-on-close draggable @opened="init"
    @cancel="handleClosed" :layout="false" title="创建物流单">
    <div class="submit-wrap">
      <div class="submit-toolbar flex justify-between w-full">
        <div><el-button @click="startPrint" v-loading="startLoading" type="primary">开始创建</el-button>
          <span class="text-red-500 font-bold ml-10">{{
            textType[textStatus]
          }}</span>
        </div>
        <div><el-input v-model="inputValue" ref="inputRef" placeholder="请使用扫码枪扫描订单号"
            @change="handleInputChange"></el-input></div>
      </div>
      <div class="submit-body">
        <div class="panel left-panel">
          <qy-table v-compute.gap ref="tableRef" :data="list" border height="600px" tooltip-effect="dark"
            @row-click="rowClick" highlight-current-row>
            <cols />
          </qy-table>
        </div>
        <div class="panel right-panel">
          <qy-table v-compute.gap ref="tableRef2" :data="list[showIndex]?.produceFlowList" border height="300px" row-key="flowProduceNo"
            tooltip-effect=" dark" @select="selectChange" @select-all="selectAllChange">
            <DadanCols />
          </qy-table>
          <el-form class="remark-form">
            <el-form-item label="本地备注">
              <div v-if="list.length" class="remark-box w-full" v-html="list[showIndex].localRemark"></div>
            </el-form-item>
            <el-form-item label="集运仓单" v-if="list.length && list[showIndex].collection">
              <div v-if="list.length" class="remark-box w-full">
                {{
                  list[showIndex].refOid +
                  '：' +
                  list[showIndex].receiverAddress
                }}
              </div>
            </el-form-item>
            <el-form-item label="发货备注">
              <el-input v-if="list.length" type="textarea" ref="textarea" v-model="list[showIndex].shipmentRemark"
                rows="5" />
              <div class="flex justify-between mt-5 w-full">
                <el-button type="primary" class="w-[100px]" @click="skipOrder"
                  v-if="list[showIndex]?.execute == 4">跳过</el-button>
                <div v-else></div>
                <el-button type="primary" class="w-[100px]" v-if="list[showIndex]?.execute == 4"
                  @click="handClick">确认</el-button>
              </div>
            </el-form-item>
          </el-form>
        </div>

      </div>
    </div>

  </qyDialog>
</template>

<script setup name="User" lang="jsx">
import { reactive, ref, computed, onMounted, onUnmounted, nextTick, createApp } from 'vue'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import { useCol, useCreateInstance, useFormItem, useHeight } from '@qiyin/hooks'
import { addressParse, amountFormatter, timeFormat } from '@qiyin/utils'
import { CainiaoPrint, PinduoduoPrint } from './print/module'
import { DeliveryAPI, FlowAPI, S3API } from '@/api/__generated__'
import {
  refType,
  type,
  orderStatus,
  refundStatus,
  businessType,
  orderSource,
  deliveryType,
  flag,
  mark2
} from '../../list/jsonConfig.js'
import to from 'await-to-js'
import { ElButton, ElCheckbox, ElMessage, ElMessageBox, ElImageViewer } from 'element-plus'


const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  data: {
    type: Array,
    default: []
  },
  currentSelectExpress: {
    type: Object,
    default: {}
  },
  autoDelivery: {
    type: Boolean,
    default: false
  },
  regExp: {
    type: String,
    default: ''
  }
})
const list = ref([])
const list2 = ref([])
const showIndex = ref(0)
const confirmIndex = ref(0)
const localRemark = ref('')
const shipmentRemark = ref('')
const isPaused = ref(false)
const pendingIndex = ref(0)
const pendingOrders = ref([])
const textarea = ref()
const currentSelectExpress = ref()
const tableRef = ref()
const tableRef2 = ref()
const startLoading = ref(false)
const inputValue = ref('')
const imageViewerList = ref([])
const inputRef = ref(null)
const smqList = ref([])
const imgRef = ref(null)
const executeList = ref([
  { text: '待执行', type: 'info' },
  { text: '执行中', type: 'primary' },
  { text: '执行成功', type: 'success' },
  { text: '执行失败', type: 'danger' },
  { text: '待确认', type: 'warning' },
  { text: '跳过', type: 'warning' }
])
const textType = {
  1: '等待开始,点击 "开始创建" 执行打印',
  2: '正在打印,请等待',
  3: '检测有本地备注,直接点击 "确认" 打印或填写发货备注后打印',
  4: '检测到有集运仓标识,直接点击 "确认" 打印或跳过',
  5: '打印结束可点击 "开始创建" 打印剩余订单',
  6: '该订单有多版号或多款或多张设计图，请确认',
}
const textStatus = ref(1)
const emit = defineEmits(['add', 'close'])

function handleClosed() {
  emit('close')
}
const init = () => {
  window.previewImage = previewImage
  list.value = props.data
  currentSelectExpress.value = props.currentSelectExpress
  list.value.forEach((item) => {
    item.execute = 0
    item.localRemark = ''
    if (props.regExp.test(item?.receiverAddress)) {
      item.collection = true
      console.log(item.collection, 'collection')
    }
   
    item.selection.forEach((item2) => {
      if (item2.flowProductRemark) {
        let arr = item2.flowProductRemark.split('\n')
        let findIndex = arr.findIndex((item3) => item3.includes('本地备注:'))
        if (findIndex != -1) {
          let array = arr.slice(findIndex)
          item.localRemark = array.join('\n')
          item.localRemark = item.localRemark.slice(5)
          // 检测 flowProductRemark 是否包含 '[url:...]' 并转换为图片
          const urlRegex = /\[url:(https:\/\/[^,\]\s]+?)\]/g
          // 将 [url:...] 替换成真实 img 标签，ElImage 不能在字符串渲染中直接显示，需用 <img>
          item.localRemark = item.localRemark.replace(urlRegex, (match, url) => {
            // 增加懒加载、点击预览和样式
            return `<img src="${url}" loading="lazy" style="max-width: 120px; max-height: 120px; display:inline-block; margin:2px; vertical-align:middle; cursor: pointer;" onClick="window.previewImage('${url}')"/>`
          })
          console.log(item.localRemark, 'item.localRemark')
        }
        // arr.forEach((item3) => {
        //   if (item3.includes('本地备注:') && item3.slice(5).trim()) {
        //     item.localRemark += item3.slice(5) + '\n'
        //   }
        // })
      }
    })
  })

  tableRef.value.setCurrentRow(list.value[showIndex.value])
  selectFlowList()
  
}
const selectFlowList=()=>{
  if(list.value.length==0) return
  nextTick(() => {
    list.value[showIndex.value].selection.forEach((item) => {
      tableRef2.value.toggleRowSelection(item,true)
    })
    
  })
}

function previewImage(url, autoCloseMs = null) {
  const urls = [url]
  const container = document.createElement('div')
  document.body.appendChild(container)
  document.body.style.overflow = 'hidden'
  let timer = null

  const app = createApp({
    setup() {
      function handleClose() {
        document.body.style.overflow = ''
        app.unmount()
        if (container.parentNode) {
          container.parentNode.removeChild(container)
        }
        if (timer) {
          clearTimeout(timer)
        }
      }
      if (typeof autoCloseMs === 'number' && autoCloseMs > 0) {
        timer = setTimeout(handleClose, autoCloseMs)
      }
      return () =>
        h(ElImageViewer, {
          urlList: urls,
          onClose: handleClose,
          teleport: 'body'
        })
    }
  })
  app.mount(container)
}


const rowClick = (val) => {
  if (startLoading.value) return
  showIndex.value = list.value.findIndex((i) => i.refOid === val.refOid)
  localRemark.value = val.localRemark
  tableRef.value.setCurrentRow(val)
  selectFlowList()
}

const handleEnter = async (e) => {
  if (e.key !== 'Enter') return
  if (!isPaused.value) return
  e.preventDefault()
  console.log('enter')
  textarea.value.blur()
  if (list.value[confirmIndex.value].shipmentRemark?.trim()) {
    await saveShipmentRemark(list.value[confirmIndex.value])
  }

  continuePrint()
}
const saveShipmentRemark = async (val) => {
  const [err, ers] = await to(
    FlowAPI.setFlowDeliverRemark({
      shippingRemark: val.shipmentRemark,
      flowNos: val.selection.map((i) => i.flowProduceNo)
    })
  )
}
const handClick = async () => {
  if (!isPaused.value) return
  textarea.value.blur()
  if (list.value[confirmIndex.value].shipmentRemark?.trim()) {
    await saveShipmentRemark(list.value[confirmIndex.value])
  }

  continuePrint()
}
const skipOrder = () => {
  if (!isPaused.value) return
  textarea.value.blur()
  list.value[confirmIndex.value].execute = 5
  continuePrint()
}
onMounted(() => {
  window.addEventListener('keydown', handleEnter)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleEnter)
})

function getPrinter() {
  const cainiaoPrinter = new CainiaoPrint()
  const pddPrinter = new PinduoduoPrint()
    ;[cainiaoPrinter, pddPrinter].forEach((plugin) => {
      plugin.addEventListener('connect_error', () => {
        ElMessage.error('打印机连接失败')
      })
    })
  const currentPrinter =
    props.currentSelectExpress.ewPlatformType === 'PDD'
      ? pddPrinter
      : cainiaoPrinter

  return currentPrinter
}
function handleSelectPrinter() {
  if (!currentSelectExpress.value) return ElMessage.warning('请先选择快递')

  const currentPrinter = getPrinter()

  currentPrinter.getPrinters()
}

async function getElectronicBill(orders) {
  const body = {
    cpCode: currentSelectExpress.value.code,
    cpName: currentSelectExpress.value.name,
    platForm: currentSelectExpress.value.ewPlatformType,
    packages: orders.map((order) => {
      return {
        posCode: order.posCode,
        refOid: order.refOid,
        items: list.value[confirmIndex.value].selection.map((flow) => ({
          itemId: flow.itemId,
          num: flow.productRealNum,
          name: flow.flowProductName,
          flowNo: flow.flowProduceNo
        }))
      }
    })
  }

  const [err, res] = await to(DeliveryAPI.getElectronicBill(body))
  if (!err) {
    return res
  }
  throw err
}

function getLocalRemarkFromOrder(order) {
  let str = ''
  order?.produceFlowList?.forEach((item2) => {
    if (item2.flowProductRemark) {
      const arr = item2.flowProductRemark.split('\n')
      arr.forEach((item3) => {
        if (item3.includes('本地备注：') && item3.slice(5).trim()) {
          str += item3.slice(5) + '\n'
        }
      })
    }
  })
  return str
}

const runPrint = async (orders, startIndex = 0) => {
  const currentPrinter = getPrinter()
  console.log(currentPrinter)
  for (let i = startIndex; i < orders.length; i++) {
    const order = orders[i]
    if (order.execute == 2 || order.execute == 5 || order.execute == 3) {
      continue
    }
    
    confirmIndex.value = i
    showIndex.value = i
    shipmentRemark.value = ''
    localRemark.value = order.localRemark

    tableRef.value.setCurrentRow(order)
    selectFlowList()
    if (order.localRemark.trim() || order.collection || order.typesetNoFlag) {
      if (order.not) {
        textStatus.value = 6

      } else {
        textStatus.value = order.collection ? 4 : 3
      }

      if (order.execute != 4) {
        nextTick(() => {
          textarea.value.focus()

        })

        pendingOrders.value = orders
        pendingIndex.value = i
        isPaused.value = true
        order.execute = 4
        return
      }
    } else {
      if (order.shipmentRemark?.trim()) {
        await saveShipmentRemark(list.value[confirmIndex.value])
      }
    }

    order.execute = 1
    const [err, res] = await to(getElectronicBill([order]))
    if (err) {
      ElMessage.error(`${order.refOid}获取电子面单失败`)
      order.execute = 3
      continue
    }
    const [err1, res1] = await to(
      DeliveryAPI.getWaybillPrintData([res.data.trackingNo])
    )
    if (err1) {
      order.execute = 3
      ElMessage.error(`${order.refOid}获取打印数据失败`)
      continue
    }

    const [err2] = await to(
      currentPrinter.print(res1.data, currentSelectExpress.value.templateUrl)
    )
    if (err2) {
      order.execute = 3
      ElMessage.error(`${order.refOid}打印失败: ${err2.message}`)
      continue
    }
    if (props.autoDelivery && !order.not) {
      const [err3, res3] = await to(
        DeliveryAPI.sendBatchOrder([res.data.trackingNo])
      )
      if (err3) {
        ElMessage.error(`${order.refOid}发货失败: ${err3.message}`)
        return
      }
    }

    order.execute = 2
    if (order.not) {
      smqList.value.push(order)
    }
  }

  if (orders.filter((i) => i.execute == 0).length == 0) {
    startLoading.value = false
  }

  isPaused.value = false

  pendingOrders.value = []
  textStatus.value = 5
  list.value.forEach((item) => {
    if (item.execute == 5) {
      item.execute = 0
    }
  })
  if (list.value.filter((i) => i.not).length == 0) {
    ElMessageBox.confirm(
      `已全部执行完毕，是否关闭`,
      '执行结束',

      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
      .then(() => {
        emit('add')
      })
      .catch(() => {

      })
  } else {
    inputRef.value.focus()
  }
}

const startPrint = async () => {
  const currentPrinter = getPrinter()
  if (!currentPrinter.printer) {
    handleSelectPrinter()
    return ElMessage.error('打印组件链接异常')
  }
  if (list.value.filter((i) => i.execute == 0).length == 0) {
    return ElMessage.error('无可执行的订单')
  }
  textStatus.value = 2
  isPaused.value = false
  pendingOrders.value = []
  pendingIndex.value = 0
  startLoading.value = true
  await runPrint(list.value, 0)
}

const continuePrint = async () => {
  if (!isPaused.value || !pendingOrders.value.length) return
  isPaused.value = false
  console.log('continuePrint')
  textStatus.value = 2
  await runPrint(pendingOrders.value, pendingIndex.value)
}
const selectChange = (val, row) => {
  const findIndex = list.value[showIndex.value].selection.findIndex((i) => i.flowProduceNo === row.flowProduceNo)
  console.log(findIndex, 'findIndex')
  if (findIndex === -1) {
    list.value[showIndex.value].selection.push(row)
    tableRef2.value.toggleRowSelection(row, true)
  } else {
    list.value[showIndex.value].selection.splice(findIndex, 1)
    tableRef2.value.toggleRowSelection(row, false)
  }
}
const selectAllChange = (val) => {
  list.value[showIndex.value].selection = val
  if(val.length==0){
    tableRef2.value.clearSelection()
  }else{
   selectFlowList()
  }

}
const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      label: '店铺编码',
      prop: 'posCode',
      width: 120,
      fixed: 'left'
    },
    {
      label: 'S3单号',
      prop: 'refOid',
      width: 180
    },
    {
      label: '平台类型',
      prop: 'refType',
      width: 100,
      render(h, { row }) {
        return (
          <div>
            {
              refType.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.refType]
            }
          </div>
        )
      }
    },
    {
      label: '订单类型',
      prop: 'type',
      width: 100,
      render(h, { row }) {
        return (
          <div>
            {
              type.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.type]
            }
          </div>
        )
      }
    },
    {
      label: '订单状态',
      prop: 'status',
      width: 120,
      render(h, { row }) {
        return (
          <div>
            {
              orderStatus.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.orderStatus]
            }
          </div>
        )
      }
    },
    {
      label: '下单时间',
      prop: 'orderTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '修改时间',
      prop: 'modifyTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '支付时间',
      prop: 'payTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '发货时间',
      formatter: timeFormat,
      prop: 'shippingTime',
      width: 160
    },
    {
      label: '完成时间',
      formatter: timeFormat,
      prop: 'finishTime',
      width: 160
    },
    {
      label: '创建时间',
      formatter: timeFormat,
      prop: 'createTime',
      width: 160
    },
    {
      label: '预计发货时间',
      formatter: timeFormat,
      prop: 'deliveryTime',
      width: 160
    },
    {
      label: '最晚发货时间',
      formatter: timeFormat,
      prop: 'latestDeliveryTime',
      width: 160
    },
    {
      label: '收件人地址',
      prop: 'receiverCountry',
      width: 140,
      render(h, { row }) {
        return (
          <div>
            {row.receiverCountry +
              row.receiverState +
              row.receiverCity +
              row.receiverDistrict +
              row.receiverTown}
          </div>
        )
      }
    },
    {
      label: '售后状态',
      prop: 'refundStatus',
      width: 100,
      render(h, { row }) {
        return (
          <div>
            {
              refundStatus.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.refundStatus]
            }
          </div>
        )
      }
    },
    {
      label: '订单旗帜',
      prop: 'flag',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              flag.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.flag]
            }
          </div>
        )
      }
    },
    {
      label: '卖家备注',
      prop: 'sellerMemo',
      width: 160,
      copy: true
    },
    {
      label: '买家备注',
      prop: 'buyerMemo',
      width: 160,
      copy: true
    },
    {
      label: '卖家昵称',
      prop: 'openSellerNick',
      width: 160
    },
    {
      label: '买家昵称',
      prop: 'openBuyerNick',
      width: 160
    },
    // {
    //   label: '平台买家ID',
    //   prop: 'openBuyerId',
    //   width: 160
    // },
    {
      label: '物流公司编码',
      prop: 'logisticsPartnerCode',
      width: 160
    },
    {
      label: '物流单号',
      prop: 'logisticsOrderNo',
      width: 160
    },
    {
      label: '平台仓库编码',
      prop: 'refWhsCode',
      width: 160
    },
    {
      label: '交易类型',
      prop: 'businessType',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              businessType.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.businessType]
            }
          </div>
        )
      }
    },
    {
      label: '订单来源',
      prop: 'orderSource',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              orderSource.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.orderSource]
            }
          </div>
        )
      }
    },
    {
      label: '发货方式',
      prop: 'deliveryType',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              deliveryType.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.deliveryType]
            }
          </div>
        )
      }
    },
    {
      label: '集运类型',
      prop: 'consolidateType',
      width: 160
    },
    {
      label: '平台服务费',
      prop: 'platServiceFee',
      formatter: (r, c, v) => amountFormatter(v / 100),
      width: 160
    },
    {
      label: '订单标记',
      prop: 'mark2',
      width: 160,
      render(h, { row }) {
        return (
          <div>
            {
              mark2.reduce(function (obj, item) {
                obj[item.value] = item.label
                return obj
              }, {})[row.mark2]
            }
          </div>
        )
      }
    },
    {
      label: '执行状态',
      prop: 'execute',
      fixed: 'right',
      width: 120,
      render(h, { row }) {
        return (
          <elTag type={executeList.value[row.execute].type}>
            {executeList.value[row.execute].text}
          </elTag>
        )
      }
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'CreateExpressOrderDialogTable'
  }
)

const { cols: DadanCols } = useCol(
  [
    {
      type: 'setup',
      fixed: 'left'
    },
    {
      type: 'selection',
      fixed: 'left'
    },
    {
      label: '三方订单号',
      prop: 'systemOrderNoInfo',
      fixed: 'left',
      width: 220,
      copy: true
    },

    {
      label: '生产大单号',
      prop: 'flowProduceNo',
      width: 140
    },
    {
      label: '设计图',
      width: 120,

      render(h, { row }) {
        // 使用jsx格式，保证表格render的写法符合jsx语法规范
        // 设计图支持多个图片时渲染，每个图片包在el-popover中
        // 注意：此处示例假定图片状态和水印参数已经定义好，示例代码需结合实际变量名调整
        return row.designImage.map((src, index) => (
          <el-popover
            trigger="hover"
            width={750}
            placement="right"

            popper-class="max-h-[95vh] overflow-auto overflow-x-hidden !text-center"
          >
            {{
              reference: () => (
                <div
                  class="cursor-pointer flex"

                >
                  <img
                    src={src}

                    class="bg-gray-100 text-center imgRef"
                    style="max-width: 120px; max-height: 120px; display:inline-block; margin:2px; vertical-align:middle; cursor: pointer;"
                  />
                </div>
              ),
              default: () =>
              (

                <img
                  class="h-[60vh] w-[400px] object-scale-down"
                  ref="imageRef"
                  src={src}
                  onClick={() => previewImage?.(src)}
                />

              )
            }}
          </el-popover>
        ))
      }


    },
    {
      label: '大版号',
      prop: 'typesetNo',
      width: 150,
      copy: true
    },
    {
      label: '货品名称[详情]',
      width: 160,
      prop: 'flowProductName'
    },
    {
      label: '创建时间',
      prop: 'createTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '计划完成时间',
      prop: 'orderPlanCompleteTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '订单数量',
      width: 80,
      align: 'center',
      prop: 'productRealNum'
    },
    {
      label: '货品分类',
      width: 80,
      prop: 'flowProductCate'
    },
    {
      label: '货品属性',
      width: 200,
      prop: 'productSimpleInfo'
    },
    {
      label: '货品材质',
      width: 200,
      prop: 'productSimpleMaterial'
    },
    {
      label: '货品工艺',
      width: 200,
      prop: 'productSimpleCraft'
    },
    {
      label: '货品编码',
      width: 120,
      prop: 'flowProductCode'
    },
    {
      label: '订单备注',
      width: 200,
      prop: 'flowProductRemark'
    },
    {
      label: '美工',
      prop: 'designList.designerName',
      render(h, { row }) {
        return (row.designList ?? []).map((i) => i.designerName).join(',')
      }
    },

    {
      label: '客服',
      prop: 'flowCreateUserName',
      type: 'profile',
      profiles: ({ row }) => [
        {
          label: row.flowCreateUserName,
          value: row.flowCreateUser
        }
      ]
    },
    {
      label: '最新进度',
      width: 200,
      prop: 'flowLastestProgressInfo'
    },
    {
      label: '最新更新时间',
      prop: 'flowLastestProgressTime',
      formatter: timeFormat,
      width: 180
    },
    {
      label: '生产最新备注',
      prop: 'orderExtra.flowRemark',
      width: 180
    },
    {
      label: '店铺',
      prop: 'flowStoreName'
    },
    {
      label: '客户旺旺',
      prop: 'flowTbName'
    },
    {
      label: '跟单人员',
      prop: 'thirdUserName'
    },
    {
      label: '收件人',
      prop: 'flowRecvName'
    },
    {
      label: '收件人电话',
      prop: 'flowRecvPhone'
    },
    {
      label: '地址',
      prop: 'flowRecvAddress'
    },
    {
      label: '详细地址',
      prop: 'flowRecvArea',
      width: 380
    },
    {
      label: '定稿时间',
      prop: 'orderDesignedTime',
      formatter: timeFormat,
      width: 180
    },
   
  ],
  {
    showOverflowTooltip: true,
    width: 140,
    id: 'CreatExpressOrderDadanDialogTable'
  }
)

const handleInputChange = async (val) => {
  if (val.trim() == '') return ElMessage.error('订单号不能为空')
  const [err, res] = await to(S3API.getS3OrderFlowList({
    page: 1,
    pageSize: 10,
    refOid: val
  }))
  if (!err) {
    if (res.data.records.length == 0) {
      ElMessage.error('未找到订单')
      inputValue.value = ''
      return
    }
    // 检查list.value与smqList.value是否有重复项（以refOid作为唯一依据）
    const existingRefOids = new Set(smqList.value.map(item => item.refOid))
    const duplicateList = res.data.records.filter(item => existingRefOids.has(item.refOid))
    if (duplicateList.length > 0) {
      ElMessageBox.confirm(`该订单号之前已使用扫码枪打印过物流单，订单号为:${duplicateList.map(item => item.refOid).join(',')},是否继续打印`, '提示', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        list.value = res.data.records
        smqData()
      }).catch(() => {
        inputValue.value = ''
        inputRef.value.focus()
      })

    } else {
      list.value = res.data.records
      smqData()
    }



  }


}
const smqData = async () => {
  list.value.forEach((item) => {
    item.execute = 0
    item.localRemark = ''
    item.not = true
    item.selection = [...item.produceFlowList]
    if (props.regExp.test(item?.receiverAddress)) {
      item.collection = true
      console.log(item.collection, 'collection')
    }
    item.typesetNoList = []
    item.selection.forEach((item2) => {
      item.typesetNoList.push(item2.typesetNo)
      if (item2.flowProductRemark) {
        let arr = item2.flowProductRemark.split('\n')
        let findIndex = arr.findIndex((item3) => item3.includes('本地备注:'))

        if (findIndex != -1) {
          let array = arr.slice(findIndex)
          item.localRemark = array.join('\n')
          item.localRemark = item.localRemark.slice(5)
          // 检测 flowProductRemark 是否包含 '[url:...]' 并转换为图片
          const urlRegex = /\[url:(https:\/\/[^,\]\s]+?)\]/g
          // 将 [url:...] 替换成真实 img 标签，ElImage 不能在字符串渲染中直接显示，需用 <img>
          item.localRemark = item.localRemark.replace(urlRegex, (match, url) => {
            // 增加懒加载、点击预览和样式
            return `<img src="${url}" loading="lazy" style="max-width: 120px; max-height: 120px; display:inline-block; margin:2px; vertical-align:middle; cursor: pointer;" onClick="window.previewImage('${url}')"/>`
          })
          console.log(item.localRemark, 'item.localRemark')
        }
        // arr.forEach((item3) => {
        //   if (item3.includes('本地备注:') && item3.slice(5).trim()) {
        //     item.localRemark += item3.slice(5) + '\n'
        //   }
        // })
      }
    })
    let imgIndex = item.selection.findIndex((i) => i.designImage?.length > 1)
    if (item.selection.length > 1 || imgIndex != -1) {
      item.typesetNoFlag = true
    }

  })

  let url = ''
  list.value[0].selection.forEach((item2) => {
    if (item2.designImage?.length) {
      url = item2.designImage[0]
    }
  })
  nextTick(() => {

    document.querySelectorAll('.imgRef').forEach((item, index) => {
      if (index == 0) {
        console.log(item, 'imgRef')
        var mouseEnterEvent = new MouseEvent('mouseenter', {
          'view': window,
          'bubbles': true,
          'cancelable': true
        });
        item.dispatchEvent(mouseEnterEvent);
        var mouseLeaveEvent = new MouseEvent('mouseleave', {
          'view': window,
          'bubbles': true,
          'cancelable': true
        });
        setTimeout(() => {
          item.dispatchEvent(mouseLeaveEvent);
        }, 2000)
      }

    })

  })
  showIndex.value = 0
  tableRef.value.setCurrentRow(list.value[showIndex.value])
  selectFlowList()
  startPrint()
  inputValue.value = ''
}

</script>

<style scoped>
.submit-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.submit-toolbar {
  display: flex;
  align-items: center;
  /* justify-content: flex-start; */
}

.submit-body {
  display: flex;
  gap: 16px;
}

.panel {
  background: #fff;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  padding: 12px;
}

.left-panel {
  width: 35%;
}

.right-panel {
  width: 65%;
}

.remark-form {
  margin-top: 12px;
}

.remark-box {
  min-height: 80px;
  padding: 8px 12px;
  background: #f8fafc;
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
