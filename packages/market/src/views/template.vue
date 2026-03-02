<template>
  <div>
    <div class="grid grid-cols-4 gap-4">
      <div
        v-for="(key, index) in Object.keys(data)"
        @click="
          router.push({
            name: data[key].redirect,
            query: {
              [data[key].query]: true
            }
          })
        "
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
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup name="Index" lang="jsx">
import { hexToRgb } from '@/utils/theme'
import to from 'await-to-js'
import { thousandDivider } from '@qiyin/utils'
import { TransitionPresets, useTransition } from '@vueuse/core'
import * as echarts from 'echarts'
import { nextTick } from 'vue'
import { ElDialog } from 'element-plus'

const props = defineProps({
  /**
   * 数据请求接口
   */
  getApi: {
    type: Function,
    default: () => {}
  },
  /**
   * 展示数据设置
   */
  data: {
    type: Object,
    default: () => {}
  },
  /**
   * 展示数据的颜色
   */
  colors: {
    type: Array,
    default: []
  }
})

const colors = props.colors
const loading = ref(true)
const resData = ref()
const router = useRouter()

const data = ref(props.data)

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
  const [err, res] = await to(props.getApi())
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
