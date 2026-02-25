<template>
  <div class="p-4 bg-gray-50 space-y-2">
    <!-- 顶部标题 + 筛选条件 -->
    <div class="flex flex-wrap justify-between items-center gap-3">
      <div class="text-xl font-bold text-gray-700">店铺报表</div>

      <div class="flex gap-3">
        <div class="w-32">
          <el-select
            v-model="selectedTime"
            placeholder="时间维度"
            class="w-full"
            @change="handleTimeChange"
          >
            <el-option label="年" value="YEAR" />
            <el-option label="月" value="MONTH" />
          </el-select>
        </div>
        <div>
          <el-date-picker
            v-model="selectTimeStamp"
            :type="selectedTime === 'YEAR' ? 'year' : 'month'"
            range-separator="到"
            start-placeholder="起始日期"
            end-placeholder="结束日期"
            :clearable="false"
            @change="updateSelectTimeStamp"
          />
        </div>
        <div class="w-32">
          <el-select
            v-model="selectedShop"
            placeholder="选择店铺"
            class="w-full"
            filterable
            @change="handleShopChange"
          >
            <el-option
              v-for="shop in shopList"
              :key="shop.id"
              :label="shop.shopName"
              :value="shop.id"
            />
          </el-select>
        </div>
      </div>
    </div>

    <!-- 卡片区域（紧缩） -->
    <div class="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-2">
      <div
        v-for="(item, idx) in shopStatCards"
        :key="idx"
        class="p-3 bg-white rounded-xl shadow-sm hover:shadow transition-all duration-300 ease-in-out flex items-center border border-gray-100 hover:border-blue-200"
      >
        <div
          class="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 mr-3"
        >
          <svg
            v-if="item.label.includes('销售额') || item.label.includes('金额')"
            class="w-5 h-5 text-blue-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
          <svg
            v-else-if="item.label.includes('利润')"
            class="w-5 h-5 text-green-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z"
            ></path>
          </svg>
          <svg
            v-else-if="item.label.includes('增长')"
            class="w-5 h-5 text-purple-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            ></path>
          </svg>
          <svg
            v-else-if="item.label.includes('客户')"
            class="w-5 h-5 text-yellow-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            ></path>
          </svg>
          <svg
            v-else
            class="w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            ></path>
          </svg>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-baseline justify-between">
            <span class="text-gray-500 text-xs font-medium truncate">{{
              item.label
            }}</span>
          </div>
          <div class="mt-1">
            <span class="text-lg font-bold text-gray-800 truncate">
              <template v-if="typeof item.value === 'number'">
                <CountUp
                  :end-value="item.value"
                  :duration="800"
                  :decimals="item.value % 1 !== 0 ? 2 : 0"
                />
              </template>
              <template
                v-else-if="
                  typeof item.value === 'string' && item.value.endsWith('%')
                "
              >
                <CountUp
                  :end-value="parseFloat(item.value)"
                  :duration="800"
                  :decimals="2"
                />%
              </template>
              <template
                v-else-if="
                  typeof item.value === 'string' &&
                  !isNaN(parseFloat(item.value)) &&
                  isFinite(parseFloat(item.value))
                "
              >
                <CountUp
                  :end-value="parseFloat(item.value)"
                  :duration="800"
                  :decimals="parseFloat(item.value) % 1 !== 0 ? 2 : 0"
                />
              </template>
              <template v-else>
                <span>{{ item.value }}</span>
              </template>
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 图表区域（紧缩） -->
    <div class="bg-white p-4 rounded-lg shadow-sm">
      <div ref="barRef" class="w-full h-[250px]"></div>
    </div>

    <!-- 表格区域（紧缩） -->
    <div class="bg-white p-4 rounded-lg shadow-sm">
      <qy-table
        :key="tableKey"
        ref="tableRef"
        v-loading="loading"
        :data="list"
        border
        height="100%"
        tooltip-effect="dark"
        row-key="produceFlowId"
        :span-method="spanMethod"
      >
        <el-table-column label="日期" prop="orderDate" width="120">
          <template #default="{ row }">
            {{ row.orderDate ? row.orderDate.substring(0, 10) : '' }}
          </template>
        </el-table-column>
        <el-table-column label="订单编号" prop="sysOrderNo" width="200" />
        <el-table-column label="生产大单号" prop="produceFlowNo" />
        <el-table-column label="产品类别" prop="productCateName" />
        <el-table-column label="销售数量" prop="quantity" />
        <el-table-column
          label="单价成本"
          prop="unitCost"
          :formatter="
            (row, column, cellValue) => amountFormatter(cellValue / 100)
          "
        />
        <el-table-column
          label="合计金额"
          prop="totalAmount"
          :formatter="
            (row, column, cellValue) => amountFormatter(cellValue / 100)
          "
        />
        <el-table-column
          label="单价"
          prop="unitPrice"
          :formatter="
            (row, column, cellValue) => amountFormatter(cellValue / 100)
          "
        />
        <el-table-column
          label="毛利润"
          prop="grossProfit"
          :formatter="
            (row, column, cellValue) => amountFormatter(cellValue / 100)
          "
        />
        <el-table-column label="新老客" prop="customerType" />
      </qy-table>
      <Pagination
        v-show="total > 0"
        v-model:page="query.page"
        v-model:limit="query.pageSize"
        :total="total"
        @pagination="handleQuery"
      />
    </div>
  </div>
