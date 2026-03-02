<template>
  <div class="border border-solid border-gray-200 p-2 rounded">
    <el-table :data="tableData" border style="width: 100%">
      <el-table-column prop="finishedProductName" label="产品" />
      <el-table-column v-for="item in titleList" :key="item.code" :label="item.name"
        ><template #default="{ row }"
          ><span>{{ item.code }}</span></template
        ></el-table-column
      >
      <el-table-column prop="strategyTreeType" label="策略树">
        <template #header>
          {{ tableData[0].strategyTreeType }}
        </template>
        <template #default="{ row }">
          {{ row.strategyTreeName }}
        </template>
      </el-table-column>
      <el-table-column label="其他">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            :disabled="!props.data.morePlanResultCacheKey"
            :loading="moreLoading"
            @click="moreStrategies"
            >查看</el-button
          >
        </template>
      </el-table-column>
      <el-table-column prop="totalPrice" label="含利润价" />
    </el-table>
    <div class="mt-2">
      <item :product="resultData.widgetInfoList" />
    </div>
  </div>
</template>
<script setup name="QuoteDetailIndex" lang="jsx">
import item from "./item";
import { useCol, useCreateInstance } from "@qiyin/hooks";
import { ref, defineProps } from "vue";
import { cloneDeep } from "lodash-es";
import to from "await-to-js";
// import { QuoteAPI } from "@/api/__generated__";
import QuoteDetailIndex from "./index";
import { ElDivider } from "element-plus";
import qyDialog from "@qiyin/components/qyDialog";

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
});
const tableData = ref([]);
const titleList = ref([]);
const resultData = cloneDeep(props.data);
const moreLoading = ref(false);

const createInstance = useCreateInstance();

// async function moreStrategies() {
//   moreLoading.value = true
//   const [err, res] = await to(
//     QuoteAPI.getMorePlanResultCache({
//       cacheKey: props.data.morePlanResultCacheKey
//     })
//   )
//   if (!err) {
//     const { destroy } = createInstance(
//       <qyDialog
//         title="其他策略"
//         width="90vw"
//         class="sm:!w-[100vw]"
//         top="25px"
//         show-fullscreen
//         append-to-body
//         align-center
//         onCancel={() => destroy()}
//         layout={false}
//       >
//         {res.data.map((result, index) => {
//           return (
//             <div>
//               <ElDivider>
//                 <div class="font-bold mb-2 text-xl text-blue-500">
//                   报价结果 {index + 1}
//                 </div>
//               </ElDivider>
//               <QuoteDetailIndex data={result} />
//             </div>
//           )
//         })}
//       </qyDialog>
//     )
//   }
//   moreLoading.value = false
// }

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
console.log();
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
