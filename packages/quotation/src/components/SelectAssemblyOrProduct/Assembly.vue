<template>
  <div>
    <div class="selected-attrs">
      <span>已选部件</span>
      <div v-if="selection.length" class="tag-wrapper">
        <el-tooltip content="拖拽选择调整顺序" placement="right" effect="light">
          <draggable
            v-model="selection"
            item-key="code"
            class="cursor-move"
            @start="drag = true"
            @end="drag = false"
          >
            <template #item="{ element }">
              <el-tag closable style="margin-right: 6px" @close="handleCloseTag(element)">
                {{ element.finishedProductName }}
              </el-tag>
            </template>
          </draggable>
        </el-tooltip>
      </div>
      <div v-else class="tag-wrapper">无</div>
    </div>
    <div class="controls">
      <el-form inline>
        <el-form-item label="分类">
          <el-tree-select
            v-model="queryForm.category"
            class="w-full"
            :data="categories"
            clearable
            placeholder="请选择分类"
            check-strictly
            :render-after-expand="false"
            @change="getTableList"
          />
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="queryForm.conditions"
            clearable
            style="width: 200px"
            @keydown.enter="getTableList"
            @clear="getTableList"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getTableList"> 查询 </el-button>
        </el-form-item>
      </el-form>
    </div>
    <el-table
      ref="singleTableRef"
      :data="product.tableData"
      highlight-current-row
      style="width: 100%; margin-top: 10px"
      @row-click="handleCurrentChange"
      border
      height="350px"
    >
      <el-table-column property="finishedProductCode" label="编码" align="center" />
      <el-table-column property="finishedProductName" label="名称" align="center" />
    </el-table>
    <el-row justify="end">
      <pagination
        v-show="product.total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="product.total"
        @pagination="getTableList"
    /></el-row>

    <el-row justify="center" style="margin-top: 30px">
      <el-button type="primary" style="width: 200px" @click="save"
        >确定</el-button
      ></el-row
    >
  </div>
</template>
<script setup>
import { ref, reactive, defineEmits } from "vue";
import ProductAPI from "@/api/__generated__/Product";
import draggable from "vuedraggable";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  conditions: "",
  code: "",
  category: [],
  type: "",
  required: "",
  togetherType: "",
  orgCode: "",
});
const product = reactive({
  tableData: [],
  total: 0,
});
const props = defineProps({
  selected: {
    type: Array,
    default: [],
  },
});
const emit = defineEmits(["save", "clsoe"]);
const categories = ref([]);
const selection = ref([]);
const singleTableRef = ref(null);
const selectData = ref([]);
const getTableList = async () => {
  selectData.value = selection.value;
  let arr = [];
  arr = findItemByCode(categories.value, queryForm.category);

  if (arr) {
    const temparr = [];
    arr = await getCateAttrCode([arr]);
    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].catePartCode) {
          temparr.push(arr[j].catePartCode); // 添加hidden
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
  const { data } = await ProductAPI.getProductWidgetList(body);
  product.tableData = data.records;
  if (selection.value.length) {
    product.tableData.map((item) => {
      if (item.finishedProductCode == selection.value[0].finishedProductCode) {
        singleTableRef.value.setCurrentRow(item);
      }
    });
  }
  product.total = data.total;
};
const getCateList = async () => {
  const { data } = await ProductAPI.getProductWidgetCategory();
  const tree = arrayToTree(data, "catePartCode");
  addPropertyToTree(tree, "cateName", "catePartCode");
  categories.value = tree;
};

function findItemByCode(arr, code) {
  if (code != "") {
    for (const item of arr) {
      if (item.catePartCode === code) {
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
const handleCurrentChange = (row) => {
  if (selection.value.length) {
    if (selection.value[0].finishedProductCode == row.finishedProductCode) {
      selection.value = [];
      singleTableRef.value.setCurrentRow();
    } else {
      selection.value = [row];
      singleTableRef.value.setCurrentRow(row);
    }
  } else {
    selection.value = [row];
    singleTableRef.value.setCurrentRow(row);
  }
};
const handleCloseTag = () => {
  selection.value = [];
  singleTableRef.value.setCurrentRow();
};
const init = async () => {
  console.log(props.selected);
  selection.value = props.selected;
  await getCateList();
  await getTableList();
};

const save = () => {
  selection.value.map((item) => {
    item.widgetType = "GC-FP-TY-WIDGET";
  });
  emit("save", selection.value);
};
init();
</script>
<style scoped>
.tag-wrapper {
  display: inline-block;
  margin-left: 10px;
}
.selected-attrs {
  height: 24px;
  margin-bottom: 20px;
}
</style>
