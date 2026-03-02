<template>
  <div>
    <div class="title">区间列表</div>
    <el-table
      :data="[item]"
      style="width: 96%; margin: 0 auto"
      border
      ref="tableRef"
      v-for="item in row"
      :key="item.rangeCode"
    >
      <el-table-column type="expand"
        ><template #default="{ row }">
          <Formula
            v-if="row.formula.length"
            :row="row.formula"
            title="入参公式列表"
          ></Formula>
          <Formula
            v-if="row.leftFormulaResultVOList"
            :row="row.leftFormulaResultVOList"
            title="结果公式列表"
          ></Formula> </template
      ></el-table-column>
      <el-table-column prop="rangeName" label="区间名称" />
      <el-table-column
        v-for="i in item.paramDetails"
        :label="i.inputParamTypeValue + '-' + i.inputParamName"
        ><template #default="{ row }"
          ><span>{{ i.resultValue }}</span>
        </template></el-table-column
      >

      <el-table-column prop="rangeResultCondition" label="选中条件" />
      <el-table-column prop="rangeResultTypeValue" label="结果类型" />
      <el-table-column
        v-for="i in item.leftFormulaResultVOList"
        :label="'公式-' + i.formulaName"
        ><template #default="{ row }"
          ><span>{{ i.formulaResultPrice }}</span>
        </template></el-table-column
      >

      <el-table-column prop="rangeResultPrice" label="结果" />
    </el-table>
  </div>
</template>
<script setup>
import { defineProps } from 'vue'
import Formula from './formula.vue'

const props = defineProps({
  row: {
    type: Array,
    default: []
  }
})
</script>
<style scoped>
.el-tag {
  cursor: pointer;
}
.title {
  padding-left: 2%;
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 8px;
  margin-top: 4px;
}
</style>
