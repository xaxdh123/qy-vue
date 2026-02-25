<template>
  <div class="h-[600px] w-full">
    <chart />
  </div>
</template>
<script setup>
import { useChart } from "@qiyin/hooks";
import { nextTick } from "vue";

const props = defineProps({
  formula: {
    type: Object,
    default: null,
  },
});

const { chart, setOption, resize } = useChart({
  tooltip: {
    trigger: "axis",
  },
  xAxis: {
    type: "category",
    boundaryGap: false,
  },
  yAxis: {
    type: "value",
  },
  series: [
    {
      type: "line",
    },
  ],
});

function cal() {
  const data = [];
  // const sliced = props.formula.slice(0, -1)
  // const avgLength =
  //   sliced
  //     .map((chunk) => chunk.endNum - chunk.startNum)
  //     .reduce((a, b) => +a + +b, 0) / sliced.length
  // props.formula.forEach((formula) => {
  //   const yValue = calPointValue(
  //     formula.startNum,
  //     formula.startNum,
  //     formula.wasteNumEachThousand,
  //     formula.wasteNumEachPlate
  //   )
  //   let infinite = 10000
  //   if (formula.endNum === '∞') {
  //     if (sliced.length !== 0) {
  //       infinite = formula.startNum + avgLength
  //     }
  //   } else {
  //     infinite = formula.endNum
  //   }
  //   const endYValue = calPointValue(
  //     infinite,
  //     formula.startNum,
  //     formula.wasteNumEachThousand,
  //     formula.wasteNumEachPlate
  //   )
  //   console.log([infinite, endYValue])
  //   data.push([formula.startNum, yValue], [infinite, endYValue])
  // })
  let nameArr = [];
  props.formula.xAxis.sort((a, b) => {
    return a - b;
  });
  props.formula.yAxis.map((item) => {
    item.sort((a, b) => {
      return a - b;
    });
    let arr = [];
    item.map((item2, index) => {
      arr.push([props.formula.xAxis[index], item2]);
    });
    data.push(arr);
  });
  props.formula.formModifyCode.map((item2) => {
    let arr = [];
    let arr2 = [];
    props.formula.attributelist.map((item) => {
      if (item.attrCode == item2) {
        arr2.push(item.attrName);
      }
    });
    // props.formula.table.map((item) => {
    //   item.productOriginMaterialSkuAttrValues.map((item2) => {
    //     if (item2.attrCode == props.formula.formMatchCode) {
    //       item2.attrLimitDevelopValue
    //     }
    //   })
    //   arr.push([Number(item[props.formula.formMatchCode]), Number(item[item2])])
    // })
    nameArr.push(arr2);
  });
  data.map((item) => {
    item.unshift([0, 0]);
  });
  setOption({
    tooltip: {
      trigger: "axis",
      show: true,
    },
    xAxis: {
      type: "value",
      boundaryGap: false,
    },
    yAxis: {
      type: "value",
    },

    legend: {
      data: nameArr.map((i) => i[0]),
    },
    series: data.map((item, index) => {
      return {
        type: "line",
        data: item,
        name: nameArr[index][0],
      };
    }),
  });
}

onMounted(() => {
  cal();
  nextTick(() => {
    resize();
  });
});

// function calPointValue(
//   xPoint,
//   startNum,
//   wasteNumEachThousand,
//   wasteNumEachPlate
// ) {
//   return Number(wasteNumEachPlate) + Number(wasteNumEachThousand * (xPoint - startNum) / 1000)
// }
</script>
<style lang=""></style>
