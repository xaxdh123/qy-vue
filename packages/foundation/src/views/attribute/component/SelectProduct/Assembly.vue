<template>
  <div>
    <div>
      <div class="flex mb-4 items-center min-h-[24px]">
        <span class="whitespace-nowrap">已选项</span>
        <div class="tag-wrapper ml-2">
          <el-tag
            v-for="s in selection"
            :key="s.finishedProductCode"
            closable
            class="mr-1 mb-1"
            @close="handleCloseTag(s)"
          >
            {{ s.finishedProductName }}
          </el-tag>
        </div>
      </div>

      <el-form inline>
        <el-form-item label="分类">
          <el-tree-select
            v-model="queryForm.category"
            clearable
            class="w-full"
            :data="categories"
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
            @change="getList({ page: 1 })"
          />
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="queryForm.conditions"
            clearable
            placeholder="名称"
            @keydown.enter.prevent="getList({ page: 1 })"
            @clear="getList({ page: 1 })"
          />
        </el-form-item>
        <el-form-item label="类型">
          <el-select
            v-model="queryForm.type"
            placeholder="请选择类型"
            @change="getList({ page: 1 })"
            clearable
          >
            <el-option label="成品" value="GC-FP-TY-FULL" />
            <el-option label="部件" value="GC-FP-TY-WIDGET" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button @click="getList({ page: 1 })"> 查询 </el-button>
        </el-form-item>
      </el-form>
    </div>
    <div>
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="tableData"
        height="400px"
        row-key="finishedProductCode"
        border
        style="width: 100%"
        @selection-change="handleSelect"
        @row-click="select"
      >
        <el-table-column type="selection" reserve-selection width="55" />
        <el-table-column property="finishedProductCode" label="编码" align="center" />
        <el-table-column property="finishedProductName" label="名称" align="center" />
      </el-table>
      <pagination
        v-show="total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="total"
        @pagination="getList"
      />
    </div>
    <div class="flex justify-center w-full mt-10">
      <el-button type="primary" class="w-[250px]" @click="add" v-loading="subLoading">
        确定
      </el-button>
    </div>
  </div>
</template>
<script setup>
import ProductAPI from "@/api/__generated__/Product";
import Pagination from "@qiyin/components/Pagination";
import { ref, reactive, withDefaults, watch, defineProps } from "vue";
import { usePaginationSelect } from "@/hooks";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { ElMessage } from "element-plus";
const props = defineProps({
  code: {
    type: String,
    default: "",
  },
  defaultCodes: {
    type: Array,
    default: [],
  },
});

const loading = ref(false);
const total = ref(0);
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: props.code,
  conditions: "",
  category: [],
  type: "",
});
const tableData = ref([]);
const tableRef = ref(null);
const categories = ref([]);
const subLoading = ref(false);
const emit = defineEmits(["close", "add-expansion"]);

const { selection, handleSelect, setDefaultSelect, pushRow } = usePaginationSelect({
  tableRef,
  service: ProductAPI.getProductDetails,
  defaultCodes: props.defaultCodes,
});
async function getList(pagination = {}) {
  queryForm.page = pagination?.page || queryForm.page;
  let arr = [];
  arr = findItemByCode(categories.value, queryForm.category);

  if (arr) {
    const temparr = [];
    arr = await getCateAttrCode([arr]);
    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].cateProductCode) {
          temparr.push(arr[j].cateProductCode); // 添加hidden
        }
        if (arr[j].children) {
          getCateAttrCode(arr[j].children);
        }
      }

      return temparr;
    }
  }
  const body = {
    ...queryForm,
    category: arr === null ? [] : arr === 0 ? [] : arr,
  };
  loading.value = true;
  const res = await ProductAPI.getProductNotHaveAttr(body);

  tableData.value = res.data.records;

  total.value = res.data.total;

  loading.value = false;
  return res;
}
const select = (row) => {
  let arr = selection.value.filter(
    (i) => i.finishedProductCode == row.finishedProductCode
  );
  if (arr.length) {
    tableRef.value.toggleRowSelection(row, false);
  } else {
    tableRef.value.toggleRowSelection(row, true);
  }
};
async function add() {
  if (selection.value.length) {
    subLoading.value = true;
    try {
      const body = {
        code: props.code,
        codes: selection.value.map((i) => i.finishedProductCode),
      };
      const res = await ProductAPI.addProductRelAttr(body);
      ElMessage({
        message: "新增属性成功",
        type: "success",
      });
      emit("close");
    } catch (err) {
      subLoading.value = false;
    }
  } else {
    emit("close");
  }
}
const getcategories = async () => {
  const { data } = await ProductAPI.getProductCategory();
  const tree = arrayToTree(data, "cateProductCode");
  addPropertyToTree(tree, "cateName", "cateProductCode");
  categories.value = tree;
};
function handleCloseTag(value) {
  selection.value = selection.value.filter(
    (i) => i.finishedProductCode !== value.finishedProductCode
  );
  const selectedRows = tableRef.value.getSelectionRows();
  const row = selectedRows.find(
    (i) => i.finishedProductCode === value.finishedProductCode
  );
  if (row) tableRef.value.toggleRowSelection(row, false);
}
function findItemByCode(arr, code) {
  if (code != "") {
    for (const item of arr) {
      if (item.cateProductCode === code) {
        return item;
      }

      if (item.children && item.children.length > 0) {
        const found = findItemByCode(item.children, code);
        if (found) {
          return found;
        }
      }
    }
  }

  return null;
}
getcategories();

getList();
</script>
<style scoped>
.el-select {
  margin: 0;
}
</style>
