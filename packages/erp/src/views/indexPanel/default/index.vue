<template>
  <div>
    <div class="grid grid-cols-4 gap-4">
      <div
        v-for="(key, index) in Object.keys(data)"
        @click="router.push({ name: data[key].redirect })"
        class="relative border border-solid border-gray-100 rounded-sm p-4 hover:bg-gray-50 transition-all cursor-pointer"
      >
        <div
          class="h-12 w-12 bg-gray-50 rounded-sm flex items-center justify-center"
          :style="{
            backgroundColor: `rgba(${hexToRgb(colors[index])}, 0.05)`
          }"
        >
          <span
            :class="`${data[key].icon} text-2xl`"
            :style="{
              color: colors[index]
            }"
          ></span>
        </div>  
        <div class="mt-4">
          <div class="text-gray-400">
            {{ data[key].label }}
          </div>
          <div class="font-sans font-bold text-gray-900 text-3xl mt-2">
            {{
              data[key].formatter
                ? data[key].formatter(dataTransition[index])
                : dataTransition[index]
            }}
          </div>
        </div>
        <div
          v-if="data[key].trend"
          :id="`chart-wrapper-${data[key].trend}`"
          class="h-[130px] w-1/2 absolute right-0 top-2"
        >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup name="Index" lang="jsx">
import { OrderAPI } from '@api/index'
import { hexToRgb } from '@/utils/theme'
import to from 'await-to-js'
import { thousandDivider } from '@qiyin/utils'
import { TransitionPresets, useTransition } from '@vueuse/core'
import { echarts } from '@qiyin/hooks/useChart'
import { nextTick } from 'vue'
import { ElDialog } from 'element-plus'
import SelectStaffByRole from '@qiyin/components/SelectStaffByRole'

const colors = [
  '#ef4444',
  '#f97316',
  '#84cc16',
  '#10b981',
  '#06b6d4',
  '#0ea5e9',
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#f43f5e'
]
const loading = ref(true)
const resData = ref()
const router = useRouter()

const data = ref({
  erpRebateCount: {
    label: '返现数量',
    icon: 'icon-[cil--cash]',
    trend: 'sevenDayRebateCounts',
    redirect: 'Audit',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  erpRefundCount: {
    label: '退款T单数量',
    icon: 'icon-[tabler--credit-card-refund]',
    trend: 'sevenDayRefundCounts',
    redirect: 'TOrderCheck',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  thirtyDaySystemOrder: {
    label: '七天礼盒订单数',
    icon: 'icon-[lets-icons--order]',
    trend: 'sevenDaySystemCounts',
    redirect: 'Order',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  thirtyDayFlowOrder: {
    label: '七天生产大单数',
    icon: 'icon-[ph--flow-arrow]',
    trend: 'sevenDayProduceFlowCounts',
    redirect: 'Orders',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  todayCompleteTypeset: {
    label: '今日完成大版',
    icon: 'icon-[gridicons--list-checkmark]',
    trend: 'sevenDayTypesetCounts',
    redirect: 'TypesetDashboard',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  unCompleteTypeset: {
    label: '未完成大版',
    icon: 'icon-[icon-park-twotone--list-two]',
    redirect: 'TypesetDashboard',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },

  productNatchCount: {
    label: '货品匹配数',
    icon: 'icon-[solar--box-outline]',
    redirect: 'LabelGoodsList',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  todaySystemOrderCount: {
    label: '今日不干胶订单数',
    icon: 'icon-[material-symbols-light--order-approve-outline]',
    redirect: 'LabelD3Order',
    value: 0,
    formatter: (val) => thousandDivider(val)
  },
  shopCount: {
    label: '店铺数量',
    icon: 'icon-[solar--shop-2-linear]',
    redirect: 'Shop',
    value: 0,
    formatter: (val) => thousandDivider(val)
  }
})

const dataValues = computed(() =>
  Object.values(data.value).map((val) => val.value)
)

const dataTransition = useTransition(dataValues, {
  duration: 1000,
  transition: TransitionPresets.easeInOutCubic
})

function setChart() {
  const keys = Object.values(data.value)
    .filter((i) => i.trend)
    .map((i) => i.trend)
  keys.forEach((key, index) => {
    const chart = echarts.init(document.querySelector(`#chart-wrapper-${key}`))
    chart.setOption({
      xAxis: {
        type: 'category',
        data: Object.keys(resData.value[key]).reverse(),
        show: false
      },
      yAxis: {
        show: false,
        max: Math.max(...Object.values(resData.value[key]))
      },
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: 0,
        top: 15
      },
      series: [
        {
          data: Object.values(resData.value[key]).reverse(),
          type: 'line',
          symbolSize: 0,
          lineStyle: {
            color: colors[index],
            width: 2
          },
          itemStyle: {
            color: colors[index]
          },
          smooth: true
        }
      ]
    })
  })
}

async function getData() {
  loading.value = true
  const [err, res] = await to(OrderAPI.getErpProduceCount())
  if (!err) {
    resData.value = res.data
    for (const key in res.data) {
      if (key in data.value) data.value[key].value = res.data[key]
    }
  }
  nextTick(() => {
    setChart()
  })

  loading.value = false
}

getData()
</script>
<style scoped lang="scss">
.home {
  .col-item {
    margin-bottom: 20px;
  }

  .text-big {
    font-family:
      Avenir,
      Helvetica Neue,
      Arial,
      Helvetica,
      sans-serif;
    font-size: 24px;
    font-weight: 900;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: 'open sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h3 {
    font-size: 22px;
    color: #2c73eb;
  }

  p {
    margin-top: 10px;
  }

  .yuliu,
  .user {
    height: 200px;
    box-shadow:
      0 2px 4px rgba(0, 0, 0, 0.12),
      0 0 6px rgba(0, 0, 0, 0.04);
    position: relative;
    display: flex;
    align-items: center;
    padding: 10px 20px;
    border-radius: 10px;
  }

  .info {
    height: 90px;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
  }

  .branch {
    padding: 5px 8px;
    background-color: #e8ffea;
    color: #00b42a;
  }

  .cl {
    width: 50%;
    height: 95%;
    border: 1px solid rgba(0, 0, 0, 0.03);
  }

  .p_title {
    font-size: 22px;
    color: #3d3d3d;
  }

  .el-divider--vertical {
    height: 10rem !important;
  }

  .yuliu {
    padding: 10px 40px;
  }

  .t_title {
    font-size: 14px;
    color: #1f2d3d;
  }
}

.scBox {
  display: flex;
  flex-direction: column;
  text-align: center;
  justify-content: center;
}

.scTitle {
  font-size: 18px;
  color: #1f2d3d;
  font-weight: 800;
}

.scInfo2 {
  width: 100%;
  // font-size: 38px;
  margin-top: 10px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  /* 强制不换行 */
  cursor: pointer;
}

.text {
  width: 95%;
  text-indent: 2em;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
.el-tag {
  border: none;
  aspect-ratio: 1;
}
</style>
