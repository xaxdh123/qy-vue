<template>
  <qyDialog
    :model-value="props.open"
    width="1200px"
    top="59px"
    destroy-on-close
    draggable
    @confirm="submit"
    @cancel="handleClosed"
    align-center
    append-to-body
  >
    <div class="mb-4 pl-5">
      <span class="whitespace-nowrap mr-4">选中项</span
      ><el-tag
        class="mr-2 mb-2"
        v-for="(item, index) in selection"
        closable
        @close="delTag(index, item)"
        >{{ item.finishedProductName }}</el-tag
      >
    </div>
    <div class="flex justify-between">
      <div class="w-[300px] h-[550px] overflow-y-scroll mr-5">
        <el-tree
          ref="treeRef"
          :data="cateList"
          node-key="cateProductCode"
          highlight-current
          @node-click="selectCate"
        />
      </div>
      <div class="w-full">
        <el-form
          ><el-form-item label="搜索"
            ><el-input
              v-model="queryForm.conditions"
              style="width: 240px"
              placeholder="请输入名称编码"
              @keydown.enter.prevent="getList"
            />
            <el-button type="primary" @click="getList" class="ml-5"
              >查询</el-button
            ></el-form-item
          ></el-form
        >
        <qy-table
          ref="tableRef"
          :data="tableData"
          row-key="code"
          style="width: 100%"
          height="500px"
          border
          @select="select"
          @row-click="rowClick"
          @select-all="selectAll"
        >
          <el-table-column type="selection" />
          <el-table-column label="编码" property="finishedProductCode" align="center" />

          <el-table-column property="finishedProductName" label="名称" align="center" />
        </qy-table>
      </div>
    </div>
  </qyDialog>
</template>

<script setup name="User" lang="jsx">
import to from "await-to-js";
import { reactive, ref, computed, nextTick } from "vue";
import qyDialog from "@qiyin/components/qyDialog/index.vue";
import { QuoteAPI, RequestAPI } from "@/api/__generated__";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Array,
    default: null,
  },
});
const queryForm = reactive({
  page: 1,
  pageSize: 999,
  code: "",
  conditions: "",
  category: [],
  type: "",
  required: "",
  productCodes: [],
  createStartTime: "",
  createEndTime: "",
});
const tableData = ref([]);
const cateList = ref([]);
const selection = ref([]);
const tableRef = ref(null);
const emit = defineEmits(["add", "close"]);
const init = async () => {
  if (props.data) {
    selection.value = props.data;
  }
  const [err, res] = await to(
    RequestAPI.getProductCategory({
      page: 0,
      pageSize: 0,
      code: "",
      conditions: "",
      category: [],
      type: "",
      required: "",
      productCodes: [],
      createStartTime: "",
      createEndTime: "",
    })
  );
  if (!err) {
    let tree = arrayToTree(res.data, "cateProductCode");
    addPropertyToTree(tree, "cateName", "cateProductCode");
    cateList.value = tree;
  }

  getList();
};
const getList = async () => {
  const [err, res] = await to(
    RequestAPI.getProductList({
      conditions: queryForm.conditions,
      category: queryForm.category,
      page: 1,
      pageSize: 9999,
      type: "GC-FP-TY-FULL",
      required: "",
    })
  );
  if (!err) {
    tableData.value = res.data.records;
    selection.value.forEach((item) => {
      tableData.value.forEach((item2) => {
        if (item.finishedProductCode === item2.finishedProductCode) {
          nextTick(() => {
            tableRef.value.toggleRowSelection(item2, true);
          });
        }
      });
    });
  }
};

const selectCate = (cate) => {
  let arr = [cate.cateProductCode];
  setArr(cate.children, arr);
  queryForm.category = arr;
  getList();
};
init();
function handleClosed() {
  emit("close");
}
const setArr = (arr, arr2) => {
  arr.forEach((item) => {
    arr2.push(item.cateProductCode);
    if (item.children) {
      setArr(item.children, arr2);
    }
  });
};
const selectCheck = async (val, flag) => {
  console.log(val);
  //     let arr = [val.cateProductCode];
  //     setArr(val.children, arr);
  //     queryForm.category = arr;
  //     await getList();
  //   if (flag) {

  //     tableData.value.forEach((item) => {
  //       let index = selection.value.findIndex((i) => i.code === item.code);
  //       if (index === -1) {
  //         selection.value.push(item);
  //         tableRef.value.toggleRowSelection(item, true);
  //       }
  //     });
  //   }else{

  //   }
};
const rowClick = (row) => {
  let index = selection.value.findIndex(
    (i) => i.finishedProductCode === row.finishedProductCode
  );
  if (index === -1) {
    tableRef.value.toggleRowSelection(row, true);
    selection.value.push(row);
  } else {
    tableRef.value.toggleRowSelection(row, false);
    selection.value.splice(index, 1);
  }
};
const select = (arr, row) => {
  rowClick(row);
};
const selectAll = (arr) => {
  tableData.value.forEach((item) => {
    let index = selection.value.findIndex(
      (i) => i.finishedProductCode === item.finishedProductCode
    );
    if (index === -1) {
      if (arr.length) {
        selection.value.push(item);
      }
    } else {
      if (arr.length === 0) {
        selection.value.splice(index, 1);
      }
    }
  });
};
const delTag = (i, row) => {
  selection.value.splice(i, 1);
  tableRef.value.toggleRowSelection(row, false);
};
const submit = () => {
  emit("save", selection.value);
};
</script>
<style lang="scss"></style>
