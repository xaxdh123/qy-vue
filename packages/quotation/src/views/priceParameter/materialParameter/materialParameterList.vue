<template>
  <div>
    <ListTable
      :get-api="getMaterialCategory"
      :keyCode="'originMaterialSpuCode'"
      :keyCateCode="'cateMaterialCode'"
      :tableApi="getMaterialList"
      title="材质列表"
      :num="num"
      :cacheFlag="true"
      :prefix="'MC'"
      :cacheApi="RefreshCacheAPI.formSynRegister"
      :tableType="'expand'"
      ref="listTable"
      :flag="false"
    >
      <template #addButton="">
        <el-button type="primary" @click="materialFlag = true"
          >批量关联公式</el-button
        ></template
      >
      <template #cols="{ getData }">
        <el-table-column type="expand">
          <template #default="props">
            <div m="4">
              <el-table
                :data="props.row.productOriginMaterialSkuVoList"
                border
                style="width: 95%; margin-left: 3%"
                size="small"
                class="innerTable"
                :row-style="{ height: '10px' }"
                header-row-class-name="small"
              >
                <el-table-column
                  label="编码"
                  prop="originMaterialSkuCode"
                  show-overflow-tooltip
                  align="center"
                />
                <el-table-column
                  label="名称"
                  prop="materialSkuName"
                  show-overflow-tooltip
                  align="center"
                />
              </el-table>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="编码" show-overflow-tooltip align="center">
          <template #default="{ row }">
            <span
              class="text-blue-600 underline detail"
              v-hasPermi="['quotation:material:detail']"
              @click="details(row)"
            >
              {{ row.originMaterialSpuCode }}
            </span></template
          ></el-table-column
        >
        <el-table-column
          label="名称"
          prop="materialSpuName"
          show-overflow-tooltip
          align="center"
        />
        <el-table-column
          label="关联公式"
          prop="formulaTogetherVO.formulaName"
          align="center"
        />
        <el-table-column label="关联表单" prop="priceFormVO.formName" align="center" />
        <cols /> </template
    ></ListTable>

    <Formula
      v-if="flag"
      :open="flag"
      :defaultCodes="defaultCodes"
      @close="flag = false"
      @save="saveFormula"
    ></Formula>
    <MaterialFormula
      v-if="materialFlag"
      :open="materialFlag"
      @close="materialFlag = false"
      @save="saveMaterial"
    ></MaterialFormula>
  </div>
</template>
<script setup name="MaterialParameter">
import { ref, reactive, defineProps } from "vue";
import MaterialAPI from "@/api/__generated__/Material";
import PriceFormAPI from "@/api/__generated__/PriceForm";
import { useHeight, useCol } from "@qiyin/hooks";
import RefreshCacheAPI from "@/api/__generated__/RefreshCache";
import ListTable from "@/components/ListTable";
import router from "@/router";
import Formula from "@/components/SelectRadioFormula/index.vue";
import { ElMessage } from "element-plus";

import MaterialFormula from "./MaterialFormula.vue";
const flag = ref(false);
const props = defineProps({});

const defaultCodes = ref([]);
const { getMaterialList, getMaterialCategory, formulaRel } = MaterialAPI;
const num = ref(0);
const rowData = ref([]);
const materialFlag = ref(false);
const listTable = ref(null);

const open = (row) => {
  flag.value = true;
  rowData.value = row;

  if (row.formulaTogetherVO) {
    defaultCodes.value = [row.formulaTogetherVO.formulaCode];
  } else {
    defaultCodes.value = [];
  }
};

const compile = (row) => {
  router.push({
    name: "AddMaterial",
    query: {
      title: "编辑参数",
      row: row.originMaterialSpuCode,
    },
  });
};
const details = (row) => {
  router.push({
    name: "DetailMaterial",
    query: {
      title: "参数详情",
      row: row.originMaterialSpuCode,
    },
  });
};
const saveFormula = async (selection) => {
  let obj = {};
  flag.value = false;
  if (selection.length) {
    obj = {
      originMateriaSpuCode: rowData.value.originMaterialSpuCode,
      formulaCode: selection[0].formulaCode,
    };
  } else {
    obj = {
      originMateriaSpuCode: rowData.value.originMaterialSpuCode,
      formulaCode: null,
    };
  }

  const data = await formulaRel([obj]);
  if (selection.length) {
    ElMessage({
      message: "关联公式成功",
      type: "success",
    });
  } else {
    ElMessage({
      message: "取消关联公式成功",
      type: "success",
    });
  }

  listTable.value.init();
};

const saveMaterial = async (val) => {
  if (val.length) {
    const data = await formulaRel(val);
    ElMessage({
      message: "批量关联公式成功",
      type: "success",
    });
  }

  materialFlag.value = false;
  listTable.value.init();
};
const { cols } = useCol(
  [
    {
      label: "操作",
      type: "menu",
      menus: [
        {
          permission: ["quotation:material:edit"],
          label: "编辑参数",
          function({ row }) {
            compile(row);
          },
        },

        {
          permission: ["quotation:material:relevanceFormula"],
          label: "关联公式",
          function({ row }) {
            open(row);
          },
        },
      ],
    },
  ],
  {
    showOverflowTooltip: true,
    id: "foundationMaterials",
  }
);
</script>
<style lang="scss" scoped>
.btn {
  margin-right: 10px;
  cursor: pointer;
  color: #2d6dff;
}

.el-tag {
  cursor: pointer;
}
.detail {
  cursor: pointer;
}

.innerTable .el-table__cell {
  height: 10px;
  padding: 3px 0;
}
:deep(.innerTable .el-table__header-wrapper th) {
  font-size: 12px;
  padding: 3px 0;
  height: 10px;
}
.innerTable tr {
  font-size: 12px;
}
</style>
