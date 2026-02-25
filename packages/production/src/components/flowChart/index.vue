<template>
  <div class="flow-chart-container relative" style="width: 100%; height: 100%">
    <div
      ref="chartRef"
      class="chart-container !w-full min-h-[400px]"
      v-loading="loading"
      element-loading-background="rgba(255, 255, 255, 0.7)"
    ></div>
  </div>
</template>
<script setup lang="tsx">
import type { PropType } from 'vue'
import { onMounted, ref, nextTick, onBeforeUnmount, shallowRef } from 'vue'
import to from 'await-to-js'
import { ProduceAPI } from '@api/index'
import { useMessage } from '@qiyin/hooks'
import { findLastIndex, isNil, uniq, uniqueId, debounce } from 'lodash-es'
import type { FlowNode, ProduceFlowProductProd } from '@api/data-contracts'
import type { GraphSeriesOption } from 'echarts'
import type { ElementType } from '@qiyin/types'
import { ProduceArrangeOrderSource } from '@api/data-contracts'
import { forEach, groupBy } from 'lodash-es'
import dayjs from 'dayjs'
import { noPrefixCode } from '@qiyin/utils'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

// 注册必要的组件
const emit = defineEmits(['close', 'select-widgets', 'select-tasks'])
const msg = useMessage()
const props = defineProps({
  open: Boolean as PropType<boolean>,
  flowProduceNo: String as PropType<string>,
  code: String as PropType<string>,
  getApi: Function as PropType<Function>,
  scaleX: Number as PropType<number>,
  scaleY: Number as PropType<number>,
  chartWidth: Number as PropType<number>,
  chartHeight: Number as PropType<number>,
  selectable: Boolean as PropType<boolean>
})

const loading = ref(true)
const allNodesData = ref([])
const chartRef = ref(null)
const chartInstance = shallowRef(null)
const resizeTimer = ref(null)

type NodeList = Record<string, FlowNode>
type NodeOptions = GraphSeriesOption & {
  _task?: Record<string, any>
  _parent?: NodeOptions[]
  _material?: Record<string, any>
  _widget?: Record<string, any>
  _uuid: string
  from?: string
  x?: number
  y?: number
  id?: string
}
type ArrangeNode = FlowNode & {
  completeProd: {
    [x: number]: FlowNode['completeProd'][number] & { arrangeNo: string }
  }
  completeSource: {
    [x: number]: FlowNode['completeSource'][number] & { arrangeNo: string }
  }
  completeTask: {
    [x: number]: FlowNode['completeTask'][number] & { arrangeNo: string }
  }
  prod: {
    [x: number]: FlowNode['prod'][number] & { arrangeNo: string }
  }
  source: {
    [x: number]: FlowNode['source'][number] & { arrangeNo: string }
  }
  task: {
    [x: number]: FlowNode['task'][number] & { arrangeNo: string }
  }
  start_x: number
  start_y: number
  width: number
  height: number
  arrange_no: string
  task_col_num: number
  top: number
}

const chartConfig = {
  chartWidth: props.chartWidth,
  chartHeight: props.chartHeight,
  rowMax: 7,
  symbolSize: [60, 25] as [number, number],
  symbolSize2: [65, 35] as [number, number],
  widgetShape2: 'path://m2,30l15,-27l45,0l15,27l-15,27l-45,0l-15,-27z',
  widgetShape:
    'path://m80,20l-10,-20l-60,0c-5,0 -10,10 -10,20c0,10 5,20 10,20l60,0l10,-20z',
  processShape: 'path://m0,0l70,0l10,20l-10,20l-70,0l10,-20l-10,-20z',
  materialShape: 'rect',
  materialShape2:
    'path://m0,20l10,-20l60,0c5,0 10,10 10,20c0,10 -5,20 -10,20l-60,0l-10,-20z',
  completeNodeColor: 'rgb(22, 163, 74)',
  completeLineColor: 'rgb(22, 163, 74)',
  normalNodeColor: 'rgb(37, 99, 235)',
  normalLineColor: 'rgb(37, 99, 235)',
  select: 'rgb(2, 132, 199)',
  unSelect: 'rgb(148, 163, 184)',
  shadowColor: 'rgba(0, 0, 0, 0.3)',
  hoverBorderWidth: 3,
  normalBorderWidth: 2,
  completeBorderWidth: 4,
  effectAnimateTime: 1500
} as const

