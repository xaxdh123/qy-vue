<template>
  <div>
    <el-table
      :data="actual"
      border
      style="width: 94%; margin: 0 auto"
      :show-header="false"
      v-if="actual.length"
      :header-cell-style="tableStyle"
      :row-style="tableStyle"
    >
      <el-table-column label="类型" align="center"
        ><template #default="{ row }">
          <span>实际入参组</span>
        </template></el-table-column
      >
      <el-table-column align="center"
        ><template #default="{ row }">
          <span>{{ row.inputParamCode }}</span>
        </template></el-table-column
      >
      <el-table-column label="名称" align="center"
        ><template #default="{ row }">
          <span>{{ row.inputParamName }}</span>
        </template></el-table-column
      >
      <el-table-column label="操作" align="center" v-if="flag"
        ><template #default="{ row }">
          <span class="text-blue-600 cursor-pointer" @click="editInputParam(row)"
            >编辑</span
          >
        </template></el-table-column
      >
    </el-table>
    <el-table
      :data="children"
      border
      style="width: 94%; margin: 0 auto"
      :header-cell-style="tableStyle"
      :row-style="tableStyle"
    >
      <el-table-column type="expand">
        <template #default="{ row }">
          <div>
            <ActualInput
              v-if="row.itemDetailVOList && row.itemDetailVOList.length"
              :children="row.itemDetailVOList"
              :flag="flag"
              :step="transformNumber(step + 1)"
              :colorList="colorList"
            ></ActualInput>
            <Formula
              v-if="row.itemType == '自定义区间'"
              :children="row.rangeResultFormulaList"
              :flag="flag"
              :step="transformNumber(step + 1)"
              :colorList="colorList"
            ></Formula>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="类型" prop="itemType" align="center" />
      <el-table-column label="编码" prop="itemCode" align="center" />
      <el-table-column label="名称" prop="itemName" align="center" />
      <el-table-column label="表达式" prop="bds" align="center">
        <template #default="{ row }"
          ><div v-if="row.bds">
            {{ row.bds }}
          </div>
          <div v-else-if="row.str">{{ row.str }}</div></template
        >
      </el-table-column>
      <el-table-column label="操作" align="center" v-if="flag">
        <template #default="{ row }">
          <div>
            <span
              @click="edit(row)"
              class="text-blue-600 cursor-pointer"
              v-if="['外部入参'].indexOf(row.itemType) == -1"
              >编辑</span
            >
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script setup>
import { defineProps, ref, reactive } from "vue";
import Formula from "./Formula.vue";
import FormulaTogetherAPI from "@/api/__generated__/FormulaTogether";
const props = defineProps({
  children: {
    type: Array,
    default: [],
  },
  flag: {
    type: Boolean,
    default: true,
  },
  step: {
    type: Number,
    default: 1,
  },
  colorList: {
    type: Array,
    default: [],
  },
});
const actual = ref([]);
const color = ref([
  "#F0FFF0",
  "#FFF8DC",
  "#F5F5F5",
  "#F0E68C",
  "#F0FFFF",
  "#F5F5DC",
  "#FFD700",
  "#FFE4B5",
  "#FFF5EE",
]);
const init = () => {
  if (props.children[0].inputParamCode) {
    const seen = {};

    // 使用 Array.filter() 方法根据 code 去重
    actual.value = props.children.filter((item) => {
      // 如果当前对象的 code 值在 seen 中不存在，则将其添加到 seen 中，并返回 true 保留该对象
      if (!seen[item.inputParamCode]) {
        seen[item.inputParamCode] = true;
        return true;
      }
      // 如果当前对象的 code 值在 seen 中已经存在，则返回 false 过滤掉该对象
      return false;
    });
  }
};
const linkList = reactive({
  自定义区间: "/quotation/formulaStrategy/customInterval/editCustomInterval",
  公共变量入参: "/quotation/formulaStrategy/commonVariable/editCommonVariableAppend",
  公式入参: "/quotation/formulaStrategy/formula/editformula",
  表单: "/quotation/formulaStrategy/form/editform",
  表单模型: "/quotation/formulaStrategy/formCalculationModel/modelseditAppend",
  中间箱变量: "/quotation/dataSystem/intermediateBox",
  自定义函数: "/quotation/dataSystem/function",
});

const form = reactive({
  page: 1,
  pageSize: 20,
  conditions: "",
  code: "",
  category: [],
  type: "",
  required: "",
  togetherType: "",
  orgCode: "",
});
const edit = async (row) => {
  if (row.itemType == "公共变量入参") {
    form.conditions = row.itemCode;
    const res = await FormulaTogetherAPI.getVariable(form);
    window.open(linkList[row.itemType] + "?row=" + JSON.stringify(res.data.records[0]));
  } else if (row.itemType == "表单" && row.mateFormCode) {
    window.open("/quotation/priceParameter/addMaterial?row=" + row.mateFormCode);
  } else {
    window.open(linkList[row.itemType] + "?code=" + row.itemCode);
  }
};
const editInputParam = (val) => {
  window.open(
    "/quotation/formulaStrategy/actualInput/actualInputEdit?code=" + val.inputParamCode
  );
};
const tableStyle = () => {
  return {
    background: props.colorList[props.step - 1] + "!important",
  };
};
function transformNumber(num) {
  return num > 10 ? num % 10 : num;
}
console.log(props.children);
init();
</script>
<style scoped></style>
