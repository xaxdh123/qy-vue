<template>
  <el-table
    :data="children.formulaCombinationVOList"
    border
    style="width: 96% !important; margin: 0 auto"
    v-if="children.formulaCombinationVOList?.length"
    row-key="formulaCode"
    :border="true"
    ref="tableRef"
    :lazy="false"
    @row-click="select"
  >
    <el-table-column type="expand">
      <template #default="{ row }">
        <!-- 12313223 -->
        <!-- {{ row }} -->
        <CorrelationFormula
          :children="
            isStrategyTree
              ? row.tempFormulaTogetherVO
                ? row.tempFormulaTogetherVO
                : row
              : row
          "
          @openFormula="openFormula"
          @openVariable="openVariable"
          :expandFlag="expandFlag"
          :isStrategyTree="isStrategyTree"
          @openInputParamGroup="openInputParamGroup"
          :show="show"
        >
        </CorrelationFormula>
      </template>
    </el-table-column>

    <el-table-column label="公式编码" prop="formulaCode" />
    <el-table-column label="公式名称" prop="formulaName" />\
    <el-table-column
      v-if="isStrategyTree"
      label="替换后的公式编码"
      prop="tempFormulaTogetherVO.formulaCode"
    />
    <el-table-column
      v-if="isStrategyTree"
      label="替换后的公式名称"
      prop="tempFormulaTogetherVO.formulaName"
    />
    <el-table-column label="操作" v-if="isStrategyTree && !show"
      ><template #default="{ row }">
        <span class="btn" @click="openFormula(row)">选择公式</span>
      </template></el-table-column
    >
  </el-table>

  <el-table
    :data="children.variableList"
    style="width: 96% !important; margin: 0 auto"
    v-if="children.variableList?.length"
    row-key="publicVariableCode"
    :border="true"
    ref="tableRef2"
    :lazy="false"
  >
    <el-table-column prop="publicVariableCode" label="变量编码" />
    <el-table-column prop="publicVariableName" label="变量名称" />
    <el-table-column prop="publicVariableRealValue" label="变量值" />
    <el-table-column
      v-if="isStrategyTree"
      prop="tempVariable.publicVariableCode"
      label="替换后的公共变量编码"
    />
    <el-table-column
      v-if="isStrategyTree"
      prop="tempVariable.publicVariableName"
      label="替换后的公共变量名称"
    />
    <el-table-column
      v-if="isStrategyTree"
      prop="tempVariable.publicVariableRealValue"
      label="替换后的变量值"
    />
    <el-table-column label="操作" v-if="isStrategyTree && !show">
      <template #default="{ row, $index }">
        <span @click="openVariabl(row)" class="btn">选择变量</span>
      </template>
    </el-table-column>
  </el-table>
  <el-table
    :data="children.inputParamGroupList"
    style="width: 96% !important; margin: 0 auto"
    border
    v-if="children.inputParamGroupList?.length"
    row-key="inputParamGroupCode"
  >
    <el-table-column
      prop="inputParamGroupCode"
      label="实际入参编码"
      width="180"
    />

    <el-table-column prop="inputParamGroupName" label="实际入参名称" />
    <el-table-column prop="groupRelVOList" label="内容列表">
      <template #default="{ row }">
        <div class="tag-wrapper">
          <div
            class="tag"
            v-for="craft in row.groupRelVOList"
            :key="craft.inputParamCode"
          >
            {{ craft.inputParamName }}
          </div>
        </div>
      </template>
    </el-table-column>
    <el-table-column
      v-if="isStrategyTree"
      prop="tempParamGroupVO.inputParamGroupCode"
      label="替换后的实际入参编码"
    />
    <el-table-column
      v-if="isStrategyTree"
      prop="tempParamGroupVO.inputParamGroupName"
      label="替换后的实际入参名称"
    />
    <el-table-column
      prop="tempParamGroupVO.groupRelVOList"
      v-if="isStrategyTree"
      label="替换后的内容列表"
    >
      <template #default="{ row }">
        <div class="tag-wrapper" v-if="row.tempParamGroupVO">
          <div
            class="tag"
            v-for="craft in row.tempParamGroupVO.groupRelVOList"
            :key="craft.inputParamCode"
          >
            {{ craft.inputParamName }}
          </div>
        </div>
      </template>
    </el-table-column>
    <el-table-column label="操作" v-if="isStrategyTree && !show">
      <template #default="{ row }">
        <span class="btn" @click="openInputParamGroup(row)">选择实际入参</span>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup>
import { defineProps, ref, watchEffect, defineEmits, nextTick } from 'vue'

import { useRouter } from 'vue-router'
const props = defineProps({
  children: {
    type: Object,
    default: {}
  },
  expandFlag: {
    type: Boolean,
    default: true
  },
  isEdit: {
    type: Boolean,
    default: false
  },
  isStrategyTree: {
    type: Boolean,
    default: false
  },
  isWidget: {
    type: String,
    default: null
  },
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits()
const actualFormula = ref([])
const realityCraftVariable = ref([])
const tableRef = ref()
const tableRef2 = ref()

const router = useRouter()

const openVariable = (val) => {
  val.isWidget = props.isWidget
  emit('openVariable', val)
}
const typeData = ref()
const replaceFlag = ref(false)
const replaceVariable = ref(false)
const open = (row) => {
  typeData.value = row
  replaceFlag.value = true
}
const openVariabl = (val) => {
  val.isWidget = props.isWidget
  emit('openVariable', val)
}
const openInputParamGroup = (val) => {
  console.log(val)
  val.isWidget = props.isWidget
  emit('openInputParamGroup', val)
}
watch(
  () => props.expandFlag,
  () => {
    nextTick(() => {
      if (props.children.formulaCombinationVOList) {
        props.children.formulaCombinationVOList.map((item) => {
          tableRef.value.toggleRowExpansion(item, props.expandFlag)
        })
      }
      props.children.variableList?.map((item) => {
        tableRef2.value.toggleRowExpansion(item, props.expandFlag)
      })
    })
  }
)
const openFormula = (val) => {
  val.isWidget = props.isWidget
  emit('openFormula', val)
}

const select = (val) => {
  emit('dbSelect', val)
}
</script>
<style lang="scss" scoped>
.btn {
  cursor: pointer;
  color: #2d6dff;
}

.tag-wrapper {
  display: flex;
  flex-wrap: wrap;
  .tag {
    padding: 4px 4px;
    color: #165dff;
    background: #e7eeff;
    border: 1px solid #d0deff;
    border-radius: 4px;
    font-size: 12px;
    line-height: 14px;
  }
}
</style>