// 初始化图表配置
const defaultOption = {
  tooltip: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderColor: '#e2e8f0',
    borderWidth: 1,
    padding: 12,
    textStyle: {
      color: '#334155',
      fontSize: 12
    }
  },
  animationDurationUpdate: chartConfig.effectAnimateTime,
  animationEasingUpdate: 'elasticOut',
  series: [
    {
      data: [],
      draggable: false,
      type: 'graph',
      layout: 'none',
      symbolSize: chartConfig.symbolSize as [number, number],
      roam: true,
      force: {
        repulsion: 120,
        edgeLength: 100
      },
      label: {
        show: true,
        position: 'inside',
        formatter: '{b}',
        fontSize: 10,
        fontWeight: 'bold',
        color: '#333'
      },
      emphasis: {
        focus: 'adjacency',
        itemStyle: {
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.3)',
          borderWidth: chartConfig.hoverBorderWidth
        }
      },
      edgeSymbol: ['none', 'arrow'],
      edgeSymbolSize: [4, 10],
      edgeLabel: {
        fontSize: 10,
        formatter: '{c}'
      },
      lineStyle: {
        opacity: 0.9,
        width: 2,
        curveness: 0
      }
    }
  ],
  dataZoom: {
    disabled: null
  }
}

// 初始化图表
function initChart() {
  if (chartInstance.value) {
    chartInstance.value.dispose()
  }

  if (chartRef.value) {
    // 确保容器有正确的尺寸
    const container = chartRef.value
    if (!container.clientWidth || !container.clientHeight) {
      container.style.width = `${props.chartWidth || 800}px`
      container.style.height = `${props.chartHeight || 600}px`
    }

    // 初始化图表实例
    chartInstance.value = echarts.init(container)
    chartInstance.value.setOption(defaultOption)

    // 添加窗口大小变化监听
    window.addEventListener('resize', handleResize)
  }
}

// 使用debounce包装init函数，避免短时间内多次调用
const debouncedInit = debounce(async function () {
  loading.value = true
  const [err, res]: [any, any] = await to(
    props.getApi({ [props.code]: props.flowProduceNo })
  )
  if (err) {
    loading.value = false
    return
  }

  Object.values(res.data).forEach((i: any) => {
    if (!i.task.length) {
      i.task.push({
        processName: '无',
        taskOrderNo: '--------',
        orderExtra: {
          taskOutgoNo: '--------'
        },
        craftAttrList: []
      })
    }
  })

  // 初始化图表
  initChart()
  setChart(res.data)

  // 创建缓存对象
  const widgetCache = new Map()
  const parentCache = new Map()

  nextTick(() => {
    if (chartInstance.value) {
      chartInstance.value.on('click', (params) => {
        if (!props.selectable) return
        const clickedNode = params.data as NodeOptions

        // 只允许点击任务单和原材料节点
        if (!clickedNode._material && !clickedNode._task) {
          msg('mouse', '请选择工序、材料或产品节点', {
            type: 'warning'
          })
          return
        }

        let widgetItems: NodeOptions[] = []
        let taskList: any[] = []

        // 判断节点类型并查找相关的WidgetItems
        if (clickedNode.symbol === chartConfig.processShape) {
          // 如果是processItem，递归查找其子节点中的widgetItems
          widgetItems = findChildWidgets(clickedNode, widgetCache)
          // 获取相关任务单
          if (widgetItems.length > 0) {
            const fromValue = widgetItems[0].from
            taskList = allNodesData.value.filter(
              (i) =>
                i.from === fromValue && i.symbol === chartConfig.processShape
            )
          }
        } else if (
          clickedNode.symbol === chartConfig.materialShape ||
          clickedNode.symbol === chartConfig.materialShape2
        ) {
          // 如果是materialItem，查找其父节点链中的widgetItems
          widgetItems = findParentWidgets(clickedNode, parentCache)
          // 获取相关任务单
          if (widgetItems.length > 0) {
            const fromValue = widgetItems[0].from
            taskList = allNodesData.value.filter(
              (i) =>
                i.from === fromValue && i.symbol === chartConfig.processShape
            )
          }
        }

        // 发出事件，传递找到的widgetItems和任务单列表
        emit(
          'select-widgets',
          widgetItems.map((item) => item._widget),
          clickedNode._widget || clickedNode._material || clickedNode._task,
          taskList
        )

        const parents = getNodeParentList(clickedNode)
        const option = chartInstance.value.getOption()
        const parentIds = parents.map((i) => i._uuid)
        const widgetIds = widgetItems.map((i) => i._uuid)

        // 创建查找集合，提高查找效率
        const parentIdSet = new Set(parentIds)
        const widgetIdSet = new Set(widgetIds)

        // 使用requestAnimationFrame优化渲染性能
        requestAnimationFrame(() => {
          // 获取当前选项
          const option = chartInstance.value.getOption()

          // 批量处理节点样式
          option.series[0].data.forEach((i) => {
            if (widgetIdSet.has(i._uuid)) {
              // 将找到的widgetItems改为红色
              i.itemStyle.borderColor = 'rgb(255, 0, 0)'
            } else if (parentIdSet.has(i._uuid)) {
              i.itemStyle.borderColor = chartConfig.select
            } else {
              i.itemStyle.borderColor = chartConfig.unSelect
            }
          })

          // 批量处理连线样式
          option.series[0].links.forEach((i) => {
            if (i._target && widgetIdSet.has(i._target._uuid)) {
              // 将连接到widgetItems的线也改为红色
              i.lineStyle.color = 'rgb(255, 0, 0)'
            } else if (i._target && parentIdSet.has(i._target._uuid)) {
              i.lineStyle.color = chartConfig.select
            } else {
              i.lineStyle.color = chartConfig.unSelect
            }
          })

          // 使用增量更新，只更新样式变化
          chartInstance.value.setOption({
            series: [
              {
                type: 'graph',
                data: option.series[0].data,
                links: option.series[0].links
              }
            ]
          })
        })
      })
    }
  })

  loading.value = false
}, 300)

