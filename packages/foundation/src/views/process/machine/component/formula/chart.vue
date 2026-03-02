<template>
  <div class="h-[600px] w-full">
    <chart/>
  </div>
</template>
<script setup>
import {useChart} from '@qiyin/hooks'
import {nextTick} from 'vue'

const props = defineProps({
  formula: {
    type: Object,
    default: null
  }
})

const {chart, setOption, resize} = useChart({
  tooltip: {
    trigger: 'axis'
  },
  xAxis: {
    type: 'category',
    boundaryGap: false
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      type: 'line'
    }
  ]
})

function cal() {
  const data = []
  const sliced = props.formula.slice(0, -1)
  const avgLength =
    sliced
      .map((chunk) => chunk.endNum - chunk.startNum)
      .reduce((a, b) => +a + +b, 0) / sliced.length
  props.formula.forEach((formula) => {
    const yValue = calPointValue(
      formula.startNum,
      formula.startNum,
      formula.wasteNumEachThousand,
      formula.wasteNumEachPlate
    )
    let infinite = 10000
    if (formula.endNum === '∞') {
      if (sliced.length !== 0) {
        infinite = formula.startNum + avgLength
      }
    } else {
      infinite = formula.endNum
    }
    const endYValue = calPointValue(
      infinite,
      formula.startNum,
      formula.wasteNumEachThousand,
      formula.wasteNumEachPlate
    )
    data.push([formula.startNum, yValue], [infinite, endYValue])
  })
  setOption({
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'value',
      boundaryGap: false
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        type: 'line',
        data
      }
    ]
  })
}

onMounted(() => {
  cal()
  nextTick(() => {
    resize()
  })
})

function calPointValue(
  xPoint,
  startNum,
  wasteNumEachThousand,
  wasteNumEachPlate
) {
  return Number(wasteNumEachPlate) + Number(wasteNumEachThousand * (xPoint - startNum) / 1000)
}
</script>
<style lang=""></style>
