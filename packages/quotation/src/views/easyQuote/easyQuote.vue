<template>
  <div ref="easyQuoteRef">
    <div class="fixed">
      <el-radio-group v-model="selectedCategory" @change="changeCategory">
        <el-radio-button
          v-for="item in categoryList"
          :key="item.value"
          :value="item.value"
          >{{ item.label }}</el-radio-button
        >
      </el-radio-group>
    </div>

    <div>
      <!-- 使用 v-if 控制组件渲染 -->
      <div v-if="selectedCategory === 'material'">
        <MaterialComponent @sendMaterialSKUAttr="getMaterialSKUAttr" />
      </div>

      <div v-if="selectedCategory === 'profit'">
        <ProfitComponent @sendProfitSKUAttr="getProfitSKUAttr" />
      </div>

      <div v-if="selectedCategory === 'craft'">
        <CraftComponent @sendCraftSKUAttr="getCraftSKUAttr" />
      </div>

      <SKUList
        class="pb-[30px]"
        :craft_pf_code="craft_pf_code"
        :material_pf_code="material_pf_code"
        :profit_pf_code="profit_pf_code"
        :titleCode="titleCode"
        :titleName="titleName"
        :key="selectedCategory"
      />
    </div>
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from "vue";
import to from "await-to-js";
import Category from "@/components/Category";
import { MaterialAPI, TechnologyAPI } from "@api/index";
import ProfitComponent from "./profit/index.vue";
import CraftComponent from "./craft/index.vue";
import MaterialComponent from "./material/index.vue";
import SKUList from "./skuList/index.vue";

const { getMaterialCategory } = MaterialAPI;
const { getCategory } = TechnologyAPI;

const easyQuoteRef = ref(null);
provide("parentNode", easyQuoteRef);

// 分类列表
const categoryList = ref([
  {
    label: "材料",
    value: "material",
    getApi: getMaterialCategory,
    keyCode: "cateMaterialCode",
    prefix: "MC",
  },
  {
    label: "工艺",
    value: "craft",
    getApi: getCategory,
    keyCode: "cateCraftCode",
    prefix: "CC",
  },
  {
    label: "利润",
    value: "profit",
    getApi: () => {},
    keyCode: null,
    prefix: null,
  },
]);
provide("updateTabel", () => {});

const categoryQueryStr = ref("");
const selectedCategory = ref("material");
const selectedTabPane = ref({
  label: "材料",
  value: "material",
  getApi: getMaterialCategory,
  keyCode: "cateMaterialCode",
});

const categoryForm = ref({
  type: "",
  code: null,
});

const craft_pf_code = ref("");
const material_pf_code = ref("");
const profit_pf_code = ref("");
const titleCode = ref("");
const titleName = ref("");
const isDataLoaded = ref(false); // 数据加载状态标志位

// 获取工艺 SKU 属性
const getCraftSKUAttr = (val) => {
  craft_pf_code.value = val.code;
  titleCode.value = val.titleCode;
  titleName.value = val.titleName;
  material_pf_code.value = null;
  profit_pf_code.value = null;
};

// 获取材料 SKU 属性
const getMaterialSKUAttr = (val) => {
  material_pf_code.value = val.code;
  titleCode.value = val.titleCode;
  titleName.value = val.titleName;
  craft_pf_code.value = null;
  profit_pf_code.value = null;
};

const getProfitSKUAttr = (val) => {
  profit_pf_code.value = val.code;
  titleCode.value = val.titleCode;
  titleName.value = val.titleName;
  craft_pf_code.value = null;
  material_pf_code.value = null;
};

const changeCategory = () => {
  // 重置数据
  craft_pf_code.value = "";
  material_pf_code.value = "";
  profit_pf_code.value = "";
  titleCode.value = "";
  titleName.value = "";
};

// watch 监听 selectedCategory 变化，动态加载对应的数据
watch(selectedCategory, (newCategory) => {
  const categoryData = categoryList.value.find((item) => item.value === newCategory);
  if (categoryData) {
    selectedTabPane.value = { ...categoryData };
  }
});
</script>

<style lang="scss" scoped>
:deep(.el-tabs--card > .el-tabs__header) {
  border-bottom: none;
}

:deep(.el-tabs--left .el-tabs__header.is-left) {
  margin-right: 0px;
}

:deep(.el-tabs__content) {
  display: none;
}

:deep(.el-main) {
  padding-top: 0px;
}

:deep(.el-radio-button
    .el-radio-button__original-radio:not(:disabled)
    + .el-radio-button__inner) {
  padding-left: 45px;
  padding-right: 45px;
}

.demo-tabs > .el-tabs__content {
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}
</style>
