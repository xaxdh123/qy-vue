import * as echarts from 'echarts/core'
import type { EChartsOption } from 'echarts/types/dist/shared'
import { ref, h, onMounted, unref, type Ref } from 'vue'
import { LineChart, GraphChart } from 'echarts/charts'
// 引入标题，提示框，直角坐标系，数据集，内置数据转换器组件，组件后缀都为 Component
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent,
  DataZoomComponent
} from 'echarts/components'
// 标签自动布局、全局过渡动画等特性
import { LabelLayout, UniversalTransition } from 'echarts/features'
// 引入 Canvas 渲染器，注意引入 CanvasRenderer 或者 SVGRenderer 是必须的一步
import { CanvasRenderer } from 'echarts/renderers'
// 注册必须的组件
echarts.use([
  LineChart,
  GraphChart,
  TitleComponent,
  TooltipComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent,
  DataZoomComponent,
  LabelLayout,
  UniversalTransition,
  CanvasRenderer
])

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
