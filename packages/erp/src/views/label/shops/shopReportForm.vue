<template>
  <div class="report-data-container">
    <el-card shadow="never" class="mb-4">
      <template #header>
        <div class="flex items-center justify-between">
          <el-tag type="success" effect="plain">
            共 {{ tableData.length }} 条数据
          </el-tag>
        </div>
      </template>

      <!-- 过滤条件表单 -->
      <el-form
        size="small"
        class="flex flex-wrap items-end gap-4 mb-4"
        v-bind="getFormProps()"
        @keydown.enter.prevent="handleQuery"
      >
        <formItem prop="dateRange" @keydown.enter="handleQuery" />
        <formItem prop="shopName" @keydown.enter="handleQuery" />
        <el-button type="primary" :loading="loading" @click="handleQuery">
          查询
        </el-button>
      </el-form>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
        :header-cell-style="{
          background: '#f5f7fa',
          color: '#606266',
          fontWeight: 'bold'
        }"
        :span-method="handleSpanMethod"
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
import { ref, computed } from 'vue'
import { ShopAPI } from '@/api/__generated__'
import { YYYYMMDD } from '@qiyin/utils'
import { useCol, useFormItem } from '@qiyin/hooks'
import { amountFormatter } from '@qiyin/utils'
import to from 'await-to-js'
import dayjs from 'dayjs'
import useUserStore from '@/store/modules/user'

const props = defineProps({
  shopCode: String
})

const loading = ref(false)
const tableData = ref([])
const userStore = useUserStore()

const { modelForm, formItems, formItem, getFormProps } = useFormItem(
  [
    {
      label: '时间范围',
      key: 'dateRange',
      type: 'date',
      value: [
        dayjs().subtract(1, 'day').startOf('day').toDate(),
        dayjs().subtract(1, 'day').endOf('day').toDate()
      ],
      props: {
        type: 'datetimerange',
        defaultTime: [
          new Date(2000, 1, 1, 0, 0, 0),
          new Date(2000, 1, 1, 23, 59, 59)
        ],
        clearable: true,
        startPlaceholder: '开始时间',
        endPlaceholder: '结束时间'
      }
    },
    {
      label: '店铺名称',
      key: 'shopName',
      type: 'select',
      options: computed(() => {
        return (
          userStore.shops?.map((i) => ({
            label: i.shopName,
            value: i.shopCode
          })) || []
        )
      }),
      props: {
        clearable: true,
        filterable: true,
        placeholder: '请选择店铺'
      }
    }
  ],
  { compact: true }
)

const { cols } = useCol([
  {
    label: '店铺名称',
    prop: 'shopName',
    fixed: 'left',
    width: 190,
    showOverflowTooltip: true,
    render: (h, { row }) => {
      return <span class="font-medium text-blue-600">{row.shopName}</span>
    }
  },
  {
    label: '订单类型',
    prop: 'orderType',
    render: (h, { row }) => {
      const typeColors = {
        T单: 'success',
        线上单: 'primary',
        线下单: 'warning'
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
  },
  {
    label: '未录单数量',
    prop: 'unrecordedOrderCount',
    align: 'right',
    render: (h, { row }) => {
      return (
        <span class="font-semibold text-gray-700">
          {row.unrecordedOrderCount?.toLocaleString() || '0'}
        </span>
      )
    }
  }
])

// 处理单元格合并
function handleSpanMethod({ row, column, rowIndex, columnIndex }) {
  // 需要合并的列：店铺名称和未录单数量
  const mergeColumns = ['shopName', 'unrecordedOrderCount']

  if (mergeColumns.includes(column.property)) {
    const currentShopName = row.shopName
    let rowspan = 1

    // 向前查找，如果前一行店铺名称相同，则不显示当前行（返回 { rowspan: 0, colspan: 0 }）
    if (
      rowIndex > 0 &&
      tableData.value[rowIndex - 1]?.shopName === currentShopName
    ) {
      return { rowspan: 0, colspan: 0 }
    }

    // 向后查找相同店铺名称的行，计算需要合并的行数
    for (let i = rowIndex + 1; i < tableData.value.length; i++) {
      if (tableData.value[i]?.shopName === currentShopName) {
        rowspan++
      } else {
        break
      }
    }

    // 如果只有一行，不需要合并
    if (rowspan > 1) {
      return { rowspan, colspan: 1 }
    }
  }

  // 其他列不合并
  return { rowspan: 1, colspan: 1 }
}

async function handleQuery() {
  loading.value = true

  // 处理时间范围
  let createStartTime = null
  let createEndTime = null

  if (
    modelForm.dateRange &&
    Array.isArray(modelForm.dateRange) &&
    modelForm.dateRange.length === 2
  ) {
    createStartTime = YYYYMMDD(new Date(modelForm.dateRange[0]))
    createEndTime = YYYYMMDD(new Date(modelForm.dateRange[1]))
  } else {
    // 如果没有选择时间，使用默认值（最近一个月）
    createStartTime = YYYYMMDD(dayjs().subtract(1, 'month').format())
    createEndTime = YYYYMMDD(dayjs().format())
  }

  // 构建请求参数
  const params = {
    createStartTime,
    createEndTime
  }

  // 如果选择了店铺，添加店铺代码参数
  if (modelForm.shopName) {
    params.code = modelForm.shopName
  } else if (props.shopCode) {
    // 如果通过props传入店铺代码，使用props中的值
    params.code = props.shopCode
  }

  const [err, res] = await to(ShopAPI.getShopReportData(params))

  loading.value = false

  if (!err) {
    const data = res.data || []
    // 按店铺名称排序，确保相同店铺名称的行连续，以便正确合并单元格
    tableData.value = data.sort((a, b) => {
      const nameA = a.shopName || ''
      const nameB = b.shopName || ''
      return nameA.localeCompare(nameB, 'zh-CN')
    })
  }
}

handleQuery()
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