async function init() {
  debouncedInit()
}

// 处理窗口大小变化
function handleResize() {
  if (chartInstance.value) {
    // 使用防抖处理频繁的resize事件
    if (resizeTimer.value) clearTimeout(resizeTimer.value)
    resizeTimer.value = setTimeout(() => {
      chartInstance.value.resize()
    }, 100)
  }
}

// 设置图表选项
function setChartOption(option, notMerge = false) {
  if (chartInstance.value) {
    // 确保 series 是数组格式
    if (option.series && !Array.isArray(option.series)) {
      const seriesData = option.series.data || []
      const seriesLinks = option.series.links || []

      option.series = [
        {
          type: 'graph',
          layout: 'none',
          data: seriesData,
          links: seriesLinks,
          roam: true,
          // 增加节点间距
          force: {
            repulsion: 120,
            edgeLength: 100
          },
          symbolSize: chartConfig.symbolSize,
          label: {
            show: true,
            position: 'inside',
            formatter: '{b}',
            fontSize: 10,
            fontWeight: 'bold',
            color: '#333'
          },
          edgeSymbol: ['none', 'arrow'],
          edgeSymbolSize: [4, 10],
          lineStyle: {
            opacity: 0.9,
            width: 2,
            curveness: 0
          }
        }
      ]
    }

    chartInstance.value.setOption(option, {
      notMerge,
      replaceMerge: ['series']
    })
  }
}

// 组件卸载前清理事件监听
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  if (resizeTimer.value) {
    clearTimeout(resizeTimer.value)
    resizeTimer.value = null
  }
  if (chartInstance.value) {
    chartInstance.value.dispose()
    chartInstance.value = null
  }
})

function getNodeParentList(node: NodeOptions, list = []): NodeOptions[] {
  if (!node) return list

  // 使用迭代代替递归，避免栈溢出
  const stack = [node]
  const visited = new Set()

  while (stack.length > 0) {
    const current = stack.pop()
    if (!current || visited.has(current._uuid)) continue

    visited.add(current._uuid)
    list.push(current)

    if (current._parent?.length) {
      for (const parent of current._parent) {
        if (!visited.has(parent._uuid)) {
          stack.push(parent)
        }
      }
    }
  }

  return list
}

init()

