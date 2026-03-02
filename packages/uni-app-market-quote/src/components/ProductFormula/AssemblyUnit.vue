<template>
  <el-table
    :data="children.widgetList"
    style="width: 96%; margin: 0 auto; z-index: 1"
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
          :children="
            isStrategyTree
              ? props.row.formulaTogetherVO.tempFormulaTogetherVO
                ? props.row.formulaTogetherVO.tempFormulaTogetherVO
                : props.row.formulaTogetherVO
              : props.row.formulaTogetherVO
          "
          :expandFlag="expandFlag"
          :isStrategyTree="isStrategyTree"
          @openInputParamGroup="openInputParamGroup"
        ></AssemblyUnit2>
      </template>
    </el-table-column>
    <el-table-column label="部件" prop="finishedProductName" />
    <el-table-column label="编码" prop="finishedProductCode" />
    <el-table-column label="策略" prop="strategyVO.strategyName" />
    <el-table-column label="展开方式"
      ><template #default="{ row }">
        <el-tag class="tag" v-for="item in row.expansionList" :key="item.expansionCode">{{
          item.expansionName
        }}</el-tag>
      </template></el-table-column
    >
    <el-table-column label="操作" prop="name"
      ><template #default="{ row }">
        <span class="btn" @click="open(row)">选择策略</span>
        <span class="btn" @click="openEx(row)">关联展开方式</span>
      </template></el-table-column
    >
  </el-table>
  <el-table
    style="width: 96%; margin: 0 auto; z-index: 1"
    :data="children.material"
    v-if="children.material && children.material.length > 0"
    row-key="originMaterialSpuCode"
    :border="true"
    ref="tableRef2"
    :lazy="false"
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
          v-if="props.row.formulaTogetherVO"
          @openFormula="openFormula"
          @openVariable="openVariable"
          :expandFlag="expandFlag"
          :isStrategyTree="isStrategyTree"
          @openInputParamGroup="openInputParamGroup"
          :isWidget="isWidget"
        ></CorrelationFormula>
      </template>
    </el-table-column>
    <el-table-column label="材质" prop="materialSpuName" />
    <el-table-column label="公式编码" prop="formulaTogetherVO.formulaCode" />
    <el-table-column label="公式名称" prop="formulaTogetherVO.formulaName" />

    <el-table-column label="操作" v-if="isStrategyTree">
      <template #default="{ row }">
        <span class="btn" @click="openFormula(row)" v-if="row.formulaTogetherVO"
          >选择公式</span
        ></template
      ></el-table-column
    >
  </el-table>
</template>
<script setup>
import CorrelationFormula from "./CorrelationFormula";
import { defineProps, defineEmits } from "vue";
import AssemblyUnit2 from "./AssemblyUnit2";

// import Transform from './Transform'
import FormulaTogetherAPI from "@/api/__generated__/FormulaTogether";
const { getCombinationById } = FormulaTogetherAPI;
const props = defineProps({
  children: {
    type: Object,
    default: {},
  },
  expandFlag: {
    type: Boolean,
    default: false,
  },
  isStrategyTree: {
    type: Boolean,
    default: false,
  },
  isWidget: {
    type: String,
    default: null,
  },
});

const emit = defineEmits();
const tableRef = ref();
const tableRef2 = ref();
const chageData = () => {
  let arr = [];
  if (props.children.materialCraftAttrRels != null)
    props.children.materialCraftAttrRels.map((item) => {
      if (item.spuVoList != null)
        item.spuVoList.map((item2) => {
          arr.push(item2);
        });
    });

  props.children.materia = arr;
};
chageData();
const openFormula = (val) => {
  val.isWidget = props.isWidget;
  emit("openFormula", val);
};
const openVariable = (val) => {
  val.isWidget = props.isWidget;
  emit("openVariable", val);
};
const openStrategy = (val) => {
  emit("openStrategy", val);
};
const openExpansion = (val) => {
  emit("openExpansion", val);
};
const openInputParamGroup = (val) => {
  val.isWidget = props.isWidget;
  emit("openInputParamGroup", val);
};
const get = (val) => {};
const edit = (val) => {
  let code = "";
  if (val.formulaTogetherVO.tempFormulaTogetherVO) {
    code = val.formulaTogetherVO.tempFormulaTogetherVO.formulaCode;
  } else {
    code = val.formulaTogetherVO.formulaCode;
  }
  router.push({
    path: "/formulaStrategy/formula/Editformula",
    query: {
      id: code,
      title: "公式编辑",
    },
  });
};
watch(
  () => props.expandFlag,
  () => {
    props.children.widgetList.map((item) => {
      tableRef.value.toggleRowExpansion(item, props.expandFlag);
    });
    props.children.materia.map((item) => {
      tableRef2.value.toggleRowExpansion(item, props.expandFlag);
    });
  }
);
// const openExpansion = (val) => {
//   editData.value = val
//   expansionFlag.value = true
// }
// const saveExpansion = (val) => {
//   emit('saveExpansion', val)

//   expansionFlag.value = false
// }
// const openFormula = (val) => {
//   formula.value = val
//   formulaFlag.value = true
//
// }
// const saveFormula = async (val) => {
//   const { data } = await FormulaTogetherAPI.getCombinationById({
//     code: val[0].formulaCode
//   })
//   formula.value.formulaTogetherVO = data
//
//   formulaFlag.value = false
// }
// const saveStrategy = (val) => {
//   emit('saveStrategy',val)
//   // editData.value.strategyVO = val[0]
//   // strategFlag.value = false
//
// }
const open = (val) => {
  emit("openStrategy", val);
  // editData.value = val
  // strategFlag.value = true
  // editForm.value = false
};
const openEx = (val) => {
  emit("openExpansion", val);
};
</script>
<style scoped lang="scss">
.el-table {
  z-index: 1;
  tr {
    z-index: 1;
  }
}
.btn {
  cursor: pointer;
  color: #2d6dff;
  margin-right: 5px;
}
</style>