</template>

<script setup name="ShopReport">
import { ref, watch, onMounted, nextTick, onUnmounted } from 'vue'
import * as echarts from 'echarts/core'
import { BarChart } from 'echarts/charts'
import {
  TooltipComponent,
  GridComponent,
  TitleComponent,
  LegendComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { ShopAPI } from '@/api/__generated__'
import { to } from 'await-to-js'
import {
  amountFormat,
  amountFormatter,
  timeFormat,
  YYYYMM,
  YYYYMMDD
} from '@qiyin/utils'
import { usePermission } from '@qiyin/hooks'
import { useRoute } from 'vue-router'
import { useCol, useFormItem, useHeight, useCreateInstance } from '@qiyin/hooks'
import CountUp from '@qiyin/components/CountUp'

echarts.use([
  BarChart,
  TooltipComponent,
  GridComponent,
  TitleComponent,
  LegendComponent,
  CanvasRenderer
])

/** 筛选条件 */
const route = useRoute()
const { hasRole } = usePermission()
const selectedTime = ref('MONTH')
const selectedShop = ref()
const selectedShopDetail = ref()
const shopList = ref([])
const query = reactive({
  page: 1,
  pageSize: 10
})
const total = ref(0)
const list = ref([])
const loading = ref(false)
const barData = ref([])
const tableRef = ref(null)
const barRef = ref(null)
// 计算当月第一天和今天的日期范围作为默认值
const now = new Date()
const startOfMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
const selectTimeStamp = ref(startOfMonth)
let barChart = null

/** 模拟店铺报表数据（按时间维度拆分） */
const shopStatCards = ref([])
const tableKey = ref(0) // 用于强制重新渲染表格

// 添加这个映射字典
const statLabelMap = {
  growthRate: '增长率',
  lastMonthAmount: '上月销售额',
  monthAmount: '本月销售额',
  operationSalary: '运营费用',
  sharedCosts: '公摊费用',
  totalNewCustomerAmount: '新客总金额',
  totalOldCustomerAmount: '老客总金额',
  totalAmount: '总销售额',
  totalProfit: '总利润'
}

const handleTimeChange = async () => {
  if (selectedShop.value) {
    await updateData()
  }
}

const handleShopChange = async (val) => {
  selectedShopDetail.value = shopList.value.find((s) => s.id === Number(val))
  await updateData()
}

const updateSelectTimeStamp = async () => {
  if (selectedShop.value) {
    await updateData()
  }
}

/** 初始化图表 */
const initCharts = async () => {
  await nextTick()
  if (!barRef.value) return

  // 如果图表已经存在，先销毁
  if (barChart) {
    barChart.dispose()
  }

  barChart = echarts.init(barRef.value)
  updateChart()

  const handleResize = () => barChart?.resize()
  window.addEventListener('resize', handleResize)

  // 组件卸载时清理事件监听器
  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
  })
}

