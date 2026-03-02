<template>
  <div class="h-[600px]">
    <chart />
  </div>
</template>
<script setup lang="ts">
import { useChart } from '@qiyin/hooks'
import { onActivated, watch, type PropType } from 'vue'
import { findLastIndex, isNil } from 'lodash-es'
import type * as echarts from 'echarts'
import type {
  ProduceTaskOrderDto,
  ProduceFlowProductProdVo
} from '@api/data-contracts'
import type { Task } from '../types'

const props = defineProps({
  tasks: Array as PropType<Task[]>,
  materials: Array as PropType<any[]>,
  widgets: Array as PropType<ProduceFlowProductProdVo[]>
})

const xGap = 30
const yGap = 10
const rowMax = 9
const lineWidth = 2
const widgetStartY = Math.ceil(props.tasks.length / rowMax) * yGap

function getCenter() {
  const mLen = props.materials.length
  const wLen = props.widgets.length
  const tLen = Math.ceil(props.tasks.length / (rowMax - 2))
  const maxCol = Math.max(mLen, wLen, tLen)
  return Math.floor((maxCol - 1) / 2) + (maxCol % 2 === 0 ? 1 : 0)
}

function getY(len, i) {
  const halfLen = Math.floor(len / 2)
  const pos =
    (len % 2 === 0 && i >= halfLen ? 1 : 0) + i + getCenter() - halfLen
  return pos
}
function getXY(len, i) {
  const centerX = Math.floor((rowMax - 1) / 2) + (rowMax % 2 === 0 ? 1 : 0)
  if (len <= rowMax - 2) {
    const halfLen = Math.floor(len / 2)
    const x = (len % 2 === 0 && i >= halfLen ? 1 : 0) + i + centerX - halfLen
    return [x, getCenter()]
  }
  if (i === 0) return [1, getCenter()]
  if (i === len - 1) return [rowMax - 2, getCenter()]
  const colNum = Math.ceil((len - 2) / (rowMax - 4))
  const xi = Math.floor((i - 1) / colNum)
  const yi = Math.floor((i - 1) % colNum)
  const rowNum = Math.ceil((len - 2) / colNum)

  const halfLenX = Math.floor(rowNum / 2)
  const x =
    (rowNum % 2 === 0 && xi >= halfLenX ? 1 : 0) + xi + centerX - halfLenX
  const halfLenY = Math.floor(colNum / 2)
  const y =
    (colNum % 2 === 0 && yi >= halfLenY ? 1 : 0) + yi + getCenter() - halfLenY
  return [x, y]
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

function getMaterials() {
  const data = []
  for (let i = 0; i < props.materials.length; i++) {
    const material = props.materials[i]
    data.push({
      symbol: 'rect',
      symbolSize: [120, 30],
      name: `${material.sourceName}`,
      id: `${material.belongFlowNo}-${material.sourceName}`,
      x: 0,
      y: yGap * getY(props.materials.length, i),
      tooltip: {
        formatter: getFormat([
          [`材料名称`, material.sourceName],
          [`来源大单`, material.belongFlowNo],
          [`材料编码`, material.sourceCode],
          [`货位`, material.repoInfo.huowei],
          [`地址`, material.repoInfo.dizhi],
          [`剩余数量`, material.sourceCount],
          [`供应商`, material.repoInfo.gongyingshang],
          [`备注`, material.sourceRemark]
        ])
      },
      itemStyle: {
        color: 'white',
        borderColor: 'rgb(55, 162, 255)',
        borderWidth: 2
      }
    })
  }
  return data
}

function getProcessItem() {
  const data = []
  for (let i = 0; i < props.tasks.length; i++) {
    const task = props.tasks[i]
    const xy = getXY(props.tasks.length, i)
    data.push({
      symbol: 'diamond',
      symbolSize: [100, 80],
      name: `${i + 1}-${task.processName}`,
      id: `${i + 1}-${task.processName}`,
      x: xGap * xy[0],
      y: yGap * xy[1],
      tooltip: {
        formatter: getFormat([
          [`工艺名称`, task.craftName],
          [`工序名称`, task.processInfo.craftProcessName],
          [`机器名称`, task.machineName],
          [`车间名称`, task.workshopName],
          [`任务数量`, task.orderExtra.taskOrderActualAmount],
          [`任务耗损`, task.orderExtra.taskOrderPlanWaste]
        ])
      },
      itemStyle: {
        color: 'white',
        borderColor: 'rgb(55, 162, 255)',
        borderWidth: 2
      }
    })
  }
  return data
}

function getWidgetItems() {
  const data = []
  for (let i = 0; i < props.widgets.length; i++) {
    const widget = props.widgets[i]
    data.push({
      id: widget.flowProductName,
      symbol: 'circle',
      symbolSize: [120, 40],
      name: widget.flowProductName,
      x: xGap * (rowMax - 1),
      y: yGap * getY(props.widgets.length, i),
      tooltip: {
        formatter: getFormat([
          [`产品名称`, widget.flowProductName],
          [`生产数量`, widget.num],
          [`产品编码`, widget.flowProductCode]
        ])
      },
      itemStyle: {
        color: 'white',
        borderColor: '#818cf8',
        borderWidth: 2
      }
    })
  }
  return data
}

function getLinks(data: any[]) {
  const circleLastIndex = findLastIndex(data, (i) => i.symbol === 'rect')
  const lastIndex = findLastIndex(data, (i) => i.symbol === 'diamond')
  const links = []
  for (let i = 0; i < circleLastIndex + 1; i++) {
    links.push({
      source: data[i].id,
      target: data[circleLastIndex + 1].id
    })
  }
  for (let i = circleLastIndex + 1; i < lastIndex; i++) {
    links.push({
      source: data[i].id,
      target: data[i + 1].id
    })
  }

  for (let i = lastIndex + 1; i < data.length; i++) {
    links.push({
      source: data[lastIndex].id,
      target: data[i].id
    })
  }

  return links
}

function getSeries(): echarts.SeriesOption {
  let data = [...getMaterials(), ...getProcessItem(), ...getWidgetItems()]
  const links = getLinks(data)
  return {
    draggable: true,
    type: 'graph',
    layout: 'none',
    symbolSize: 80,
    roam: true,
    label: {
      show: true
    },
    edgeSymbol: ['circle', 'arrow'],
    edgeSymbolSize: [4, 10],
    edgeLabel: {
      fontSize: 20
    },
    data,
    // links: [],
    links,
    lineStyle: {
      opacity: 0.9,
      width: 2
    }
  }
}

onActivated(() => {
  setOption({
    title: {
      text: '流程图'
    },
    tooltip: {},
    animationDurationUpdate: 1500,
    animationEasingUpdate: 'quinticInOut',
    series: getSeries()
  })
  resize()
})

const { chart, option, setOption, resize } = useChart({
  title: {
    text: '流程图'
  },
  tooltip: {},
  animationDurationUpdate: 1500,
  animationEasingUpdate: 'quinticInOut',
  series: getSeries()
})
</script>
<style lang=""></style>
