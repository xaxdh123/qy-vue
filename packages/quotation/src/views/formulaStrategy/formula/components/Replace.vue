<template>
  <el-dialog
    v-model="props.open"
    title="替换公式"
    @close="emit('close')"
    z-index="2000"
  >
    <el-table :data="tableData">
      <el-table-column property="formulaCode" label="公式编码" />
      <el-table-column property="formulaName" label="公式名称" />
      <el-table-column
        property="tempFormulaTogetherVO.formulaCode"
        label="替换后的公式编码"
      />
      <el-table-column
        property="tempFormulaTogetherVO.formulaName"
        label="替换后的公式名称"
      />
    </el-table>

    <el-table :data="tableData2">
      <el-table-column property="publicVariableCode" label="公共变量编码" />
      <el-table-column property="publicVariableName" label="公共变量名称" />
      <el-table-column property="publicVariableRealValue" label="变量值" />
      <el-table-column
        property="tempVariable.publicVariableCode"
        label="替换后的公共变量编码"
      />
      <el-table-column
        property="tempVariable.publicVariableName"
        label="替换后的公共变量名称"
      />
      <el-table-column
        property="tempVariable.publicVariableRealValue"
        label="替换后变量值"
      />
    </el-table>
    <el-table :data="tableData3">
      <el-table-column property="inputParamGroupCode" label="实际入参编码" />
      <el-table-column property="inputParamGroupName" label="实际入参名称" />
      <el-table-column
        property="tempParamGroupVO.inputParamGroupCode"
        label="替换后的实际入参编码"
      />
      <el-table-column
        property="tempParamGroupVO.inputParamGroupName"
        label="替换后的实际入参名称"
      />
    </el-table>
  </el-dialog>
</template>
<script setup>
import { ref, defineEmits, defineProps } from 'vue'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits()
const tableData = ref([])
const tableData2 = ref([])
const tableData3 = ref([])
</script>
<style></style>
