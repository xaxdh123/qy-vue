<template>
  <el-table
    style="width: 96%; margin: 0 auto"
    :data="children.material"
    v-if="children.material && children.material.length"
    row-key="originMaterialSpuCode"
    :border="true"
    ref="tableRef2"
    :lazy="false"
    @row-click="dbSelect"
  >
    <el-table-column type="expand">
      <template #default="props">
        <CorrelationFormula
          :children="
            isStrategyTree
              ? props.row.formulaTogetherVO.tempFormulaTogetherVO
                ? props.row.formulaTogetherVO.tempFormulaTogetherVO
                : props.row.formulaTogetherVO
              : props.row.formulaTogetherVO
          "
          v-if="props.row?.formulaTogetherVO"
          @openFormula="openFormula"
          @openVariable="openVariable"
          :expandFlag="expandFlag"
          :isStrategyTree="isStrategyTree"
          @openInputParamGroup="openInputParamGroup"
          :isWidget="children.finishedProductCode"
          :show="show"
          @dbSelect="dbSelect"
        ></CorrelationFormula>
      </template>
    </el-table-column>
    <el-table-column label="材质" prop="materialSpuName" />
    <el-table-column label="公式编码" prop="formulaTogetherVO.formulaCode" />
    <el-table-column label="公式名称" prop="formulaTogetherVO.formulaName" />
    <el-table-column
      v-if="isStrategyTree"
      label="替换后的公式编码"
      prop="formulaTogetherVO.tempFormulaTogetherVO.formulaCode"
    />
    <el-table-column
      v-if="isStrategyTree"
      label="替换后的公式名称"
      prop="formulaTogetherVO.tempFormulaTogetherVO.formulaName"
    />
    <el-table-column label="操作" v-if="isStrategyTree && !show">
      <template #default="{ row }">
        <span class="btn" @click="openFormula(row)" v-if="row.formulaTogetherVO"
          >选择公式</span
        >
      </template></el-table-column
    >
  </el-table>
  <el-table
    :data="children.craft"
    v-if="children.craft && children.craft.length"
    row-key="effectCraftCode"
    :border="true"
    ref="tableRef3"
    :lazy="false"
    style="width: 96%; margin: 0 auto"
    @row-click="dbSelect"
  >
    <el-table-column type="expand">
      <template #default="props">
        <AssemblyUnit
          @openFormula="openFormula"
          @openExpansion="openExpansion"
          @openStrategy="openStrategy"
          @openVariable="openVariable"
          :children="props.row"
          :expandFlag="expandFlag"
          :isStrategyTree="isStrategyTree"
          :isWidget="children.finishedProductCode"
        ></AssemblyUnit>
        <CorrelationFormula
          v-if="props.row?.formulaTogetherVO"
          :children="
            isStrategyTree
              ? props.row.formulaTogetherVO.tempFormulaTogetherVO
                ? props.row.formulaTogetherVO.tempFormulaTogetherVO
                : props.row.formulaTogetherVO
              : props.row.formulaTogetherVO
          "
          @openFormula="openFormula"
          @openVariable="openVariable"
          :expandFlag="expandFlag"
          :isStrategyTree="isStrategyTree"
          @openInputParamGroup="openInputParamGroup"
          :isWidget="children.finishedProductCode"
          :show="show"
          @dbSelect="dbSelect"
        ></CorrelationFormula>
      </template>
    </el-table-column>
    <el-table-column label="工艺" prop="effectCraftName" />
    <el-table-column label="公式编码" prop="formulaTogetherVO.formulaCode" />
    <el-table-column label="公式名称" prop="formulaTogetherVO.formulaName" />
    <el-table-column
      v-if="isStrategyTree"
      label="替换后的公式编码"
      prop="formulaTogetherVO.tempFormulaTogetherVO.formulaCode"
    />
    <el-table-column
      v-if="isStrategyTree"
      label="替换后的公式名称"
      prop="formulaTogetherVO.tempFormulaTogetherVO.formulaName"
    />
    <el-table-column label="操作" v-if="isStrategyTree && !props.show">
      <template #default="{ row }">
        <span class="btn" @click="openFormula(row)" v-if="row.formulaTogetherVO"
          >选择公式</span
        >
      </template></el-table-column
    >
  </el-table>
  <el-table
    :data="children.widgetList"
    style="width: 96%; margin: 0 auto"
    v-if="children.widgetList.length > 0"
    row-key="finishedProductCode"
    :border="true"
    ref="tableRef"
    :lazy="false"
  >
    <el-table-column type="expand">
      <template #default="props">
        <AssemblyUnit2
          @openFormula="openFormula"
          @openExpansion="openExpansion"
          @openStrategy="openStrategy"
          @openVariable="openVariable"
          @openFormulaList="openFormulaList"
          @openInputParamGroup="openInputParamGroup"
          :children="props.row"
          :expandFlag="expandFlag"
          :isStrategyTree="isStrategyTree"
          :show="show"
        ></AssemblyUnit2>
      </template>
    </el-table-column>
    <el-table-column label="部件" prop="finishedProductName" />
    <el-table-column label="编码" prop="finishedProductCode" />
    <el-table-column label="策略" prop="strategyVO.strategyName" />
    <el-table-column
      label="替换策略"
      prop="strategyVO.tempStrategyName"
      show-overflow-tooltip
      v-if="isStrategyTree"
    />
    <el-table-column
      label="面积公式"
      prop="areaFormulaRelVO.areaFormulaName"
      v-if="!isStrategyTree"
      show-overflow-tooltip
    />
    <el-table-column
      label="重量公式"
      prop="weightFormulaRelVO.weightFormulaName"
      v-if="!isStrategyTree"
      show-overflow-tooltip
    />
    <el-table-column
      label="体积公式"
      prop="volumeFormulaRelVO.volumeFormulaName"
      v-if="!isStrategyTree"
      show-overflow-tooltip
    />
    <el-table-column label="展开方式" v-if="!isStrategyTree"
      ><template #default="{ row }">
        <el-tag
          class="tag cursor-pointer"
          v-for="item in row.expansionList"
          :key="item.expansionCode"
          @click="editExpansion(item)"
          >{{ item.expansionName }}</el-tag
        >
      </template></el-table-column
    >
    <cols v-if="!show" />
  </el-table>
