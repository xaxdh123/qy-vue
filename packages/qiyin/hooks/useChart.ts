import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts/types/dist/shared'
import { ref, h, onMounted, unref, type Ref } from 'vue'

type ECharts = echarts.ECharts

type Options = {
  autoInit?: boolean
}

const id = 'echarts-wrapper'

export { echarts }

export default function (
  chartOptions: EChartsOption | Ref<EChartsOption>,
  opts: Options = {}
) {
  const chartRef = ref()
  const defaultOpts = {
    autoInit: true
  }

  opts = { ...defaultOpts, ...opts }
  let chart = ref<ECharts>()
  chartOptions = unref(chartOptions)

  const chartInit = () => {
    chart.value = echarts.init(document.querySelector(`#${id}`))
    chart.value.setOption(chartOptions as EChartsOption)
  }

  if (opts.autoInit) {
    onMounted(chartInit)
  }

  const setOption: (...args: Parameters<ECharts['setOption']>) => void = (
    ...args
  ) => chart.value.setOption(...args)

  const dispatchAction: (
    ...args: Parameters<ECharts['dispatchAction']>
  ) => void = (...args) => chart.value.dispatchAction(...args)

  const resize = () => chart.value.resize()

  return {
    chart: () => {
      return h('div', {
        id,
        ref: (el) => chartRef.value = el,
        class: 'w-full h-full'
      })
    },
    chartInstance: chart,
    option: chartOptions,
    setOption,
    dispatchAction,
    resize,
    chartInit,
    chartRef
  }
}