/** 更新图表数据 */
const updateChart = () => {
  if (!barChart || !barData.value) return
  console.log('暂无数据', barData.value)

  // barData 为空或没有有效数据时，使用“暂无数据”占位图
  if (!barData.value || barData.value.length === 0) {
    barChart.clear()
    barChart.setOption({
      title: {
        text: '暂无图表数据',
        left: 'center',
        top: 'middle',
        textStyle: {
          fontSize: 18,
          color: '#999'
        }
      }
    })
    return
  }

  const data = barData.value
  let dateText = ''
  if (selectTimeStamp.value) {
    if (selectedTime.value === 'YEAR') {
      // 年模式显示年份
      dateText = selectTimeStamp.value.getFullYear()
    } else {
      // 月模式显示年月
      const year = selectTimeStamp.value.getFullYear()
      const month = String(selectTimeStamp.value.getMonth() + 1).padStart(
        2,
        '0'
      )
      dateText = `${year}-${month}`
    }
  }

  barChart.setOption(
    {
      title: {
        text: `${selectedShopDetail.value?.shopName || ''}订单统计${dateText}`,
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
          color: '#333'
        },
        left: 'left'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderColor: '#e4e7ed',
        borderWidth: 1,
        padding: [10, 15],
        textStyle: {
          color: '#606266',
          fontSize: 12
        },
        formatter: (params) => {
          let tooltipText = `${params[0].name}<br/>`
          params.forEach((item) => {
            tooltipText += `${item.marker} ${item.seriesName}: ¥${item.value.toLocaleString()}<br/>`
          })
          return tooltipText
        }
      },
      legend: {
        data: ['销售额', '利润'],
        top: 10,
        right: 'center',
        textStyle: {
          color: '#606266'
        },
        itemWidth: 30,
        itemHeight: 14
      },
      xAxis: {
        type: 'category',
        data: data.map((i) => i.dateLabel),
        axisTick: {
          alignWithLabel: true,
          lineStyle: {
            color: '#e4e7ed'
          }
        },
        axisLine: {
          lineStyle: {
            color: '#e4e7ed'
          }
        },
        axisLabel: {
          color: '#606266',
          fontSize: 12
        }
      },
      yAxis: {
        type: 'value',
        axisTick: {
          lineStyle: {
            color: '#e4e7ed'
          }
        },
        axisLine: {
          lineStyle: {
            color: '#e4e7ed'
          }
        },
        axisLabel: {
          color: '#606266',
          fontSize: 12,
          formatter: (value) => {
            if (value >= 10000) {
              return `¥${value / 10000}w`
            }
            return `¥${value}`
          }
        },
        splitLine: {
          lineStyle: {
            color: '#f5f7fa',
            type: 'dashed'
          }
        }
      },
      series: [
        {
          name: '销售额',
          type: 'bar',
          data: data.map((i) => (i.salesAmount ? i.salesAmount / 100 : 0)),
          barWidth: 12,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#409eff' },
                { offset: 1, color: '#3B82F6' }
              ]
            },
            borderRadius: [2, 2, 0, 0]
          },
          emphasis: {
            itemStyle: {
              color: '#3B82F6'
            }
          },
          animationDelay: function (idx) {
            return idx * 10
          }
        },
        {
          name: '利润',
          type: 'bar',
          data: data.map((i) => (i.salesProfit ? i.salesProfit / 100 : 0)),
          barWidth: 12,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: '#67c23a' },
                { offset: 1, color: '#10B981' }
              ]
            },
            borderRadius: [2, 2, 0, 0]
          },
          emphasis: {
            itemStyle: {
              color: '#10B981'
            }
          },
          animationDelay: function (idx) {
            return idx * 10 + 100
          }
        }
      ],
      grid: {
        left: '3%',
        right: '3%',
        bottom: '3%',
        top: 50,
        containLabel: true
      },
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut'
    },
    true
  )
}

watch(
  () => route.query.id,
  async () => {
    const id = Number(route.query.id)
    if (id) {
      selectedShop.value = id
      // 查找对应的店铺详情
      const shop = shopList.value.find((s) => s.id === id)
      if (shop) {
        selectedShopDetail.value = shop
        // 如果已经有店铺数据，则更新数据
        if (selectedShop.value) {
          await updateData()
        }
      }
    } else if (shopList.value.length > 0) {
      // 如果没有指定店铺ID，默认选择第一个店铺
      selectedShop.value = shopList.value[0].id
      selectedShopDetail.value = shopList.value[0]
      // 更新数据
      if (selectedShop.value) {
        await updateData()
      }
    }
  },
  { immediate: true }
)

async function getUserShops() {
  const id = Number(route.query.id)
  const [err, res] = await to(
    hasRole('admin')
      ? ShopAPI.getErpShopList({ page: 1, pageSize: 999 }).then(
          (r) => r.data.records
        )
      : ShopAPI.getUserShops().then((r) => r.data)
  )
  if (!err) {
    shopList.value = res
    if (id && res.some((s) => s.id === id)) {
      selectedShop.value = id
      selectedShopDetail.value = res.find((s) => s.id === id)
    } else if (res.length > 0) {
      // 默认选择第一个店铺
      selectedShop.value = res[0].id
      selectedShopDetail.value = res[0]
    }
  }
}

