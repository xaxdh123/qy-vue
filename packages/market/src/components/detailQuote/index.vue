<template>
  <div class="border border-solid border-gray-200 p-2 rounded">
    <el-table :data="tableData" border style="width: 100%">
      <el-table-column prop="finishedProductName" label="产品" />
      <el-table-column v-for="item in titleList" :key="item.code" :label="item.name"
        ><template #default="{ row }"
          ><span>{{ item.code }}</span></template
        ></el-table-column
      >
      <el-table-column prop="strategyOrgName" label="策略组" />
      <el-table-column prop="totalPrice" label="总价" />
    </el-table>
    <div class="mt-2">
      <item :product="[resultData.widgetInfo]" />
    </div>
  </div>
  <template v-if="resultData.morePlanList.length">
    <el-divider> 更多计划 </el-divider>
    <div class="border border-solid border-gray-200 p-2 rounded">
      <div class="mt-2" v-for="plan in resultData.morePlanList">
        <item :product="[plan]" />
      </div>
    </div>
  </template>
</template>
<script setup>
import item from "./item";
import { useCol } from "@qiyin/hooks";
import { ref, defineProps } from "vue";
import { cloneDeep } from "lodash-es";

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});
const tableData = ref([]);
const titleList = ref([]);
const resultData = cloneDeep(props.data);
console.log(props.data);
provide("combCacheKey", props.data.widgetInfo.combCacheKey);

resultData.mainPlanHeaderVO.ownerAttrList.map((item) => {
  if (item.basicAttrCode) {
    let obj = {
      name: item.basicAttrName,
      code: item.basicAttrValue,
    };
    titleList.value.push(obj);
  }
});
tableData.value[0] = resultData.mainPlanHeaderVO;
// if (resultData.nextResult.length) {
//   resultData.mainPlanHeaderVO.ownerAttrList.map((item) => {
//     if (item.basicAttrCode) {
//       let obj = {
//         name: item.basicAttrName,
//         code: item.basicAttrValue
//       }
//       titleList2.value.push(obj)
//     }
//   })
//   tableData2.value[0] = resultData.mainPlanHeaderVO
// }
</script>
<style></style>
