<template>
  <div class="report-data-container">
    <el-card shadow="never" class="mb-4">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="text-lg font-semibold text-gray-800">店铺报表数据</span>
          <el-tag v-if="loading" type="info" effect="plain">加载中...</el-tag>
          <el-tag v-else-if="tableData.length > 0" type="success" effect="plain">
            共 {{ tableData.length }} 条数据
          </el-tag>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
        class="report-table"
      >
        <cols />
      </el-table>

      <div v-if="!loading && tableData.length === 0" class="empty-state">
        <el-empty description="暂无数据" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="jsx">
import { ref } from 'vue'
import { ShopAPI } from '@/api/__generated__'
import { YYYYMMDD } from '@qiyin/utils'
import { useCol } from '@qiyin/hooks'
import { amountFormatter } from '@qiyin/utils'
import to from 'await-to-js'
import dayjs from 'dayjs'

const props = defineProps({
  shopCode: String
})

const loading = ref(false)
const tableData = ref([])

const { cols } = useCol([
  {
    label: '店铺名称',
    prop: 'shopName',
    fixed: 'left',
    render: (h, { row }) => {
      return (
        <span class="font-medium text-blue-600">{row.shopName}</span>
      )
    }
  },
  {
    label: '订单类型',
    prop: 'orderType',
    render: (h, { row }) => {
      const typeColors = {
        'T单': 'success',
        '线上单': 'primary',
        '线下单': 'warning'
      }
      const color = typeColors[row.orderType] || 'info'
      return (
        <el-tag type={color} effect="plain" size="small">
          {row.orderType}
        </el-tag>
      )
    }
  },
  {
    label: '订单数量',
    prop: 'orderCount',
    align: 'right',
    render: (h, { row }) => {
      return (
        <span class="font-semibold text-gray-700">
          {row.orderCount?.toLocaleString() || '0'}
        </span>
      )
    }
  },
  {
    label: '销售金额',
    prop: 'salesAmount',
    align: 'right',
    render: (h, { row }) => {
      const amount = row.salesAmount || 0
      return (
        <span class="font-semibold text-green-600">
          ¥{amountFormatter(amount / 100)}
        </span>
      )
    }
  },
  {
    label: '毛利润',
    prop: 'grossProfit',
    align: 'right',
    render: (h, { row }) => {
      const profit = row.grossProfit || 0
      const color = profit >= 0 ? 'text-green-600' : 'text-red-600'
      return (
        <span class={`font-semibold ${color}`}>
          ¥{amountFormatter(profit / 100)}
        </span>
      )
    }
  },
  {
    label: '退款订单数',
    prop: 'refundOrderCount',
    align: 'right',
    render: (h, { row }) => {
      const count = row.refundOrderCount || 0
      return (
        <span class={count > 0 ? 'text-orange-600' : 'text-gray-600'}>
          {count?.toLocaleString() || '0'}
        </span>
      )
    }
  },
  {
    label: '退款金额',
    prop: 'refundAmount',
    align: 'right',
    render: (h, { row }) => {
      const amount = row.refundAmount || 0
      return (
        <span class="font-semibold text-red-600">
          ¥{amountFormatter(amount / 100)}
        </span>
      )
    }
  }
])

async function init() {
  if (!props.shopCode) {
    return
  }

  loading.value = true
  const [err, res] = await to(
    ShopAPI.getShopReportData({
      code: props.shopCode,
      createStartTime: YYYYMMDD(dayjs().subtract(1, 'month').format()),
      createEndTime: YYYYMMDD(dayjs().format())
    })
  )

  loading.value = false

  if (!err) {
    tableData.value = res.data || []
  }
}

init()
</script>

<style scoped lang="scss">
.report-data-container {
  width: 100%;

  .report-table {
    :deep(.el-table__header) {
      th {
        background-color: #f5f7fa;
      }
    }

    :deep(.el-table__row) {
      &:hover {
        background-color: #f5f7fa;
      }
    }
  }

  .empty-state {
    padding: 40px 0;
    text-align: center;
  }
}
</style>
