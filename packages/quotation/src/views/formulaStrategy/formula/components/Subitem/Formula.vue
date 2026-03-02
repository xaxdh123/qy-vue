<template>
  <div>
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
              v-if="row.itemDetailVOList.length"
              :children="row.itemDetailVOList"
              :flag="flag"
              :step="transformNumber(step + 1)"
              :colorList="colorList"
            ></ActualInput>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="类型" prop="itemType" align="center"
        ><template #default="{ row }">
          <div>结果公式</div>
        </template></el-table-column
      >
      <el-table-column label="编码" prop="formulaCode" align="center" />
      <el-table-column label="名称" prop="formulaName" align="center" />
      <el-table-column label="表达式" prop="computationalFormula" align="center" />
      <el-table-column label="操作" align="center" v-if="flag">
        <template #default="{ row }">
          <div>
            <span @click="edit(row)" class="text-blue-600 cursor-pointer">编辑</span>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script setup>
import { defineProps } from "vue";
import ActualInput from "./ActualInput.vue";

const props = defineProps({
  children: {
    type: Array,
    default: [],
  },
  flag: {
    type: Boolean,
    default: false,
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

const edit = (row) => {
  window.open("/quotation/formulaStrategy/formula/editformula?code=" + row.formulaCode);
};
const tableStyle = () => {
  return {
    background: props.colorList[props.step - 1] + "!important",
  };
};
function transformNumber(num) {
  return num > 10 ? num % 10 : num;
}
</script>
<style scoped></style>