// 获取店铺统计信息
async function getUserShopsStat() {
  if (!selectedShopDetail.value?.shopCode) return

  let countDate = null

  if (selectTimeStamp.value) {
    if (selectedTime.value === 'MONTH') {
      // 月份模式，传入月份的第一天
      const date = selectTimeStamp.value
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      countDate = `${year}-${month}-01`
    } else if (selectedTime.value === 'YEAR') {
      // 年份模式，传入年份的第一天
      const year = selectTimeStamp.value.getFullYear()
      countDate = `${year}-01-01`
    }
  }
  const [err, res] = await to(
    ShopAPI.getShopOrderCountData({
      countType: selectedTime.value,
      shopCode: selectedShopDetail.value.shopCode,
      countDate: countDate
    })
  )
  if (!err) {
    const data = res.data
    barData.value = data.shopStatisticsVOS || []

    // 处理统计数据卡片
    const cardData = { ...data }
    delete cardData.shopStatisticsVOS

    shopStatCards.value = Object.entries(cardData).map(([k, v]) => ({
      label: statLabelMap[k] || k,
      value: typeof v === 'number' ? v / 100 : v
    }))
  }
}

async function handleQuery(pagination) {
  if (pagination) {
    query.page = pagination.page || query.page
    query.pageSize = pagination.pageSize || query.pageSize
  }

  if (!selectedShopDetail.value?.shopCode) return

  loading.value = true

  // 根据选择的时间类型确定开始和结束时间
  let createStartTime = '2025-11-01'
  let createEndTime = '2025-11-30'

  if (selectTimeStamp.value) {
    if (selectedTime.value === 'YEAR') {
      // 年模式：查询整年数据
      const year = selectTimeStamp.value.getFullYear()
      createStartTime = `${year}-01-01`
      createEndTime = `${year}-12-31`
    } else {
      // 月模式：查询整月数据
      const year = selectTimeStamp.value.getFullYear()
      const month = String(selectTimeStamp.value.getMonth() + 1).padStart(
        2,
        '0'
      )
      const lastDay = new Date(
        year,
        selectTimeStamp.value.getMonth() + 1,
        0
      ).getDate()
      createStartTime = `${year}-${month}-01`
      createEndTime = `${year}-${month}-${lastDay}`
    }
  }

  const [err, res] = await to(
    ShopAPI.getShopOrderPage({
      ...query,
      code: selectedShopDetail.value.shopCode,
      createStartTime,
      createEndTime
    })
  )
  if (!err) {
    // 预处理数据以支持行合并
    const rawData = res.data?.records || []
    let processedData = []

    // 按订单编号分组并添加合并信息
    const orderGroups = {}
    rawData.forEach((item, index) => {
      const orderNo = item.sysOrderNo
      if (!orderGroups[orderNo]) {
        orderGroups[orderNo] = []
      }
      orderGroups[orderNo].push({
        ...item,
        spanIndex: orderGroups[orderNo].length, // 当前行在该订单中的索引
        spanCount: 0 // 将在后续步骤中更新
      })
    })

    // 设置每组第一行的合并数量
    Object.values(orderGroups).forEach((group) => {
      if (group.length > 0) {
        group[0].spanCount = group.length
      }
      processedData = processedData.concat(group)
    })

    list.value = processedData
    total.value = res.data?.total || 0

    tableKey.value += 1

    nextTick(() => {
      tableRef.value?.doLayout()
    })

    nextTick(() => {
      tableRef.value?.doLayout()
    })
  }
  loading.value = false
}

async function updateData() {
  await Promise.all([getUserShopsStat(), handleQuery()])
  await nextTick()
  updateChart()
}
// 合并行的方法
function spanMethod({ row, column, rowIndex, columnIndex }) {
  // 只对订单编号列进行合并
  if (column.property === 'sysOrderNo') {
    if (row.spanIndex === 0) {
      return {
        rowspan: row.spanCount,
        colspan: 1
      }
    } else {
      return {
        rowspan: 0,
        colspan: 0
      }
    }
  }
  return {
    rowspan: 1,
    colspan: 1
  }
}

onMounted(async () => {
  await getUserShops()
  if (selectedShop.value) {
    await updateData()
  }
  await nextTick()
  initCharts()
})
</script>