function setChart(data: NodeList) {
  const layers = getFlowLayers(null, data as Record<string, ArrangeNode>, 0)

  for (let index = 0; index < layers.length; index++) {
    layers[index] = layers[index].filter((v) => {
      const top = Math.max(
        ...v.prod.map((p) =>
          Math.max(
            ...layers.map((ls, index2) =>
              ls.find((l) =>
                l.source.find((s) => p.flowProductCode === s.sourceCode)
              )
                ? index2
                : -1
            )
          )
        )
      )

      if (top + 1 != index) {
        if (top + 2 > layers.length) layers[top + 1] = [v]
        else layers[top + 1].push(v)
      }
      return top + 1 == index
    })
  }
  layers.reverse()

  let max_h = layers
    .map((cs) => cs.map((c) => c.height).reduce((a, b) => a + b), 0)
    .reduce((a, b) => Math.max(a, b), 0)
  let sum_x = 0
  for (const nodes of layers) {
    let max_cur = nodes.map((c) => c.height).reduce((a, b) => a + b, 0)
    let sum_y = (max_h - max_cur) / 2
    let max_w = 0
    for (const node of nodes) {
      node.start_x = sum_x
      node.start_y = sum_y
      sum_y += node.height
      max_w = Math.max(node.width, max_w)
    }
    // 增加水平间距
    sum_x += max_w + 2
  }

  // 增加节点间距，调整缩放比例
  const scale_x =
    Math.ceil(
      chartConfig.chartWidth /
        layers.map((ls) => ls[0].width).reduce((a, b) => a + b, 0)
    ) *
    props.scaleX *
    1.2
  const scale_y =
    Math.ceil(
      chartConfig.chartHeight /
        layers
          .map((ls) => ls.map((l) => l.height).reduce((a, b) => a + b), 0)
          .reduce((a, b) => Math.max(a, b), 0)
    ) *
    props.scaleY *
    1.2

  const series = layers.map((l) =>
    l.map((node) => {
      const nodes = [
        ...getMaterials(node),
        ...getProcessItem(node),
        ...getWidgetItems(node)
      ]
      return { data: nodes, links: getLinks(nodes) }
    })
  )
  const allNodes: NodeOptions[] = series
    .map((i) => i.map((j) => j.data))
    .flat(2)
  allNodesData.value = allNodes
  allNodes.forEach((n) => {
    n.x *= scale_x
    n.y *= scale_y
  })
  const allLinks = series.map((i) => i.map((j) => j.links)).flat(2)
  const filter = setProdAsMaterialLinks(allNodes, layers)
  Map.groupBy(filter, (f) => f.src.from).forEach((k, _) => {
    const uniq = new Set()
    k = k.filter((v) => (uniq.has(v.src.id) ? false : uniq.add(v.src.id)))
    let ys = k.sort((n1, n2) => n1['s_h'] - n2['s_h']).map((n) => n.src.y)

    k.sort((n1, n2) => n1['w_h'] - n2['w_h']).forEach(
      (x, i) => (allNodes.find((x2) => x2.id === x.src.id)['y'] = ys[i])
    )
  })

  const completeNodes = setCompleteNodes(allNodes, layers)
  setCompleteLinks(completeNodes, [...allLinks, ...filter])
  const groups = []

  layers.forEach((l) =>
    l.forEach((n) => {
      const x1 = (n.start_x + (n.width - 1) * 0.5) * scale_x
      const y1 = (n.start_y + (n.height - 1) + 0.6) * scale_y
      const w1 = n.width * 0.2 * scale_x
      const h1 = 20
      groups.push({
        symbol: 'rect',
        symbolSize: [w1, h1],
        name: n.arrange_no,
        x: x1,
        y: y1,
        zlevel: 0,
        itemStyle: {
          color: `rgb(${255 - Math.floor(Math.random() * 50)},${
            255 - Math.floor(Math.random() * 50)
          },${255 - Math.floor(Math.random() * 50)})`,
          opacity: 0.5
        }
      })
    })
  )
  const tip1 = {
    symbol: 'rect',
    symbolSize: [100, 20],
    name: '已完成',
    x: 0,
    y: -120,
    zlevel: 0,
    itemStyle: {
      color: chartConfig.completeNodeColor
    }
  }
  const tip2 = {
    symbol: 'rect',
    symbolSize: [100, 20],
    name: '待生产',
    x: scale_x,
    y: -120,
    zlevel: 0,
    itemStyle: {
      color: chartConfig.normalNodeColor
    }
  }

  // 调整图表大小
  handleResize()

  // 设置图表数据
  setChartOption({
    dataZoom: [
      {
        disabled: true
      }
    ],
    series: {
      data: [...allNodes, ...groups, tip1, tip2],
      links: [...allLinks, ...filter]
    }
  })
}

