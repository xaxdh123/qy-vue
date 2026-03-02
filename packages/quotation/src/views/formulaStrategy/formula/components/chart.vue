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
  resultList: {
    type: Array,
    default: [],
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

  const arr = generateValues(
    Number(props.formula.stopValue),
    Number(props.formula.startValue),
    Number(props.formula.increasingValue)
  );
  const array = [];

  let resultList = props.resultList;
  resultList.map((item, index) => {
    item.inputParamList.map((item2) => {
      if (item2.attr_code == props.formula.attrCode) {
        item.value = item2.attr_value;
      }
    });
  });
  resultList = removeDuplicatesByCode(resultList);
  resultList.map((item) => {
    array.push([Number(item.value), Number(item.formulaResultPrice)]);
  });

  data[0] = array;
  console.log(data);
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
      data: props.formula.attrName,
    },
    series: data.map((item, index) => {
      return {
        type: "line",
        data: item,
        itemStyle: { normal: { label: { show: true } } },
      };
    }),
  });
}
function removeDuplicatesByCode(array) {
  const seen = new Set();
  return array.reduce((acc, item) => {
    if (!seen.has(item.value)) {
      seen.add(item.value);
      acc.push(item);
    }
    return acc;
  }, []);
}
onMounted(() => {
  cal();
  nextTick(() => {
    resize();
  });
});

function generateValues(maxValue, startValue, increment) {
  const values = [];
  let currentValue = startValue;

  while (currentValue <= maxValue) {
    values.push(currentValue);
    currentValue += increment;
  }

  // 如果最后一个值超过了最大值，用最大值代替
  if (values[values.length - 1] > maxValue) {
    values[values.length - 1] = maxValue;
  }

  return values;
}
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
