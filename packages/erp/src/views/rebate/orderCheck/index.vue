<template>
  <div>
    <div v-compute>
      <el-form label-position="top" size="small">
        <div class="flex flex-wrap">
          <form-items class="mr-2" @keydown.enter="handleFilter()" />
        </div>
      </el-form>
    </div>
    <div v-compute class="text-right mb-2">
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
      <el-button @click="setRebateOrder" v-hasPermi="['erp:orderCheck:rebate']">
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
    <wrapper>
      <qy-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        row-key="code"
        :data="orders"
        height="100%"
        @selection-change="handleSelect"
        border
      >
        <cols />
      </qy-table>
    </wrapper>
    <Pagination
      v-show="total > 0"
      v-model:page="query.page"
      v-model:limit="query.pageSize"
      v-compute
      :total="total"
      @pagination="handleQuery"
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
    <qy-dialog
      v-if="orderProd"
      :model-value="orderProd"
      title="修改成本"
      width="550"
      @confirm="submitChange"
      @cancel="orderProd = null"
    >
      <el-form :model="orderProd" label-width="auto" style="max-width: 450px">
        <el-form-item label="修改成本">
          <el-input v-model="orderProd.costAmount" class="w-full" />
        </el-form-item>
      </el-form>
    </qy-dialog>
  </div>
</template>

<script setup lang="tsx" name="TOrderCheck">
import { OrderAPI, RequestAPI } from '@api/index'
import { timeFormat, amountFormat, amountFormatter } from '@qiyin/utils'
import { FLAG_TYPES, ORDER_STATUS } from '@/utils/d3/enum'
import { ref, reactive, h } from 'vue'
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'
import { useRequest } from 'vue-request'
import clsx from 'clsx'
import Pagination, { type PaginationEvent } from '@qiyin/components/Pagination'
import type {
  ErpSellingRebateOrder,
  ErpSellingRebateOrderQo
} from '@api/data-contracts'
import {
  ElTable,
  ElButton,
  ElMessageBox,
  ElMessage,
  ElForm
} from 'element-plus'
import markCheck from './markIncCheck.vue'
import importRebateOrder from './importRebateOrder.vue'
import to from 'await-to-js'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import { RouterLink } from 'vue-router'

const calcCostLoading = ref(false)
const selection = ref([])
const orders = ref<ErpSellingRebateOrder[]>([])
const total = ref(0)
const pullOrderLoading = ref(false)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const markDialog = ref(false)
const applyFilter = ref(false)
const query = reactive<ErpSellingRebateOrderQo>({
  page: 1,
  pageSize: 20
})
// 稿件类型
const designTypeList = ref([])
const importRebateOrderDialog = ref(false)
const { run, loading, error } = useRequest(OrderAPI.getRebateOrder)

const { wrapper, vCompute } = useHeight()
const orderProd = ref(null)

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

const { modelForm, formItems, reset } = useFormItem(
  [
    { type: 'string', key: 'code', label: '系统订单号' },
    {
      type: 'select',
      key: 'manuscriptType',
      label: '稿件类型',
      props: {
        multiple: true,
        collapseTags: true
      },
      options: {
        ref: designTypeList,
        label: 'name',
        value: 'id'
      }
    },
    { type: 'string', key: 'incrementKey', label: '关键词' },
    { type: 'string', key: 'incOpName', label: '登记人' },
    {
      type: 'select',
      key: 'orderStatus',
      label: '订单状态',
      props: {
        multiple: true,
        collapseTags: true
      },
      options: Object.entries(ORDER_STATUS).map((status) => ({
        label: status[1],
        value: status[1]
      }))
    },
    { type: 'string', key: 'openBuyerNick', label: '客户网名' },
    { type: 'string', key: 'receiverName', label: '姓名' },
    { type: 'string', key: 'receiverMobile', label: '手机' },
    { type: 'string', key: 'sellerMemo', label: '客服备注' },
    { type: 'string', key: 'buyerMemo', label: '买家留言' },
    {
      asKey: 'query',
      size: 'default',
      render(h) {
        return (
          <div class="mt-6">
            <ElButton
              type="primary"
              loading={loading.value}
              onClick={() => handleFilter()}
            >
              查询
            </ElButton>
            <ElButton onClick={() => resetQuery()}>重置</ElButton>
          </div>
        )
      }
    }
  ],
  { syncQuery: true, compact: true }
)

const { cols } = useCol<ErpSellingRebateOrder>(
  [
    { type: 'setup', fixed: 'left' },
    { type: 'selection', fixed: 'left' },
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
      type: 'menu-horizontal',
      menus: [
        {
          label: '修改成本',
          function({ row }) {
            orderProd.value = JSON.parse(JSON.stringify(row))
            orderProd.value.costAmount = amountFormatter(
              orderProd.value.costAmount / 100
            )
          }
        }
      ]
    }
  ],
  { showOverflowTooltip: true, width: 200, id: 'TOrderCheckTable' }
)

function handleSelect(select: any) {
  selection.value = select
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

async function handleQuery(pagination?: PaginationEvent) {
  query.page = pagination?.page || query.page

  const res = await run({
    ...query,
    ...(applyFilter.value
      ? {
          ...modelForm,
          orderStatus: modelForm.orderStatus.join?.(','),
          manuscriptType: modelForm.manuscriptType.join?.(','),
          buyerMemo: modelForm.buyerMemo.trim(),
          code: modelForm.code.trim(),
          incOpName: modelForm.incOpName.trim(),
          incrementKey: modelForm.incrementKey.trim(),
          openBuyerNick: modelForm.openBuyerNick.trim(),
          receiverMobile: modelForm.receiverMobile.trim(),
          receiverName: modelForm.receiverName.trim(),
          sellerMemo: modelForm.sellerMemo.trim()
        }
      : {})
  })
  if (error.value) return
  if (res?.data) {
    orders.value = res.data.records as ErpSellingRebateOrder[]
    total.value = res.data.total as number
  }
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

async function submitChange() {
  orderProd.value.costAmount = Math.round(orderProd.value.costAmount * 100)
  const [err, res] = await to(OrderAPI.updateRebateAmount(orderProd.value))
  if (!err) {
    ElMessage.success('修改成功')
    orderProd.value = null
    handleQuery()
  }
}

function handleFilter() {
  applyFilter.value = true
  query.page = 1
  handleQuery()
}

function unselectOrder(code) {
  const order = orders.value.find((order) => order.code === code)
  if (order) {
    tableRef.value?.toggleRowSelection(order, false)
  }
}

function resetQuery() {
  reset()
  applyFilter.value = false
  query.page = 1
  handleQuery()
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

function handleMarkSuccess() {
  handleQuery()
  markDialog.value = false
}

function handleImportSuccess() {
  handleQuery()
  importRebateOrderDialog.value = false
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

async function init() {
  const [err, res] = await to(RequestAPI.getDesignType())
  designTypeList.value = res.data

  handleQuery()
}

init()
</script>
