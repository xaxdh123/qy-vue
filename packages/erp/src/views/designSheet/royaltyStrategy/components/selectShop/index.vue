<template>
  <append-dialog
    :open="props.open"
    width="1400px"
    top="20px"
    title="选择产品"
    :selected="selection"
    :selectCate="props.selectCate"
    :selection="props.single ? 'single' : 'multi'"
    :isSide="true"
    searchKey="conditions"
    :category="RequestAPI.getProductCategory"
    :category-formatter="['cateName', 'productCateCode']"
    :type-selection-props="{
      disabled: !!props.attrKeyType,
    }"
    :query-params="{
      type: 'GC-FP-TY-FULL',
      pageSize: 9999,
    }"
    :query="RequestAPI.getProductList"
    :table-props="{
      height: '500',
    }"
    tag-name="finishedProductName"
    main-key="finishedProductCode"
    @close="emit('close')"
    @submit="handleSubmit"
  >
    <template #category="{ state, cate, form, getData, changeIndexShow }">
      <Category
        ref="cateRef"
        :get-api="RequestAPI.getProductCategory"
        :search-api="RequestAPI.getSellingChildCategory"
        code="cateProductCode"
        prefix="PC"
        :selectCate="props.selectCate"
        :state="cate"
        @change="
          (node) => {
            console.log(node, 333);
            getData(node);
          }
        "
        @showIndex="
          (node) => {
            changeIndexShow(node);
          }
        "
      />
    </template>
    <template #cols>
      <el-table-column prop="finishedProductCode" label="产品编码" align="center" />
      <el-table-column prop="finishedProductName" label="产品名称" align="center" />
      <el-table-column prop="productCateName" label="产品分类" align="center" />
      <el-table-column prop="remark" label="备注" align="center" />
      <el-table-column prop="productTypeName" label="产品类型" align="center" />
    </template>
  </append-dialog>
</template>

<script setup name="" lang="jsx">
import { RequestAPI } from "@api/index";
import appendDialog from "./selectDialog";
import Category from "./Category/index.vue";
import { ref } from "vue";
import { arrayToTree, addPropertyToTree, getValueByPath } from "@qiyin/utils";
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  attrKeyType: {
    type: String,
    default: "",
  },
  selection: {
    type: Array,
    default: () => [],
  },
  single: {
    type: Boolean,
    default: false,
  },
  single: false,
  selectable: {
    type: Boolean,
    default: true,
  },
  selectCate: {
    type: Array,
    default: () => [],
  },
});
watch(props.selection, (newVal) => {
  console.log(newVal, "newVal");
});
const tableRef = ref(null);
const cateRef = ref(null);
const cateList = ref([]);
const emit = defineEmits(["close", "add-attribute", "getData", "changeIndexShow"]);

function handleSubmit(state) {
  emit("add-attribute", state.selection, cateRef.value.iscateSelect());
}

function formatRes(res) {
  return {
    data: {
      records: res.data,
      total: 0,
    },
  };
}
</script>
