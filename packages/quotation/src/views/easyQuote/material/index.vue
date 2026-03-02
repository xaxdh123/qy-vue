<template>
  <div ref="easyQuoteRef">
    <h2>材质</h2>
    <el-form inline class="mt-5">
      <el-form-item>
        <el-input
          v-model="queryForm.conditions"
          clearable
          placeholder="编码/名称"
          @keydown.enter.prevent="getNewPage({ page: 1 })"
          @clear="getNewPage({ page: 1 })"
        />
      </el-form-item>
      <el-form-item label="分类" class="w-[200px]">
        <el-tree-select
          v-model="queryForm.category"
          clearable
          :data="categories"
          placeholder="请选择分类"
          :render-after-expand="false"
          @change="handleConditionChange"
          check-strictly
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="getNewPage({ page: 1 })"> 查询 </el-button>
      </el-form-item>
    </el-form>

    <div>
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="tableData"
        row-key="strategyTypeCode"
        border
        style="width: 100%"
        @selection-change="handleSelect"
        @row-click="rowClick"
      >
        <!-- <el-table-column type="selection" reserve-selection width="35" /> -->
        <el-table-column
          prop="originMaterialSpuCode"
          align="center"
          label="编码"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <span
              class="text-blue-600 underline detail cursor-pointer"
              v-hasPermi="['quotation:profit:detail']"
              @click="details(row)"
            >
              {{ row.originMaterialSpuCode }}
            </span>
          </template>
        </el-table-column>
        <el-table-column
          prop="materialSpuName"
          label="名称"
          show-overflow-tooltip
          align="center"
        />
        <el-table-column
          prop="formulaTogetherVO.formulaName"
          label="关联公式"
          show-overflow-tooltip
          align="center"
        />
        <el-table-column
          prop="priceFormVO.formName"
          label="关联表单"
          show-overflow-tooltip
          align="center"
        />
        <cols />
      </el-table>
      <pagination
        v-show="total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="total"
        @pagination="getNewPage"
      />
    </div>
    <SKUList
      class="pb-[30px]"
      :material_pf_code="code"
      :titleCode="titleCode"
      :titleName="titleName"
      key="material"
    />
    <Formula
      v-if="flag"
      :open="flag"
      :defaultCodes="defaultCodes"
      @close="flag = false"
      @save="saveFormula"
    ></Formula>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from "vue";
import { MaterialAPI } from "@api/index";
import to from "await-to-js";
import { useHeight, useCol } from "@qiyin/hooks";
import { ElMessage } from "element-plus";
import Category from "@/components/Category";
import router from "@/router";
import Formula from "@/components/SelectRadioFormula/index.vue";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import SKUList from "../skuList/index.vue";
const loading = ref(false);
const tableRef = ref();
const tableData = ref([]);
const total = ref(0);
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  category: [],
  conditions: "",
});
const selection = ref([]);
const flag = ref(false);
const rowData = ref([]);
const defaultCodes = ref([]);
const easyQuoteRef = ref();
const emit = defineEmits(["sendMaterialSKUAttr"]);
const { getMaterialList, getMaterialCategory, formulaRel } = MaterialAPI;
provide("parentNode", easyQuoteRef);
const categories = ref([]);
const categoryValue = ref([]);
const titleCode = ref("");
const titleName = ref("");
const code = ref("");
const getData = async () => {
  loading.value = true;
  const queryFormCopy = JSON.parse(JSON.stringify(queryForm));
  queryFormCopy.category = categoryValue.value;
  const body = {
    code: "",
    type: "",
    required: "",
    togetherType: "",
    orgCode: "",
    productCodes: [],
    ...queryFormCopy,
  };
  const [err, res] = await to(MaterialAPI.getMaterialList(body));
  if (!err) {
    tableData.value = res.data.records;
    total.value = res.data.total;
    loading.value = false;
  } else {
    ElMessage.error("获取材质表失败", err);
    loading.value = false;
  }
};

const getCategoryData = async () => {
  const [err, res] = await to(MaterialAPI.getMaterialCategory());
  if (!err) {
    const tree = arrayToTree(res.data, "cateMaterialCode");
    addPropertyToTree(tree, "cateName", "cateMaterialCode");
    categories.value = tree;
  }
};

async function handleConditionChange() {
  // 启动加载状态，获取数据
  loading.value = true;
  let arr = [];
  if (queryForm.category && queryForm.category.length) {
    let data = findItemByCode(categories.value, queryForm.category);

    const temparr = [];
    arr = await getCateAttrCode([data]);
    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].cateMaterialCode) {
          temparr.push(arr[j].cateMaterialCode); // 添加hidden
        }
        if (arr[j].children) {
          getCateAttrCode(arr[j].children);
        }
      }

      return temparr;
    }
    function findItemByCode(arr, code) {
      for (const item of arr) {
        if (item.cateMaterialCode === code) {
          return item;
        }

        if (item.children && item.children.length > 0) {
          const found = findItemByCode(item.children, code);
          if (found) {
            return found;
          }
        }
      }

      return null;
    }
  }
  categoryValue.value = arr;
  queryForm.page = 1;
  await getData();
  loading.value = false;
}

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
const getNewPage = async (pagination) => {
  loading.value = true;
  queryForm.page = pagination?.page || queryForm.page;
  const queryFormCopy = JSON.parse(JSON.stringify(queryForm));
  queryFormCopy.category = categoryValue.value;
  const body = {
    ...queryFormCopy,
  };

  const [err, res] = await to(MaterialAPI.getMaterialList(body));
  tableData.value = res.data.records;

  total.value = res.data.total;

  loading.value = false;
};

const handleSelect = (val) => {};

const rowClick = (row) => {
  console.log(row);
  if (row.originMaterialSpuCode == null) {
    code.value = null;
    titleCode.value = null;
    titleName.value = null;
    return;
  }

  code.value = row.originMaterialSpuCode;
  titleCode.value = row.originMaterialSpuCode;
  titleName.value = row.materialSpuName;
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
const open = (row) => {
  flag.value = true;
  rowData.value = row;

  if (row.formulaTogetherVO) {
    defaultCodes.value = [row.formulaTogetherVO.formulaCode];
  } else {
    defaultCodes.value = [];
  }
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

  getData();
};

onMounted(() => {
  getData();
  getCategoryData();
});
</script>

<style scoped></style>
<!-- PF-BAJ5CNPWL -->
