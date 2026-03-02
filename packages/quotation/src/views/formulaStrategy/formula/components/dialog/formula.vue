<template>
  <div>
    <div class="title">{{ title }}</div>
    <el-table
      :data="[item]"
      style="width: 96%; margin: 0 auto"
      :border="true"
      ref="tableRef"
      v-for="item in row"
      :key="item.formulaCode"
      :cell-class-name="removeExpand"
    >
      <el-table-column type="expand" class-name="expand">
        <template #default="scope">
          <Model
            v-if="scope.row.formModelResultVOList.length"
            :row="scope.row.formModelResultVOList"
          ></Model>
          <Form
            v-if="scope.row.formResultVOList.length"
            :row="scope.row.formResultVOList"
          ></Form>
          <Formula
            v-if="scope.row.formulaResultVOList.length"
            :row="scope.row.formulaResultVOList"
          ></Formula>
          <RangeExpand
            v-if="scope.row.rangeResultVOList.length"
            :row="scope.row.rangeResultVOList"
          ></RangeExpand>
          <Function
            v-if="scope.row.selfDefiningFuncResultVOList.length"
            :row="scope.row.selfDefiningFuncResultVOList"
          ></Function>
        </template>
      </el-table-column>

      <el-table-column prop="formulaName" label="公式名称" />
      <el-table-column
        v-for="(i, index) in item.inputParamList"
        :key="index"
        :label="'外部入参-' + i.attr_name"
        ><template #default="{ row }">
          {{ i.attr_value }}
        </template></el-table-column
      >
      <el-table-column
        v-for="(i, index) in item.boxBasicAttrList"
        :key="index"
        :label="'中间箱入参-' + i.basicAttrName"
        ><template #default="{ row }">
          {{ i.basicAttrValue }}
        </template></el-table-column
      >
      <el-table-column
        v-for="(i, index) in item.formResultVOList"
        :key="index"
        :label="'表单入参-' + i.formName"
        ><template #default="{ row }">
          {{ i.formResultItem.basicAttrName + "：" + i.formResultItem.basicAttrValue }}
        </template></el-table-column
      >
      <el-table-column
        v-for="(i, index) in item.formModelResultVOList"
        :key="index"
        :label="'计算模型入参-' + i.formModelName"
        ><template #default="{ row }">
          {{ i.formModelResultChooseForm }}
        </template></el-table-column
      >
      <el-table-column
        v-for="(i, index) in item.formulaResultVOList"
        :key="index"
        :label="'公式入参-' + i.formulaName"
        ><template #default="{ row }">
          {{ i.formulaResultPrice }}
        </template></el-table-column
      >
      <el-table-column
        v-for="(i, index) in item.rangeResultVOList"
        :key="index"
        :label="'区间入参-' + i.rangeName"
        ><template #default="{ row }">
          {{ i.rangeResultPrice }}
        </template></el-table-column
      >
      <el-table-column
        v-for="(i, index) in item.selfDefiningFuncResultVOList"
        :key="index"
        :label="'函数入参-' + i.funcName"
        ><template #default="{ row }">
          {{ i.funcResultPrice }}
        </template></el-table-column
      >
      <el-table-column prop="formulaResultPrice" label="结果" />
    </el-table>
  </div>
</template>
<script setup>
import { ref, defineProps, watch } from "vue";
import Function from "./Function.vue";
import RangeExpand from "./RangeExpand.vue";
import Model from "./Model.vue";
import Form from "./Form.vue";
const props = defineProps({
  row: {
    type: Array,
    default: [],
  },
  title: {
    type: String,
    default: "公式列表",
  },
  keyIndex: {
    type: Number,
    default: 10,
  },
});
// const tableData = ref([])
// const oldData = ref([])

// const unwatch = watch(
//   () => props.keyIndex,
//   () => {
//     tableData.value = props.row.filter((i) => i.index <= props.keyIndex)

//     if (tableData.length == props.row.length) {
//       unwatch()
//     }
//   },
//   {
//     immediate: true
//   }
// )
const removeExpand = (row, column, rowIndex, columnIndex) => {
  if (columnIndex == 0) {
    return "expand";
  }
};
nextTick(() => {
  removeExpand();
});
const getData = async (val) => {};
</script>
<style scoped>
.el-tag {
  margin-right: 5px;
}
.title {
  padding-left: 2%;
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 8px;
  margin-top: 4px;
}
:deep(.el-table__expand-icon) {
  display: none;
}
</style>
