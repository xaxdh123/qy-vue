<template>
  <div>
    <div class="title">区间列表</div>
    <el-table
      :data="[item]"
      style="width: 96%; margin: 0 auto"
      border
      ref="tableRef"
      row-key="id"
      v-for="item in tableData"
    >
      <el-table-column
        type="expand"
        v-if="item.detail.formula.length || item.detail.leftFormulaResultList"
        ><template #default="{ row }">
          <FormulaExpand
            v-if="row.detail.formula.length"
            :row="row.detail.formula"
            title="入参公式列表"
          ></FormulaExpand>
          <FormulaExpand
            v-if="row.detail.leftFormulaResultList"
            :row="row.detail.leftFormulaResultList"
            title="结果公式列表"
          ></FormulaExpand> </template
      ></el-table-column>
      <el-table-column prop="detail.rangeName" label="区间名称" />
      <el-table-column
        v-for="i in item.detail.paramDetails"
        :label="i.inputParamTypeValue + '-' + i.inputParamName"
        ><template #default="{ row }"
          ><span>{{ i.resultValue }}</span>
        </template></el-table-column
      >

      <el-table-column prop="detail.rangeResultCondition" label="选中条件" />
      <el-table-column prop="detail.rangeResultTypeValue" label="结果类型" />
      <el-table-column
        v-if="item.detail.rangeResultTypeValue == '公式'"
        v-for="i in item.detail.leftFormulaResultList"
        :label="'公式-' + i.formulaName"
        ><template #default="{ row }"
          ><span>{{ i.formulaResultPrice }}</span>
        </template></el-table-column
      >

      <el-table-column prop="itemResult" label="结果" />
    </el-table>
  </div>
</template>
<script setup>
import { ref, defineProps } from 'vue'
import FormulaExpand from './FormulaExpand.vue'

const props = defineProps({
  row: {
    type: Array,
    default: []
  }
})
const tableData = ref([])

const init = () => {
  tableData.value = props.row
}
init()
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
