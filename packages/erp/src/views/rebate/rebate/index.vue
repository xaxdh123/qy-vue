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
      <el-button @click="audit" v-hasPermi="['erp:rebate:check']">
        审核
      </el-button>
      <el-button @click="handleAuditBack" v-hasPermi="['erp:rebate:uncheck']">
        驳回审核
      </el-button>
      <el-button @click="handleSettle" v-hasPermi="['erp:rebate:pay']">
        支付宝结算
      </el-button>
      <el-button
        @click="handlCancel"
        v-hasPermi="['erp:rebate:unrebate']"
        type="danger"
        plain
      >
        取消返现单
      </el-button>
      <el-button
        plain
        @click="autoRebateOrder"
        v-hasPermi="['erp:rebate:rebateBatch']"
        type="primary"
        :loading="pullOrderLoading"
      >
        批量拉取返现单
      </el-button>
    </div>
    <wrapper>
      <qy-table
        ref="tableRef"
        v-compute.target
        v-loading="loading"
        row-key="id"
        :data="orders"
        height="100%"
        border
        @selection-change="(val) => (selection = val)"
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
    <settle
      :open="settleDialog"
      :orders="selection"
      @success="handleQuery"
      @close="settleDialog = false"
    />
    <refund-audit-back
      :open="refundAuditBackDialog"
      :orders="selection"
      @success="handleQuery"
      @close="refundAuditBackDialog = false"
    />
  </div>
</template>

<script setup lang="tsx" name="Audit">
import { OrderAPI, RequestAPI } from '@api/index'
import { timeFormat, amountFormat } from '@/utils/qiyin/table'
import { ref, reactive } from 'vue'
import settle from './settle.vue'
import refundAuditBack from './refundAuditBack.vue'
import { useCol, useFormItem, useHeight } from '@qiyin/hooks'
import { useRequest } from 'vue-request'
import Pagination, { type PaginationEvent } from '@qiyin/components/Pagination'
import type {
  ErpSellingRefundOrderQo,
  ErpSellingRefundOrder
} from '@api/data-contracts'
import {
  ElTable,
  ElButton,
  ElMessageBox,
  ElMessage,
  ElForm
} from 'element-plus'
import to from 'await-to-js'
import { ORDER_STATUS, STATEMENT_STATUS } from '@/utils/d3/enum'
import LogDialog from '@/components/Log/logDialog.vue'

const orders = ref<ErpSellingRefundOrder[]>([])
const selection = ref<ErpSellingRefundOrder[]>([])
const total = ref(0)
const pullOrderLoading = ref(false)
const tableRef = ref<InstanceType<typeof ElTable> | null>(null)
const applyFilter = ref(false)
const settleDialog = ref(false)
const refundAuditBackDialog = ref(false)
const query = reactive<ErpSellingRefundOrderQo>({
  page: 1,
  pageSize: 20
})
// 稿件类型
const designTypeList = ref([])
const { run, loading, error } = useRequest(OrderAPI.getRefundOrder)

const { wrapper, vCompute } = useHeight()

const { modelForm, formItems, reset } = useFormItem([
  { type: 'string', key: 'code', label: '网销返现单号' },
  {
    type: 'string',
    key: 'refOid',
    label: '原始订单号'
  },
  { type: 'string', key: 'shopName', label: '店铺名称' },
  { type: 'string', key: 'customerNick', label: '客户网名' },
  { type: 'string', key: 'customerName', label: '客户姓名' },
  { type: 'string', key: 'customerMobile', label: '客户手机号' },
  {
    asKey: 'query',
    size: 'default',
    render(h) {
      return (
        <div class="mt-6">
          <ElButton type="primary" loading={loading.value} onClick={() => handleFilter()}>
            查询
          </ElButton>
          <ElButton onClick={() => resetQuery()}>重置</ElButton>
        </div>
      )
    }
  }
], { compact: true, syncQuery: true })