function getFlowLayers(
  source: ProduceArrangeOrderSource,
  nodeList: Record<string, ArrangeNode>,
  step: number,
  layers: ArrangeNode[][] = []
): ArrangeNode[][] {
  if (nodeList && Object.keys(nodeList).length === 1 && source == null) {
    const [arrangeNo, item] = Object.entries(nodeList)[0]
    ;(item.task_col_num = Math.max(
      1,
      Math.ceil(Math.abs(item.task.length - 2) / (chartConfig.rowMax - 4))
    )),
      (item.height = Math.max(
        item.prod.length,
        item.source.length,
        item.task_col_num
      )),
      (item.width = Math.ceil((item.task.length - 2) / item.task_col_num) + 4),
      (item.arrange_no = arrangeNo),
      (layers[step] = [item])
    return layers
  }
  for (const [arrangeNo, item] of Object.entries(nodeList)) {
    var is_source = false
    if (source) {
      const index = item.prod.findIndex(
        (i) => i.flowProductCode === source.sourceCode
      )
      is_source = index > -1
    } else {
      const index = item.prod.findIndex((i) => i.parentProductId === null)
      is_source = index > -1
    }
    if (is_source) {
      layers[step] = layers[step] || []
      if (!layers[step].includes(item)) {
        ;(item.task_col_num = Math.max(
          1,
          Math.ceil(Math.abs(item.task.length - 2) / (chartConfig.rowMax - 4))
        )),
          (item.height = Math.max(
            item.prod.length,
            item.source.length,
            item.task_col_num
          )),
          (item.width =
            Math.ceil((item.task.length - 2) / item.task_col_num) + 4),
          (item.arrange_no = arrangeNo),
          layers[step].push(item)
      }
      delete nodeList[item.arrange_no]
      for (let wid of item.source) {
        getFlowLayers(wid, nodeList, step + 1, layers)
      }
    }
  }
  return layers
}

const getFormat = (rows: any[]) =>
  rows
    .map((row) => {
      return `${row[0]}: ${
        !isNil(row[1]) && row[1] !== ''
          ? `<span style="color: var(--el-color-primary);">${row[1]}</span>`
          : `<span style="color: var(--el-color-danger);">无</span>`
      }`
    })
    .join('<br />')

function getMaterials(node: ArrangeNode) {
  let length = node.source.length
  if (length % 2 == 1) {
    const center_index = (length - 1) / 2
    if (node.source[center_index]?.taskOrderNo) {
      const index_no_task = node.source.findIndex((v) => !v.taskOrderNo)
      if (index_no_task >= 0) {
        let temp = node.source[index_no_task]
        node.source.splice(index_no_task, 1, node.source[center_index])
        node.source.splice(center_index, 1, temp)
      }
    }
  }

  return node.source.map((material, i) => {
    let y = (node.height - 1) / 2 - (length - 1) / 2 + i
    return {
      _uuid: uniqueId(),
      _material: material,
      symbol: material.isHalfProduct
        ? chartConfig.materialShape2
        : chartConfig.materialShape,
      symbolSize: chartConfig.symbolSize,
      name: `${material.sourceName}`,
      id: 's:' + material.sourceId + '-' + node.arrange_no,
      x: node.start_x,
      y: y + node.start_y,
      zlevel: 10,
      tooltip: {
        trigger: 'item' as const,
        formatter: getFormat([
          ['材料编码', material.sourceCode],
          ['材料名称', material.sourceName],
          ['来源大单', material.belongFlowNo],
          [
            '状态',
            ['采购中', '缺货中', '已采购', '已生产', '库存充足'][
              material.curStatus - 1
            ]
          ],
          [
            '上机尺寸',
            material.sourceWidth
              ? material.sourceLength + 'x' + material.sourceWidth
              : '-'
          ],
          [
            '买纸尺寸',
            material.pagerWidth
              ? material.pagerLength + 'x' + material.pagerWidth
              : '-'
          ],
          [
            '预估/实际数量',
            (material.sourceNeedCount ?? '-') +
              '/' +
              (material.sourceRealCount ?? '-')
          ],
          ['备注', material.sourceRemark]
        ])
      },
      itemStyle: {
        color: '#f8fafc',
        borderColor: chartConfig.normalNodeColor,
        borderWidth: chartConfig.normalBorderWidth,
        borderRadius: 4,
        shadowBlur: 5,
        shadowColor: chartConfig.shadowColor,
        shadowOffsetX: 0,
        shadowOffsetY: 2
      },
      emphasis: {
        itemStyle: {
          borderWidth: chartConfig.hoverBorderWidth,
          shadowBlur: 10
        },
        scale: true
      },
      from: node.arrange_no
    }
  })
}

