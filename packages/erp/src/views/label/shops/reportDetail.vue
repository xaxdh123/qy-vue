<template>
  <div>
    <div>
      <div class="flex justify-end mb-2">
        <div v-if="!props.isTOrd">
          <el-button @click="setExpansion(true)">展开</el-button>
          <el-button @click="setExpansion(false)">折叠</el-button>
        </div>
        <div v-else>
          <el-button
            type="primary"
            :loading="calcCostLoading"
            plain
            :disabled="!selection.length"
            @click="calcCost"
            v-hasPermi="['erp:orderCheck:quote']"
          >
            计算T单成本
          </el-button>
          <el-button
            type="primary"
            plain
            @click="markDialog = true"
            v-hasPermi="['erp:orderCheck:sign']"
          >
            订单标T
          </el-button>
          <el-button
            type="primary"
            plain
            @click="rebateAudit"
            v-hasPermi="['erp:orderCheck:check']"
          >
            审核
          </el-button>
          <el-button
            type="danger"
            plain
            @click="cancelMark()"
            v-hasPermi="['erp:orderCheck:unsign']"
          >
            取消标T
          </el-button>
          <el-button
            @click="setRebateOrder"
            v-hasPermi="['erp:orderCheck:rebate']"
          >
            导入到返现单
          </el-button>
          <el-button
            plain
            @click="autoRebateTOrder"
            type="primary"
            :loading="pullOrderLoading"
            v-hasPermi="['erp:orderCheck:batch']"
          >
            批量拉取T单
          </el-button>
        </div>
      </div>
      <div v-if="!props.isTOrd">
        <qy-table
          ref="tableRef"
          v-loading="loading"
          row-key="systemOrderId"
          :data="tableData"
          max-height="74vh"
          @selection-change="handleSelect"
          border
          :cell-style="columnStyle"
        >
          <el-table-column type="selection" width="38" />
          <el-table-column type="expand" fixed="left" width="38">
            <template #default="{ row }">
              <div class="px-4">
                <qy-table :data="row.orderProds" border>
                  <good-cols />
                </qy-table>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="id"
            fixed="left"
            :width="70"
            prop="systemOrderId"
          >
            <template #default="{ row }">
              <div
                class="text-blue-600 underline cursor-pointer"
                @click="getDetail(row.systemOrderId)"
              >
                {{ row.systemOrderId }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="三方id"
            fixed="left"
            :width="180"
            prop="thirdOrderNo"
            class="text-blue-600"
          >
            <template #default="{ row }">
              <div
                class="text-blue-600 underline cursor-pointer"
                @click="getDetail(row.systemOrderId)"
              >
                {{ row.thirdOrderNo }}
              </div>
            </template>
          </el-table-column>
          <cols />
        </qy-table>
      </div>
      <div v-else>
        <qy-table
          ref="tableRef"
          v-loading="loading"
          row-key="code"
          :data="tableData"
          max-height="74vh"
          @selection-change="handleSelect"
          border
          :cell-style="columnStyle"
        >
          <torderCols />
        </qy-table>
      </div>

      <Pagination
        v-show="total > 0"
        v-model:page="query.page"
        v-model:limit="query.pageSize"
        :total="total"
        @pagination="handleQuery"
      />
      <update-cost
        :open="!!orderProd"
        :order-prod="orderProd"
        @close="orderProd = null"
      />
      <mark-check
        :open="markDialog"
        @success="handleMarkSuccess"
        @close="markDialog = false"
      />
      <import-rebate-order
        :open="importRebateOrderDialog"
        :orders="orders"
        @success="handleImportSuccess"
        @close="importRebateOrderDialog = false"
        @close-order="unselectOrder"
      />
      <el-dialog
        v-if="orderProdT !== null"
        v-model="orderProdT"
        title="修改成本"
        @closed="orderProdT = null"
        width="550"
      >
        <el-form
          :model="orderProdT"
          label-width="auto"
          style="max-width: 450px"
        >
          <el-form-item label="修改成本">
            <el-input v-model="orderProdT.costAmount" />
          </el-form-item>
          <div class="text-right mt-2">
            <el-button
              type="primary"
              @click="submitChange"
              :disabled="loading"
              class="button"
              >提交
            </el-button>
          </div>
        </el-form>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="tsx">
import { ref, reactive, h, nextTick } from 'vue'
import { OrderAPI } from '@api/index'
import dayjs from 'dayjs'
import { timeFormat, amountFormat } from '@/utils/qiyin/table'
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'
import { useRequest } from 'vue-request'
import to from 'await-to-js'
import type { ErpSellingRebateOrder } from '@api/data-contracts'
import { ElMessage, ElButton, ElMessageBox } from 'element-plus'
import Pagination, { type PaginationEvent } from '@qiyin/components/Pagination'
import { ROUTE_NAME_ENUM } from '@/utils/qiyin/enum'
import { FLAG_TYPES, DIANSAN_STATUS, ORDER_STATUS } from '@/utils/d3/enum'
import { useRouter, useRoute } from 'vue-router'
import { amountFormatter, YYYYMMDD } from '@qiyin/utils'
import updateCost from '../diansanOrders/updateCost/index.vue'
import importRebateOrder from '../../rebate/orderCheck/importRebateOrder.vue'
import markCheck from '../../rebate/orderCheck/markIncCheck.vue'

const pullOrderLoading = ref(false)
const importRebateOrderDialog = ref(false)
const calcCostLoading = ref(false)
const orders = ref<ErpSellingRebateOrder[]>([])
const markDialog = ref(false)
const orderProdT = ref(null)
const props = defineProps(['start', 'end', 'shopName', 'isTOrd'])
const tableRef = ref(null)
const orderProd = ref()
const selection = ref([])
const queryModel = reactive([
  {
    label: '三方订单id',
    key: 'thirdOrderNo',
    type: 'string'
  },
  {
    label: '店铺名称',
    key: 'storeName',
    type: 'string'
  },
  {
    label: '客户网名',
    key: 'openBuyerNick',
    type: 'string'
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    props: {
      type: 'datetimerange'
    }
  },
  // {
  //   label: '订单完成状态',
  //   key: 'orderComplete',
  //   type: 'number'
  // },
  {
    type: 'select',
    key: 'orderComplete',
    label: '订单完成状态',
    options: Object.entries(DIANSAN_STATUS).map((status) => ({
      label: status[1],
      value: status[1] === '未完成' ? 0 : 1
    }))
  }
])

const { run, loading } = useRequest(
  props.isTOrd ? OrderAPI.getRebateOrder : OrderAPI.getOrderList
)

const router = useRouter()
const route = useRoute()

const { cols } = useCol(
  [
    // { prop: 'thirdOrderNo', fixed: true, width: 180, label: '三方订单id' },
    { prop: 'classify', label: '货品分类' },
    { prop: 'markAndFlag', width: 120, label: '标志' },
    { prop: 'thirdPlatform', label: '平台' },
    { prop: 'storeName', width: 150, label: '店铺名称' },
    { prop: 'thirdUserNick', width: 120, label: '业务员旺旺名' },
    { prop: 'logisticsName', label: '物流' },
    { prop: 'logisticsOrderNo', label: '物流单号' },
    {
      prop: 'totalPay',
      align: 'center',
      width: 100,
      formatter: (a, b, value) => amountFormatter(value / 100),
      label: '付款金额'
    },
    {
      prop: 'orderFormula',
      width: 110,
      label: '利润公式'
    },
    { prop: 'refFullArea', width: 160, label: '平台省市区/县' },
    { prop: 'receiverAddress', width: 180, label: '详细地址' },
    { prop: 'receiverName', width: 110, label: '收件人姓名' },
    { prop: 'receiverMobile', width: 100, label: '手机' },
    { prop: 'openBuyerNick', width: 100, label: '客户网名' },
    { prop: 'payType', label: '支付方式' },
    { prop: 'serialNo', width: 250, label: '支付单号' },
    { prop: 'postFee', formatter: amountFormat, label: '邮费' },
    { prop: 'totalSellPrice', formatter: amountFormat, label: '售价合计' },
    {
      prop: 'totalFee',
      formatter: amountFormat,
      width: 110,
      label: '订单应收金额'
    },
    {
      prop: 'createTime',
      formatter: timeFormat,
      width: 160,
      label: '创建时间'
    },
    { prop: 'auditName', width: 100, label: '客审操作人' },
    { prop: 'auditTime', formatter: timeFormat, width: 160, label: '客审时间' },
    { prop: 'finAuditName', width: 100, label: '财审操作人' },
    {
      prop: 'finAuditTime',
      formatter: timeFormat,
      width: 160,
      label: '财审时间'
    },
    { prop: 'designNames', label: '设计师' },
    { prop: 'manuscriptType', label: '稿件类型' },
    {
      prop: 'latestDeliveryTime',
      formatter: timeFormat,
      width: 160,
      label: '承诺发货时间'
    },
    { prop: 'sellerMemo', label: '客服备注' },
    { prop: 'buyerMemo', label: '买家留言' },
    { prop: 'remark', label: '本地备注' },
    {
      prop: 'orderComplete',
      width: 110,
      label: '订单完成状态',
      render(h, { row }) {
        return h('span', row.orderComplete ? '已完成' : '未完成')
      }
    },
    {
      prop: 'orderProfit',
      width: 90,
      fixed: 'right',
      label: '订单利润',
      render(h, { row }) {
        return (
          <span class="font-bold text-red-500">
            {amountFormatter(row.orderProfit / 100)}
          </span>
        )
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const { cols: goodCols } = useCol(
  [
    {
      label: '商品图片',

      prop: 'thirdLineProdImg',
      type: 'image'
    },
    {
      label: '商品编码',
      prop: 'thirdLineProdCode'
    },
    {
      label: '商品名称',
      prop: 'thirdLineProdName'
    },
    {
      label: '商品属性',
      prop: 'thirdLineProdProp',
      width: 500,
      render(h, { row }) {
        const prop = JSON.parse(row.thirdLineProdProp)
        return (
          <div class="grid grid-cols-2">
            {prop.cusProps
              ? Object.entries(prop.cusProps).map(([propName, propValue]) => {
                  return (
                    <div class="flex">
                      <div class="font-bold mr-2">{propName}:</div>
                      <div class="text-red-500">
                        {Array.isArray(propValue)
                          ? propValue.join(',')
                          : propValue}
                      </div>
                    </div>
                  )
                })
              : null}
          </div>
        )
      }
    },
    {
      label: 'SPU',
      prop: 'thirdLineProdSpuName'
    },
    {
      label: '数量',
      prop: 'thirdLineProdNum'
    },
    {
      label: '支付金额',
      prop: 'thirdLineProdPayed',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '成本',
      prop: 'customCostAmount',
      formatter: (r, c, v) => amountFormatter(v / 100)
    },
    {
      label: '操作',
      fixed: 'right',
      render(h, { row }) {
        return (
          <div>
            <el-button
              type="primary"
              link
              onClick={() => quotate([row.systemOrderLineId])}
            >
              报价
            </el-button>
            <el-button
              type="primary"
              link
              onClick={() => (orderProd.value = row)}
            >
              修改成本
            </el-button>
          </div>
        )
      }
    }
  ],
  {
    width: 140
  }
)

function markRender(r: typeof h, { row }: { row: ErpSellingRebateOrder }) {
  return r(
    'div',
    {
      class: 'flex space-x-0.5'
    },
    row.shopMark?.split(',').map((mark) => {
      const str = mark.replaceAll('"', '')
      return r(
        'div',
        {
          class:
            'flex select-none items-center justify-center text-orange-500 border border-solid border-[1px] w-[18px] h-[18px]'
        },
        str
      )
    })
  )
}

const { cols: torderCols } = useCol(
  [
    { type: 'selection', fixed: 'left', width: 40 },
    { label: '系统订单号', prop: 'code', fixed: 'left', width: 175 },
    {
      label: '订单状态',
      prop: 'orderStatus',
      fixed: 'left',
      width: 80,
      render(h, { row }) {
        return (
          <div class="flex items-center">
            {/* <div
              class={clsx([
                'w-[5px] h-[5px] rounded-full mr-1.5',
                [
                  ORDER_STATUS.SALE_AUDIT,
                  ORDER_STATUS.SALE_SUCCESS,
                  ORDER_STATUS.SALE_OUTBOUND
                ].includes(row.orderStatus as ORDER_STATUS)
                  ? 'bg-green-400'
                  : 'bg-red-400'
              ])}
            ></div> */}
            <span>{row.orderStatus}</span>
          </div>
        )
      }
    },
    {
      label: '关键词',
      prop: 'incrementKey',
      width: 160,
      render(h, { row }) {
        return <div class="font-extrabold">{row.incrementKey}</div>
      }
    },

    {
      label: '店铺',
      prop: 'storeName',
      width: 160,
      render(h, { row }) {
        return (
          <RouterLink
            class="text-primary underline"
            to={{
              name: 'ShopDetail',
              query: {
                id: row.storeId
              }
            }}
          >
            {row.storeName}
          </RouterLink>
        )
      }
    },
    { label: '客户网名', prop: 'openBuyerNick', width: 160 },
    { label: '礼品', prop: 'outerId', width: 160 },
    {
      label: '系统标志',
      prop: 'shopMark',
      width: 80,
      render: markRender
    },
    { label: '订单id', prop: 'orderId', width: 90 },
    { label: 'T单服务商编号', prop: 'incrementCode', width: 120 },
    { label: 'T单服务商', prop: 'merchantName', width: 160 },
    { label: '稿件类型', prop: 'manuscriptType' },
    {
      label: '旗帜',
      prop: 'shopFlag',
      width: 90,
      render(h, { row }) {
        return h(
          'span',
          row.shopFlag && row.shopFlag !== FLAG_TYPES.NONE
            ? FLAG_TYPES[row.shopFlag as keyof typeof FLAG_TYPES]
            : '无'
        )
      }
    },
    { label: '微信账号', prop: 'weChatNum' },
    { label: '礼品数量', prop: 'num', width: 120 },
    { label: '登记人', prop: 'incOpName', width: 120 },
    { label: '平台spu编码', prop: 'refSpuIds' },
    { label: '返款状态', prop: 'orderRefundStatus' },
    { label: '返款人', prop: 'finishByName', width: 120 },
    { label: '返款时间', prop: 'rebateTime' },
    { label: '姓名', prop: 'storeName', width: 120 },
    { label: '手机', prop: 'receiverMobile', width: 120 },
    { label: '省市区/县', prop: 'receiverAreaName' },
    { label: '详细地址', prop: 'receiverAddress' },
    { label: '物流', prop: 'logisticsPartnerName' },
    { label: '物流单号', prop: 'logisticsOrderNo' },
    { label: '支付方式', prop: 'payType' },
    { label: '支付单号', prop: 'serialNo' },
    {
      label: '承诺发货时间',
      prop: 'latestDeliveryTime',
      formatter: timeFormat
    },
    { label: '订单来源', prop: 'orderSourceName' },
    { label: '客服备注', prop: 'sellerMemo' },
    { label: '买家留言', prop: 'buyerMemo' },
    {
      label: '佣金',
      prop: 'commission',
      width: 60,
      formatter: (r, c, v) => amountFormat(r, c, v / 100)
    },
    {
      label: '成本',
      prop: 'costAmount',
      width: 60,
      formatter: (r, c, v) => amountFormat(r, c, v / 100),
      fixed: 'right'
    },
    {
      label: '付款金额',
      prop: 'amount',
      width: 80,
      formatter: (r, c, v) => amountFormat(r, c, v / 100),
      fixed: 'right'
    },
    {
      label: '付款时间',
      prop: 'payTime',
      formatter: timeFormat,
      width: 160
    },
    {
      label: '操作',
      fixed: 'right',
      render(h, { row }) {
        return (
          <div>
            <el-button
              type="primary"
              link
              onClick={() => {
                orderProdT.value = JSON.parse(JSON.stringify(row))
                orderProdT.value.costAmount = amountFormatter(
                  orderProdT.value.costAmount / 100
                )
              }}
            >
              修改成本
            </el-button>
          </div>
        )
      }
    }
  ],
  { showOverflowTooltip: true, width: 200 }
)

const query = reactive({
  createStartTime: props.start,
  createEndTime: props.end,
  storeName: props.shopName,
  page: 1,
  pageSize: 20
})
const tableData = ref([])
const total = ref(0)

async function handleQuery(pagination?: PaginationEvent) {
  query.page = pagination?.page || query.page
  const res = await run({
    ...query,
    createTime: ''
  })
  tableData.value = res.data.records
  total.value = res.data.total
}

function handleMarkSuccess() {
  handleQuery()
  markDialog.value = false
}

function unselectOrder(code) {
  const order = orders.value.find((order) => order.code === code)
  if (order) {
    tableRef.value?.toggleRowSelection(order, false)
  }
}

function handleImportSuccess() {
  handleQuery()
  importRebateOrderDialog.value = false
}

async function rebateAudit() {
  if (!tableRef.value) return
  const selection = tableRef.value.getSelectionRows()
  if (!selection.length) {
    return ElMessage.warning('请先选中要审核的单号')
  }
  ElMessageBox.confirm('确认要将审核通过选中订单吗？', 'Warning', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    title: '导入返现单',
    type: 'warning',
    async beforeClose(action, instance, done) {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '审核中...'
        const [err, res] = await to(
          OrderAPI.rebateAudit(
            selection.map((order: any) => ({ id: order.orderId }))
          )
        )
        if (!err) {
          done()
        }
        instance.confirmButtonLoading = false
      } else {
        done()
      }
    }
  }).then(async () => {
    ElMessage({
      type: 'success',
      message: '审核成功'
    })
  })
}

async function cancelMark() {
  const orders = tableRef.value?.getSelectionRows()
  if (!orders.length) return ElMessage.error('请先选中订单')
  ElMessageBox.confirm('确认取消标T吗？', 'Warning', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    title: '取消标T',
    type: 'warning',
    async beforeClose(action, instance, done) {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '取消中...'
        const [err, res] = await to(
          OrderAPI.cancelIncrement(
            orders.map((order: any) => ({
              code: order.code,
              id: order.id
            }))
          )
        )
        if (!err) {
          done()
          handleQuery()
        }
        instance.confirmButtonLoading = false
      } else {
        done()
      }
    }
  }).then(async () => {
    ElMessage({
      type: 'success',
      message: '取消标T成功'
    })
  })
}

async function autoRebateTOrder() {
  const selection = tableRef.value.getSelectionRows() as ErpSellingRebateOrder[]
  ElMessageBox.confirm(
    `如果未选中T单，系统将自动拉取24小时内的T单，否则拉取所有选中订单。
    \n是否开始拉取？`,
    '拉取提示',
    {
      confirmButtonText: '开始拉取',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(async () => {
      pullOrderLoading.value = true
      const [err, res] = await to(
        OrderAPI.getDsRebateOrderV2(selection.map((order) => order.code))
      )
      if (!err) {
        ElMessage.success(res.msg)
        handleQuery()
      }
      pullOrderLoading.value = false
    })
    .catch(() => {})
}

async function setRebateOrder() {
  if (!tableRef.value) return
  const selection = tableRef.value.getSelectionRows()
  if (!selection.length) {
    return ElMessage.warning('请先选中要导入的单号')
  }
  importRebateOrderDialog.value = true
}

async function calcCost() {
  calcCostLoading.value = true
  const ids = selection.value.map((item) => item.orderId).flat(1)
  const [err, res] = await to(OrderAPI.quoteCostAmount(ids))
  if (!err) {
    ElMessage.success(`成功计算成本`)
  }
  // tableRef.value.clearSelection()
  calcCostLoading.value = false
}

async function submitChange() {
  orderProdT.value.costAmount = Math.round(orderProdT.value.costAmount * 100)
  const res = await OrderAPI.updateRebateAmount(orderProdT.value)
  if (res.code === 200) {
    ElMessage.success('修改成功')
    orderProdT.value = null
    handleQuery()
  }
}

function handleSelect(select) {
  selection.value = select
}

function setExpansion(status) {
  tableData.value.forEach((row) => {
    tableRef.value.toggleRowExpansion(row, status)
  })
}

function getDetail(id) {
  router.push({
    name: 'LabelD3OrderDetail',
    query: { systemOrderId: id }
  })
}

function quotateSelect() {
  const ids = selection.value
    .map((item) => {
      return item.orderProds.map((j) => j.systemOrderLineId)
    })
    .flat(1)
  quotate(ids)
}

async function quotate(ids) {
  const [err, res] = await to(OrderAPI.quoteMatchByProd(ids))
  if (!err) {
    ElMessage.success(`${res.data}条数据成功报价`)
    handleQuery()
  }
}

// async function syncAll() {
//   syncLoading.value = true
//   const [err, res] = await to(OrderAPI.syncBoxOrder())
//   if (!err) {
//     handleQuery()
//     ElMessage.success('同步成功')
//   }
//   syncLoading.value = false
// }

// function deleteList() {
//   ElMessageBox.confirm('确定批量删除选中的订单吗?', '批量删除', {
//     confirmButtonText: '确认',
//     cancelButtonText: '取消',
//     type: 'warning'
//   }).then(async () => {
//     loading.value = true
//     await deleteOrders(selection.value)
//     loading.value = false
//   })
// }

function columnStyle(col) {
  var bg = '#ffffff'
  if ([3, 7, 11, 12, 35].indexOf(col.columnIndex) !== -1) bg = '#f1f6ff'
  return {
    backgroundColor: bg
  }
}
function init() {
  if (route.query?.created) {
    let start = new Date()
    let end = new Date()
    end.setDate(start.getDate() - 30)
    delete route.query?.created
  }
}

init()
handleQuery()
</script>