const { cols } = useCol<ErpSellingRefundOrder>(
  [
    { type: 'setup', fixed: 'left' },
    { type: 'selection', fixed: 'left', width: 40, reserveSelection: true },
    { label: '网销返现单号', prop: 'code', fixed: 'left' },
    { label: '网销返现id', prop: 'id', width: 120 },
    { label: '状态', prop: 'status', width: 120 },
    { label: '结算状态', prop: 'statementStatus', width: 120 },
    { label: '原始订单号', prop: 'refOid' },
    { label: '店铺名称', prop: 'shopName' },
    { label: '客户网名', prop: 'customerNick' },
    { label: '客户姓名', prop: 'customerName', width: 120 },
    { label: '客户手机号', prop: 'customerMobile' },
    {
      label: '返现金额',
      prop: 'totalFee',
      formatter(r, c, v) {
        return v / 100 + '元'
      },
      width: 120,
      fixed: 'right'
    },
    { label: '售后原因', prop: 'reasonName' },
    { label: '退款路径', prop: 'refundType', width: 120 },
    { label: '退款阶段', prop: 'stage', width: 120 },
    { label: '收款账户类别', prop: 'toAccountType' },
    { label: '收款账户名称', prop: 'toAccountName' },
    { label: '收款账户账号', prop: 'toAccountUserId' },
    { label: '备注', prop: 'remark' },
    {
      label: '结算时间',
      prop: 'statementTime',
      formatter: timeFormat,
      fixed: 'right'
    },
    {
      label: '重新获取支付宝链接',
      render(h, { row }) {
        return (
          <div class="space-x-1">
            <span
              onClick={() => {
                getPayment(row.code)
              }}
              v-hasPermi={[['erp:orderCheck:repay']]}
              class="text-blue-600 hover:text-blue-500 cursor-pointer"
            >
              重新获取支付宝链接
            </span>
          </div>
        )
      },
      fixed: 'right'
    },
    { label: '创建人', prop: 'createByName', width: 120 },
    { label: '创建时间', prop: 'createTime', formatter: timeFormat },
    { label: '修改人', prop: 'updateBy', width: 120 },
    { label: '修改时间', prop: 'updateTime', formatter: timeFormat }
  ],
  { showOverflowTooltip: true, width: 180, id: 'RebateTable' }
)

async function handleQuery(pagination?: PaginationEvent) {
  query.page = pagination?.page || query.page
  const res = await run({
    ...query,
    ...(applyFilter.value
      ? {
          ...modelForm
        }
      : {}),
    code: modelForm?.code?.trim(),
    customerMobile: modelForm?.customerMobile?.trim(),
    customerName: modelForm?.customerName?.trim(),
    customerNick: modelForm?.customerNick?.trim(),
    refOid: modelForm?.refOid?.trim(),
    shopName: modelForm?.shopName?.trim()
  })
  if (error.value) return
  if (res?.data) {
    orders.value = res.data.records
    total.value = res.data.total
  }
}

function handleFilter() {
  applyFilter.value = true
  query.page = 1
  handleQuery()
}

function resetQuery() {
  reset()
  applyFilter.value = false
  query.page = 1
  handleQuery()
}

async function getPayment(code: any) {
  const res = await OrderAPI.getPaymentSlip({ code })
  if (res.code === 200) ElMessage.success('获取成功')
}
async function handlCancel() {
  const orders = tableRef.value?.getSelectionRows()
  if (!orders.length) return ElMessage.warning('请先选中订单')
  ElMessageBox.confirm('确认取消选中的返现单吗？', 'Warning', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    title: '提示',
    type: 'warning',
    async beforeClose(action, instance, done) {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '取消中...'
        const [err, res] = await to(
          OrderAPI.refundCancel({
            ids: orders.map((order: any) => ({
              code: order.refOid,
              id: order.id
            }))
          })
        )
        if (!err) {
          done()
          handleQuery()
        }
        instance.confirmButtonLoading = false
        instance.confirmButtonText = '确认'
      } else {
        done()
      }
    }
  }).then(async () => {
    ElMessage({
      type: 'success',
      message: '订单审核成功'
    })
  })
}

async function audit() {
  const orders = tableRef.value?.getSelectionRows()
  if (!orders.length) return ElMessage.warning('请先选中订单')
  ElMessageBox.confirm('确认操作的返现单？', 'Warning', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    title: '提示',
    type: 'warning',
    async beforeClose(action, instance, done) {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '取消中...'
        const [err, res] = await to(
          OrderAPI.refundAudit(
            orders.map((order: any) => ({
              code: order.refOid,
              id: order.id
            }))
          )
        )
        if (!err) {
          done()
          for (const order of orders) {
            order.status = '已审核'
          }
          handleQuery()
        }
        instance.confirmButtonLoading = false
        instance.confirmButtonText = '确认'
      } else {
        done()
      }
    }
  }).then(async () => {
    ElMessage({
      type: 'success',
      message: '订单审核成功'
    })
  })
}

function handleSettle() {
  if (!selection.value.length) return ElMessage.error('请先选择订单')
  if (
    selection.value.some(
      (order) =>
        order.status !== ORDER_STATUS.SALE_AUDIT &&
        order.status !== STATEMENT_STATUS.NON
    )
  ) {
    return ElMessage.error('选择订单中包括不是已审核且未结算订单')
  }
  settleDialog.value = true
}

async function autoRebateOrder() {
  const selection = tableRef.value.getSelectionRows() as ErpSellingRefundOrder[]
  ElMessageBox.confirm(
    `如果未选中返现，系统将自动拉取24小时内的返现，否则拉取所有选中订单。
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
        OrderAPI.getDsRefundOrderV2(selection.map((order) => order.refOid))
      )
      if (!err) {
        ElMessage.success(res.msg)
        handleQuery()
      }
      pullOrderLoading.value = false
    })
    .catch(() => {})
}

function handleAuditBack() {
  if (!selection.value.length) return ElMessage.warning('请先选择订单')
  refundAuditBackDialog.value = true
}

async function init() {
  handleQuery()
}

init()
</script>