function getProcessItem(node: ArrangeNode) {
  let length = node.task.length

  return node.task.map((task, i) => {
    let x = 0
    let y = (node.height - 1) / 2
    if (node.task_col_num === 1 || i === 0) {
      x = i + 1
    } else if (i === length - 1) {
      x = node.width - 2
    } else {
      x = Math.floor((i - 1) / node.task_col_num) + 2
      y =
        y -
        (node.task_col_num - 1) / 2 +
        Math.floor((i - 1) % node.task_col_num)
    }
    return {
      _task: task,
      _uuid: uniqueId(),
      symbol: chartConfig.processShape,
      symbolSize: chartConfig.symbolSize2,
      name: `..${task.taskOrderNo.substring(task.taskOrderNo.length - 6)}:\n${
        task.processName.length > 4
          ? task.processName.substring(0, 4) + '..'
          : task.processName
      }`,
      id: 't:' + task.taskOrderNo + '-' + node.arrange_no,
      x: x + node.start_x,
      y: y + node.start_y,
      zlevel: 10,
      tooltip: {
        trigger: 'item' as const,
        formatter: getFormat([
          ['任务单号', task.taskOrderNo],
          ['外发单号', task.orderExtra.taskOutgoNo],
          ['任务状态', task.orderExtra.statusName],
          [
            '工艺信息',
            Array.from(
              new Set(
                task.craftAttrList?.map((c) => c.craftVo.craftAttrName) ?? []
              )
            ).join(',')
          ],
          ['工序名称', task.processName],
          ['机器名称', task.machineName],
          ['车间名称', task.workshopName],
          [
            '实际/预估到手',
            task.orderExtra.taskOrderRealInputCount +
              '/' +
              task.orderExtra.taskOrderPlanInputCount
          ],
          [
            '实际/预估完成',
            task.orderExtra.taskOrderRealOutputCount +
              '/' +
              task.orderExtra.taskOrderPlanOutputCount
          ],
          [
            '预估工期',
            dayjs(new Date(task.orderExtra.taskOrderPlanStartTime)).format(
              'YYYY-MM-DD HH:mm:ss'
            )
          ],
          [
            '完成时间',
            task.orderExtra.taskOrderActualEndTime
              ? dayjs(new Date(task.orderExtra.taskOrderActualEndTime)).format(
                  'YYYY-MM-DD HH:mm:ss'
                )
              : '-'
          ],
          [
            '开始时间',
            task.orderExtra.taskOrderActualStartTime
              ? dayjs(
                  new Date(task.orderExtra.taskOrderActualStartTime)
                ).format('YYYY-MM-DD HH:mm:ss')
              : '-'
          ],
          [
            '操作时间',
            task.orderRecordList?.[0]?.taskOperatorTime
              ? dayjs(
                  new Date(task.orderRecordList?.[0]?.taskOperatorTime)
                ).format('YYYY-MM-DD HH:mm:ss')
              : '-'
          ],
        ])
      },
      itemStyle: {
        color: '#f8fafc',
        borderColor: chartConfig.normalNodeColor,
        borderWidth: chartConfig.normalBorderWidth,
        shadowBlur: 5,
        shadowColor: chartConfig.shadowColor,
        shadowOffsetX: 0,
        shadowOffsetY: 2
      },
      emphasis: {
        itemStyle: {
          borderWidth: chartConfig.hoverBorderWidth,
          shadowBlur: 10
        },
        scale: true
      },
      from: node.arrange_no
    }
  })
}