</template>
<script setup>
import CorrelationFormula from './CorrelationFormula.vue'
import {
  defineProps,
  ref,
  defineEmits,
  watchEffect,
  nextTick,
  watch
} from 'vue'
import AssemblyUnit from './AssemblyUnit'
import { useRoute } from 'vue-router'
import { useCol } from '@qiyin/hooks'
const props = defineProps({
  children: {
    type: Object,
    default: {}
  },
  expandFlag: {
    type: Boolean,
    default: false
  },
  isStrategyTree: {
    type: Boolean,
    default: false
  },
  show: {
    type: Boolean,
    default: false
  }
})
const emit = defineEmits()
const route = useRoute()
const tableRef = ref()
const tableRef2 = ref()
const tableRef3 = ref()
const openVariable = (val) => {
  val.isWidget = props.children.finishedProductCode
  emit('openVariable', val)
}
const openFormula = (val) => {
  val.isWidget = props.children.finishedProductCode
  emit('openFormula', val)
}
const openExpansion = (val) => {
  emit('openExpansion', val)
}
const openStrategy = (val) => {
  emit('openStrategy', val)
}
const openFormulaList = (val, num) => {
  emit('openFormulaList', val, num)
}

const openInputParamGroup = (val) => {
  console.log(val, 333)
  val.isWidget = props.children.finishedProductCode
  emit('openInputParamGroup', val)
}
const dbSelect = (val) => {
  val.isWidget = props.children.finishedProductCode
  emit('dbSelect', val)
}
watch(
  () => props.expandFlag,
  () => {
    props.children.widgetList.map((item) => {
      tableRef.value.toggleRowExpansion(item, props.expandFlag)
    })
    if (props.children.material) {
      props.children.material.map((item) => {
        tableRef2.value.toggleRowExpansion(item, props.expandFlag)
      })
    }
    if (props.children.craft) {
      props.children.craft.map((item) => {
        tableRef3.value.toggleRowExpansion(item, props.expandFlag)
      })
    }
  }
)
const menu = ref(
  props.isStrategyTree
    ? [
        {
          label: '选择策略',
          function({ row }) {
            openStrategy(row)
          }
        }
      ]
    : [
        {
          label: '选择策略',
          function({ row }) {
            openStrategy(row)
          }
        },
        {
          label: '展开方式',
          permission: props.permission + 'disposition',
          function({ row }) {
            openExpansion(row)
          }
        },
        {
          label: '面积公式',
          permission: props.permission + 'disposition',
          function({ row }) {
            openFormulaList(row, 1)
          }
        },
        {
          label: '重量公式',
          permission: props.permission + 'disposition',
          function({ row }) {
            openFormulaList(row, 2)
          }
        },
        {
          label: '体积公式',
          permission: props.permission + 'disposition',
          function({ row }) {
            openFormulaList(row, 3)
          }
        }
      ]
)
const editExpansion = (val) => {
  console.log(123123123123, val)
  window.open(
    '/quotation/priceParameter/priceParameter/expansionMode/expansionModeEdit?code=' +
      val.expansionCode
  )
}

const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: menu.value
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationMaterials'
  }
)
</script>
<style scoped lang="scss">
.btn {
  cursor: pointer;
  color: #2d6dff;
  margin-right: 5px;
}
.no {
  cursor: not-allowed;
}
</style>
