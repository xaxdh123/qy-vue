<template>
  <div :id="props.boardId + 'main'" style="width: 100%; height: 400px"></div>
  <chart></chart>
</template>
<script setup>
import { echarts } from '@qiyin/hooks/useChart'
import { onMounted, ref } from 'vue'
import { getCurrentInstance } from 'vue'
import { isNil } from 'lodash-es'
import { useChart } from '@qiyin/hooks'
import { dayjs, ElMessage, ElMessageBox, ElDialog } from 'element-plus'

// const proxy  = getCurrentInstance();
onMounted(() => {
  getChart()
})
const props = defineProps({
  data: {
    type: Array,
    default: []
  },
  boardId: {
    type: Number,
    default: null
  }
})

function getLinks(node) {
  console.log(node)
  if (node.length === 1)
    return [
      {
        source: node[0].name,
        target: node[0].name,
        lineStyle: {
          width: 2
        }
      }
    ]
  const circleLastIndex = 0
  const lastIndex = node.length - 1
  const links = []
  for (let i = 0; i < circleLastIndex + 1; i++) {
    links.push({
      source: node[i].name,
      target: node[circleLastIndex + 1].name,
      lineStyle: {
        width: 2
      }
    })
  }
  for (let i = circleLastIndex + 1; i < lastIndex; i++) {
    links.push({
      source: node[i].name,
      target: node[i + 1].name,
      lineStyle: {
        width: 2
      }
    })
  }

  for (let i = lastIndex + 1; i < node.length; i++) {
    links.push({
      source: node[lastIndex].name,
      target: node[i].name,
      lineStyle: {
        width: 1
      }
    })
  }
  return links
}

const getFormat = (rows) =>
  rows
    .map((row) => {
      return `${row[0]}: ${
        !isNil(row[1]) && row[1] !== ''
          ? `<span style="color: var(--el-color-primary);">${row[1]}</span>`
          : `<span style="color: var(--el-color-danger);">无</span>`
      }`
    })
    .join('<br />')

function getChart() {
  // 基于准备好的dom，初始化echarts实例
  let myChart = echarts.init(document.getElementById(props.boardId + 'main'))
  // 绘制图表
  let cur = 10
  let list = props.data.map((val, index) => ({
    symbol: 'rect',
    symbolSize: [80, 40],
    name: val.fileName,
    x: cur++ * 1000,
    y: 0,
    zlevel: 0,
    itemStyle: {
      color: val.state === 'GC-BOD-COMPL' ? 'green' : 'gray',
      borderColor: val.state === 'GC-BOD-COMPL' ? 'green' : 'gray'
    },
    start: val.fileName,
    end: val.fileName,
    tooltip: {
      formatter: getFormat([
        ['文件名', val.fileName],
        ['备注', val.remark],
        [
          '创建时间',
          dayjs(new Date(val.createTime)).format('YYYY-MM-DD HH:mm:ss')
        ],
        ['状态', val.state],
        ['完成人', val.completeUser]
      ])
    }
  }))

  let link = getLinks(list)
  myChart.setOption({
    title: {
      text: '任务图'
    },
    tooltip: {},
    series: [
      {
        data: [...list],
        draggable: false,
        type: 'graph',
        layout: 'none',
        symbolSize: [10, 10],
        roam: true,
        label: {
          show: true
        },
        edgeSymbol: ['circle', 'arrow'],
        edgeSymbolSize: [4, 10],
        edgeLabel: {
          fontSize: 16
        },
        // lineStyle: {
        //   borderColor: 'blue',
        //   opacity: 0.9,
        //   width: 2
        // },

        links: [...link]
      }
    ]
  })

  window.addEventListener('resize', function () {
    myChart.resize()
  })
}
</script>
