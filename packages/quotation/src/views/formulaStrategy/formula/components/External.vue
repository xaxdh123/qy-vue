<template>
  <div class="table-controls m-2 ml-0">
    <el-row justify="end" style="margin-bottom: 10px">
      <el-button type="primary" @click="attrFlag = true">新增</el-button>
      <el-button type="danger" @click="delList">批量删除</el-button></el-row
    >
    <el-table
      ref="leftTable"
      height="350px"
      :data="leftTableData"
      border
      stripe
      @selection-change="handleLeftSelectionChange"
    >
      <el-table-column width="40px" type="selection" :selectable="handleSelectable" />

      <el-table-column prop="attrCode" label="编码" align="center" />
      <el-table-column prop="attrName" label="名称" align="center" />
      <el-table-column prop="attrName" label="内容列表" align="center">
        <template #default="{ row }">
          <div class="w-full flex-wrap mt-2">
            <el-badge :value="row.count" class="item" :hidden="row.count <= 0">
              <el-tag
                class="ml-2 m-1 cursor-pointer"
                @click="addBottom(row)"
                color="#adbac4"
                style="color: #fff"
              >
                {{ row.attrName }}
              </el-tag>
            </el-badge>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="selectAssembly" label="选中的部件" align="center">
        <template #default="{ row }">
          <el-tag
            v-if="row.selectAssembly"
            class="cursor-pointer"
            @click="addAssembly(row)"
            >{{ row?.selectAssembly?.name }}</el-tag
          >
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center"
        ><template #default="{ row }">
          <span @click="openAssembly(row)" class="text-blue-600 mr-2 cursor-pointer"
            >选择部件</span
          >
          <span @click="del(row)" class="del">删除</span></template
        ></el-table-column
      >
    </el-table>

    <Dialog
      v-if="attrFlag"
      :open="attrFlag"
      :category="FormulaTogetherAPI.getAttrCategory"
      :categoryFormatter="['cateName', 'cateAttrCode']"
      :query="FormulaTogetherAPI.getAttr"
      :tagName="'attrName'"
      :mainKey="'attrCode'"
      :selection="'multi'"
      :title="'选择外部入参'"
      @close="attrFlag = false"
      @submit="saveAttr"
      :append="false"
      :type="
        typeList.map((i) => ({
          value: i.globalKey,
          label: i.globalValue,
        }))
      "
    >
      <template v-slot:cols>
        <el-table-column prop="attrCode" label="编码" align="center" />
        <el-table-column prop="attrName" label="名称" align="center" />
        <el-table-column label="内容列表" align="center">
          <template #default="{ row }">
            <div class="w-full flex-wrap mt-2">
              <el-tag
                class="ml-2 m-1 cursor-pointer"
                color="#adbac4"
                style="color: #fff; background: #adbac4"
              >
                {{ row.attrName }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
      </template>
    </Dialog>

    <SelectAssemblyOrProduct
      v-if="assemblyFlag"
      :open="assemblyFlag"
      @close="assemblyFlag = false"
      @save="saveAssembly"
      :selected="rowData.selectAssembly ? [rowData.selectAssembly] : []"
    >
    </SelectAssemblyOrProduct>
  </div>
</template>

<script name="FormEntry" setup>
import {
  FormulaTogetherAPI,
  PriceFormCategoryAPI,
  PriceFormAPI,
  ProductAPI,
} from "@/api/__generated__/index.ts";

import { watch, inject, defineEmits, onActivated } from "vue";
import formulaStore from "@/store/modules/formula";
import SelectAssemblyOrProduct from "@/components/SelectAssemblyOrProduct";
import Dialog from "@qiyin/components/Dialog";
// import { list } from '@/api/monitor/logininfor'
const props = defineProps({
  tableData: {
    type: Array,
    default() {
      return [];
    },
  },
  value: {
    type: Array,
    default() {
      return [];
    },
  },

  // 查询按钮文本
  queryTexts: {
    type: Array,
    default() {
      return ["查询", "筛选"];
    },
  },

  // 表格最小高度
  minHeight: {
    type: String,
    default: "300px",
  },
  // 表格最大高度
  maxHeight: {
    type: String,
    default: "500px",
  },

  // 表格行数据的Key
  tableRowKey: {
    type: Function,
    default(row) {
      return row.attrCode;
    },
  },
  // 按钮文本
  buttonTexts: {
    type: Array,
    default() {
      return ["添加", "删除"];
    },
  },
  clcikRow: {
    type: Object,
    default: {},
  },
});
const type = "GC_FP_OUTSIDE";
const emit = defineEmits(["addrow", "delexpression"]);
const assemblyFlag = ref(false);
const addBottom = (row) => {
  if (row.count) {
    row.count += 1;
  } else {
    row.count = 0;
    row.count += 1;
  }
  let obj = JSON.parse(JSON.stringify(row));
  // delete obj.selectAssembly;
  emit("addrow", obj, type);
};

const keyValue = "attrCode";
const leftTableData = ref([]);
const leftSelection = ref([]);
const typeList = ref([]);
const leftTable = ref();
const rowData = ref();
const attrFlag = ref(false);

watch(
  () => formulaStore().ExternalList,
  () => {
    leftTableData.value = formulaStore().ExternalList;
  },
  { immediate: true }
);

// handlePaginationCallBack()
const handleLeftSelectionChange = (selection) => {
  leftSelection.value = selection;
};
const getTypeList = async () => {
  const res = await PriceFormAPI.getAttrConfig({ num: 1 });
  typeList.value = res.data;
};
const saveAttr = ({ selection }) => {
  if (leftTableData.value.length) {
    leftTableData.value.map((item) => {
      selection = selection.filter((i) => i.attrCode !== item.attrCode);
    });

    leftTableData.value = [...leftTableData.value, ...selection];
  } else {
    leftTableData.value = selection;
  }

  formulaStore().setExternalList(leftTableData.value);

  attrFlag.value = false;
};
const delList = () => {
  leftSelection.value.map((item) => {
    leftTableData.value = leftTableData.value.filter((i) => i.attrCode != item.attrCode);
  });
  formulaStore().ExternalList = leftTableData.value;
  emit("delexpression", leftSelection.value, type);
};
const del = (val) => {
  leftTableData.value = leftTableData.value.filter((i) => i.attrCode != val.attrCode);
  formulaStore().ExternalList = leftTableData.value;
  emit("delexpression", [val], type);
};
function different(arr1, arr2) {
  // 使用 filter 方法过滤出两个数组中的对象的 code 属性值不相同的对象
  const differentItems = arr1.filter((item1) => {
    return !arr2.some((item2) => item2.attrCode === item1.attrCode);
  });

  return differentItems;
}
function mergeArrays(array1, array2) {
  for (const item1 of array1) {
    for (const item2 of array2) {
      if (item1.attrCode === item2.attrCode) {
        // 如果 code 相同，则将数组2的项赋值给数组1
        Object.assign(item1, item2);

        // 如果你需要保留数组1中的原始项，可以使用 Object.assign() 来进行赋值
        // item1 = Object.assign(item1, item2);
        break; // 找到对应项后可以跳出内层循环
      }
    }
  }
}
getTypeList();
const saveAssembly = (selection) => {
  if (selection.length) {
    selection[0].name = selection[0].finishedProductName + "," + rowData.value.attrName;
    rowData.value.selectAssembly = selection[0];
  } else {
    rowData.value.selectAssembly = null;
  }
  assemblyFlag.value = false;
  emit("upActualValue", rowData.value, type);
};
const openAssembly = (val) => {
  rowData.value = val;
  assemblyFlag.value = true;
};
const addAssembly = (row) => {
  if (row.count) {
    row.count += 1;
  } else {
    row.count = 0;
    row.count += 1;
  }

  emit("addrow", row, type);
};
</script>
<style scoped lang="scss">
@import "./style/styles.css";
.del {
  color: red;
  cursor: pointer;
}
</style>