function getWidgetItems(node: ArrangeNode) {
  let length = node.prod.length
  return node.prod.map((widget, i) => {
    let y = (node.height - 1) / 2 - (length - 1) / 2 + i
    return {
      _uuid: uniqueId(),
      _widget: widget,
      symbol: widget.parentProductId
        ? chartConfig.widgetShape
        : chartConfig.widgetShape2,
      symbolSize: chartConfig.symbolSize,
      name: `${widget.flowProductName}`,
      id: 'w:' + widget.flowProductId + '-' + node.arrange_no,
      x: node.width - 1 + node.start_x,
      y: y + node.start_y,
      zlevel: 10,
      tooltip: {
        trigger: 'item' as const,
        formatter: getFormat([
          [`产品名称`, widget.flowProductName],
          [`产品编码`, widget.flowProductCode],
          [
            `产出状态`,
            [
              '未开始',
              '已制版',
              '已放料',
              '已采购',
              '已录单',
              '生产中',
              '已生产',
              '全部完成'
            ][widget.curStatus]
          ],
          [`预估产出`, widget.planCount],
          [`实际产出`, widget.realCount],
          [`产出类型`, widget.productTypeName]
        ])
      },
      itemStyle: {
        color: '#f8fafc',
        borderColor: chartConfig.normalNodeColor,
        borderWidth: chartConfig.normalBorderWidth,
        shadowBlur: 5,
        shadowColor: chartConfig.shadowColor,
        shadowOffsetX: 0,
        shadowOffsetY: 2
      },
      emphasis: {
        itemStyle: {
          borderWidth: chartConfig.hoverBorderWidth,
          shadowBlur: 10
        },
        scale: true
      },
      from: node.arrange_no
    }
  })
}

function setParent(node: NodeOptions, parent: NodeOptions) {
  node._parent = node._parent ?? []
  node._parent.push(parent)
}

function getLinks(node: NodeOptions[]) {
  const circleLastIndex = findLastIndex(
    node,
    (i) =>
      i.symbol === chartConfig.materialShape ||
      i.symbol === chartConfig.materialShape2
  )
  const lastIndex = findLastIndex(
    node,
    (i) => i.symbol === chartConfig.processShape
  )

  const links = []
  for (let i = 0; i < circleLastIndex + 1; i++) {
    if (node[i]._material?.taskOrderNo) {
      const targetNode = node.find(
        (j) => j._task?.taskOrderNo === node[i]._material.taskOrderNo
      )
      if (targetNode) {
        links.push({
          source: node[i].id,
          target: targetNode.id,
          lineStyle: {
            color: chartConfig.normalLineColor,
            width: 2,
            curveness: 0
          },
          _source: node[i],
          _target: targetNode
        })
        setParent(targetNode, node[i])
      }
    } else {
      links.push({
        source: node[i].id,
        target: node[circleLastIndex + 1].id,
        lineStyle: {
          color: chartConfig.normalLineColor,
          width: 2,
          curveness: 0
        },
        _source: node[i],
        _target: node[circleLastIndex + 1]
      })
      setParent(node[circleLastIndex + 1], node[i])
    }
  }
  for (let i = circleLastIndex + 1; i < lastIndex; i++) {
    links.push({
      source: node[i].id,
      target: node[i + 1].id,
      lineStyle: {
        color: chartConfig.normalLineColor,
        width: 2,
        curveness: 0
      },
      _source: node[i],
      _target: node[i + 1]
    })
    setParent(node[i + 1], node[i])
  }

  for (let i = lastIndex + 1; i < node.length; i++) {
    links.push({
      source: node[lastIndex].id,
      target: node[i].id,
      lineStyle: {
        color: chartConfig.normalLineColor,
        width: 2,
        curveness: 0
      },
      _source: node[lastIndex],
      _target: node[i]
    })
    setParent(node[i], node[lastIndex])
  }
  return links
}

