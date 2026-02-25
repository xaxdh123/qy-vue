<template>
  <div>
    <div class="title">表单列表</div>
    <el-table
      :data="[item]"
      style="width: 96%; margin: 0 auto"
      :border="true"
      row-key="id"
      v-for="item in tableData"
    >
      <el-table-column type="expand" v-if="item.detail.formula"
        ><template #default="scope">
          <FormulaExpand
            v-if="scope.row.detail.formula"
            :row="scope.row.detail.formula"
          ></FormulaExpand> </template
      ></el-table-column>
      <el-table-column label="表单名称"
        ><template #default="{ row }">
          <span>{{ row.detail.formName }}</span>
        </template></el-table-column
      >

      <el-table-column prop="detail.formResultTypeValue" label="表单类型" />
      <el-table-column
        v-if="item.detail.resultActualParamDetail"
        prop="detail.resultActualParamDetail.resultValue"
        :label="
          item.detail.resultActualParamDetail.inputParamTypeValue +
          '-' +
          item.detail.resultActualParamDetail.inputParamName
        "
      />
      <el-table-column prop="detail.formResultMatchItem" label="匹配项" />
      <el-table-column label="选中行" width="600px">
        <template #default="{ row }">
          <el-tag
            v-for="i in item.detail.formResultChooseItemAttrList"
            :key="i.basicAttrCode"
            >{{ i.basicAttrName + "：" + i.basicAttrValue }}</el-tag
          >
        </template>
      </el-table-column>
      <el-table-column label="结果" show-overflow-tooltip
        ><template #default="{ row }">
          <el-tag v-if="row.itemName">{{ row.itemResult }}</el-tag
          ><el-tag v-else>{{
            row.detail.formResultItem?.basicAttrName +
            "：" +
            row.detail.formResultItem?.basicAttrValue
          }}</el-tag>
        </template></el-table-column
      >
    </el-table>
  </div>
</template>
<script setup>
import { ref, defineProps } from "vue";
import FormulaExpand from "./FormulaExpand.vue";

const props = defineProps({
  row: {
    type: Array,
    default: [],
  },
});

const tableData = ref(props.row);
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
</style>