function setProdAsMaterialLinks(
  allNodes: NodeOptions[],
  layers: ArrangeNode[][]
) {
  function getSourceNode(id) {
    for (let layer of layers)
      for (let item of layer) {
        let index = item.source.findIndex(
          (s) => 's:' + s.sourceId + '-' + item.arrange_no === id
        )
        if (index > -1) return [item.source[index], index]
      }
  }

  function getWidgetNode(code: string, node) {
    let result = []
    for (let layer of layers) {
      let height = 0
      for (let item of layer) {
        let index = item.prod.findIndex(
          (s) =>
            s.flowProductCode === code &&
            s.flowProductId == node._material.widgetId
        )
        if (index === -1) {
          height += item.prod.length
        } else {
          height += index
          result.push([item.prod[index], height, item])
        }
      }
    }
    return result
  }
  let result = []
  const prodNodes = allNodes.filter((node) => node._widget)
  prodNodes.forEach((node) => {
    const materialNodes = allNodes
      .filter((i) => i._material)
      .filter((i) => i._material.sourceCode === node._widget.flowProductCode)
    materialNodes.forEach((t) => {
      setParent(t, node)
    })
  })

  allNodes
    .filter((node) => node.symbol === chartConfig.materialShape2)
    .forEach((node) => {
      let source = getSourceNode(node.id)

      getWidgetNode(source[0]['sourceCode'], node).forEach((v) => {
        const fromProd = allNodes.find(
          (node) =>
            node._widget && node._widget.flowProductId === v[0].flowProductId
        )

        result.push({
          source: 'w:' + v[0]['flowProductId'] + '-' + v[2].arrange_no,
          target: node.id,
          _source: fromProd,
          _target: node,
          s_h: source[1],
          w_h: v[1],
          src: node,
          lineStyle: {
            color: chartConfig.normalLineColor,
            width: 2,
            curveness: 0
          }
        })
      })
    })
  return result
}

function getCompleteList(allNodes: NodeOptions[], layers: ArrangeNode[][]) {
  const completeList = []
  ;['completeProd', 'completeSource', 'completeTask'].forEach((i) =>
    layers.forEach((layer) =>
      layer.forEach((j) =>
        completeList.push(
          ...j[i].map((v) => {
            return {
              ...v,
              arrange_no: j.arrange_no
            }
          })
        )
      )
    )
  )
  return completeList
}

function setCompleteNodes(allNodes: NodeOptions[], layers: ArrangeNode[][]) {
  const completeList = getCompleteList(allNodes, layers)
  return completeList.map((item) => {
    const node = getNodeByItem(item, allNodes)
    node.itemStyle.borderColor = chartConfig.completeNodeColor
    node.itemStyle.borderWidth = chartConfig.completeBorderWidth
    return node
  })
}

function setCompleteLinks(
  completeNodes: NodeOptions[],
  allLinks: ElementType<NodeOptions['links']>[]
) {
  allLinks
    .filter((link) => {
      const findtarget = completeNodes.find((node) => node.id == link.target)
      const findsource = completeNodes.find((node) => node.id == link.source)
      return findtarget && findsource
    })
    .forEach((link) => {
      link.lineStyle = {
        color: chartConfig.completeLineColor,
        width: 3,
        type: 'solid',
        opacity: 0.9,
        curveness: 0
      }
    })
}

function getNodeByItem(item: any, allNodes: NodeOptions[]) {
  const id =
    (item.hasOwnProperty('flowProductId')
      ? 'w:' + item.flowProductId
      : item.hasOwnProperty('sourceId')
        ? 's:' + item.sourceId
        : 't:' + item.taskOrderNo) +
    '-' +
    item.arrange_no

  return allNodes.find((node) => {
    return node.id === id
  })
}

// 优化findChildWidgets函数，使用缓存减少重复计算
function findChildWidgets(node: NodeOptions, cache = new Map()): NodeOptions[] {
  // 如果已经计算过，直接返回缓存结果
  if (cache.has(node._uuid)) {
    return cache.get(node._uuid)
  }

  // 如果当前节点是widgetItem，返回它
  if (node._widget) {
    const result = [node]
    cache.set(node._uuid, result)
    return result
  }

  // 在allNodesData中找到所有以当前节点为parent的节点
  const children = allNodesData.value.filter((n) =>
    n._parent?.some((p) => p._uuid === node._uuid)
  )

  // 递归查找每个子节点
  const result = children.flatMap((n) => findChildWidgets(n, cache))
  cache.set(node._uuid, result)
  return result
}

// 优化findParentWidgets函数，使用缓存减少重复计算
function findParentWidgets(
  node: NodeOptions,
  cache = new Map()
): NodeOptions[] {
  // 如果已经计算过，直接返回缓存结果
  if (cache.has(node._uuid)) {
    return cache.get(node._uuid)
  }

  if (!node._parent?.length) {
    cache.set(node._uuid, [])
    return []
  }

  const widgets = []
  for (const parent of node._parent) {
    if (parent._widget) {
      widgets.push(parent)
    } else {
      widgets.push(...findParentWidgets(parent, cache))
    }
  }

  cache.set(node._uuid, widgets)
  return widgets
}
</script>
