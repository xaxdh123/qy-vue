<template>
  <qyDialog
    v-bind="attrs"
    :title="props.title"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    width="1200px"
    align-center
    append-to-body
    @confirm="submit"
    @cancel="handleClosed"
  >
    <div class="selected-attrs">
      <span class="whitespace-nowrap">已选项</span>
      <div v-if="state.selection.length">
        <el-tooltip content="拖拽选择调整顺序" placement="right" effect="light">
          <draggable
            v-model="state.selection"
            item-key="attrCode"
            class="cursor-move"
            @start="state.drag = true"
            @end="state.drag = false"
          >
            <template #item="{ element, index }">
              <el-tag
                closable
                class="mb-0.5"
                style="margin-right: 6px"
                @close="handleCloseTag(element)"
                v-if="index < 20 || state.showAll"
              >
                {{ getValueByPath(element, props.tagName) }}
              </el-tag>
            </template>
          </draggable>
        </el-tooltip>
        <el-button
          v-if="state.selection.length > 20"
          type="text"
          style="margin-left: 8px"
          @click="state.showAll = !state.showAll"
        >
          {{ state.showAll ? "收起" : `展开全部(${state.selection.length})` }}
        </el-button>
      </div>
      <div v-else>
        <el-tag type="info"> 无 </el-tag>
      </div>
    </div>
    <div class="mt-4">
      <el-form inline>
        <div>
          <div class="flex justify-between">
            <div>
              <!-- <el-form-item label="分类" v-if="props.category">
                <el-tree-select
                  v-model="queryForm.category"
                  class="w-full"
                  :data="state.categories"
                  clearable
                  placeholder="请选择分类"
                  check-strictly
                  :render-after-expand="false"
                  @change="
                    () => {
                      categoryNode = [];
                      handleConditionChange();
                    }
                  "
                />
              </el-form-item> -->
              <el-form-item label="类型" v-if="props.type">
                <el-select
                  v-model="queryForm.type"
                  @change="handleConditionChange"
                  clearable
                  v-bind="props.typeSelectionProps"
                >
                  <el-option
                    v-for="item in props.type"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </div>
            <div>
              <el-button
                type="primary"
                @click="state.dialogOpen = true"
                v-if="props.append"
              >
                新增
              </el-button>
              <slot name="bar" />
            </div>
            <div class="float-right">
              <el-form-item label="搜索" v-if="props.searchKey">
                <el-input
                  v-model="queryForm[props.searchKey]"
                  clearable
                  style="width: 200px"
                  @keydown.enter.prevent="
                    () => {
                      handleConditionChange();
                    }
                  "
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleConditionChange">
                  查询
                </el-button>
              </el-form-item>
            </div>
          </div>
        </div>
      </el-form>
      <el-container style="height: 625px">
        <div class="w-[300px]" v-if="props.isSide">
          <slot
            name="category"
            :state="state"
            :form="queryForm"
            :cate="cate"
            :getData="handleNodeCateChange"
            :changeIndexShow="changeIndexShow"
          />
        </div>
        <el-main>
          <qy-table
            ref="tableRef"
            :data="state.tableData"
            v-loading="loading"
            @select="handleSelect"
            @select-all="handleSelect"
            @row-click="pushRow"
            :row-key="props.mainKey"
            :row-class-name="tableRowClassName"
            border
            v-bind="props.tableProps"
            style="width: 100%"
            max-height="500px"
          >
            <el-table-column
              v-if="props.selection === 'multi'"
              type="selection"
              reserve-selection
              :selectable="props.tableProps.selectable"
              width="35"
            />
            <slot name="cols" />
          </qy-table>
          <div class="pagination-wrapper">
            <!-- <pagination
              v-show="state.total > 0"
              v-model:page="queryForm.page"
              v-model:limit="queryForm.pageSize"
              :total="state.total"
              @pagination="handleConditionChange"
            /> -->
          </div>
        </el-main>
      </el-container>
    </div>
    <slot
      name="dialog"
      :state="state"
      :form="queryForm"
      :getData="handleConditionChange"
    />
  </qyDialog>
</template>
<script setup lang="tsx">
import { useAttrs, withDefaults, reactive, ref, watch, nextTick, provide } from "vue";
import { isFunction } from "@qiyin/utils";
import { ElTable, valueEquals } from "element-plus";
import to from "await-to-js";
import { arrayToTree, addPropertyToTree, getValueByPath } from "@qiyin/utils";
import draggable from "vuedraggable";
import Category from "../Category/index.vue";
import type { filter } from "lodash-es";
import qyDialog from "@qiyin/components/qyDialog";
const updateTabel = function (value) {
  queryForm.category = [];
  getData({ page: 1 });
};
const attrs = useAttrs();
const emit = defineEmits(["close", "submit"]);
defineExpose({
  handleConditionChange,
  handleNodeCateChange,
  changeIndexShow,
  getTableRef: () => tableRef,
  getTableData: () => state.tableData,
});
provide("updateTabelDialog", updateTabel);

interface PropsTypes {
  /**
   * 弹框标题
   */
  title?: string;
  /**
   * 弹出是否打开
   */
  open?: boolean;
  /**
   * 弹出有侧边分类
   */
  isSide?: boolean;
  /**
   * 多选、单选、无选择
   */
  selection?: "single" | "multi" | "none";

  /**
   * 默认选中数据
   */
  selected?: any[];
  /**
   * 搜索的键名
   */
  searchKey?: string | null;
  /**
   * 分类传数组或者请求方法
   */
  category?: any[] | ((...args: any) => Promise<any>) | false;
  /**
   * 类型格式化参数，如果传函数，返回格式化后的类型，否则传入addPropertyToTree方法的后两个参数
   */
  categoryFormatter?: ((val: any) => any[]) | [string, string] | undefined;
  /**
   * 类型传数组或者请求方法
   */
  type?: { label: any; value: any }[] | false;
  /**
   * 选中项的label
   */
  tagName?: string;
  /**
   * 是否有新增按钮
   */
  append?: boolean;
  /**
   * 是否有批量删除按钮
   */
  delete?: boolean;
  /**
   * 默认搜索参数
   */
  queryParams?: Record<string, any>;
  /**
   * 获取数据接口
   */
  query?: (query: any) => Promise<any>;
  /**
   * 数据的主键，比如选择属性的主键为attrCode
   */
  mainKey?: string;
  /**
   * 传给table的prop
   */
  tableProps?: Record<string, any>;
  /**
   * 传给类型选择的prop
   */
  typeSelectionProps?: Record<string, any>;
  /**
   * 对列表请求的response进行格式化
   */
  responseFormatter?: (res: Record<string, any>) => Record<string, any>;
  cols?: any[];
  selectCate?: any[];
  /**
   * 对列表请求的response进行格式化
   */
  select?: Object;
}

const props = withDefaults(defineProps<PropsTypes>(), {
  open: true,
  isSide: false,
  selection: "single",
  searchKey: "conditions",
  mainKey: "",
  tagName: "",
  selected: () => [],
  selectCate: () => [],
  category: false,
  categoryFormatter: undefined,
  type: false,
  append: false,
  delete: false,
  typeSelectionProps: () => ({}),
  queryParams: () => ({}),
  tableProps: () => ({}),
  select: null,
});

const categoryNode = ref([]);
const queryForm = reactive({
  category: [],
  code: "",
  [props.searchKey]: "",
  page: 1,
  pageSize: 10,
  type: "",

  ...props.queryParams,
});
// 当前表格  分类整合的数据
const allSelection = ref([]);
const allTable = ref([]);

const state = reactive({
  total: 0,
  tableData: [],
  open: false,
  selection: props.selected,
  categories: [],
  cateSelect: [],
  types: [],
  tableRef: null,
  drag: false,
  dialogOpen: false,
  showAll: false,
});
const cate = ref();
const tableRef = ref();
const loading = ref(false);

watch(
  [() => props.selected, () => props.open],
  () => {
    if (props.open) {
      state.selection = props.selected;

      setDefaultSelect();
    }
  },
  { immediate: true, deep: true }
);
watch(
  () => props.select,
  async () => {
    if (props.select) {
      let body = {
        ...queryForm,
        [props.searchKey]: props.select[props.mainKey],
        category: [],
      };
      let [err, res] = await to(props.query(body));
      if (err) return;
      if (props.responseFormatter) {
        res = await props.responseFormatter(res);
      }

      if (props.selection === "multi") {
        tableRef.value.toggleRowSelection(res.data.records[0], true);
        state.selection = state.selection.filter(
          (i) => i[props.mainKey] != res.data.records[0][props.mainKey]
        );
        state.selection.push(res.data.records[0]);
      } else {
        tableRef.value.setCurrentRow(res.data.records[0]);

        state.selection = [res.data.records[0]];
      }
    }
  }
);

async function init() {
  await getCategory();
  await getData();
}

async function getData(pagination?) {
  const [currentSelectRow] = state.selection;
  queryForm.page = pagination?.page || queryForm.page;
  const category = categoryNode.value.length
    ? categoryNode.value
    : getCategoryQueryParam(state.categories);
  const body = {
    ...queryForm,
    [props["searchKey"]]: queryForm[props.searchKey].trim(),
    category,
  };
  let [err, res] = await to(props.query(body));
  if (err) return;
  if (props.responseFormatter) {
    res = await props.responseFormatter(res);
  }
  console.log(res, 333);
  state.tableData = res.data.records;
  allTable.value = res.data.records;
  state.total = res.data.total;
  state.selection = state.selection.map((item) =>
    allTable.value.find((i) => i[props.mainKey] === item[props.mainKey])
  );
  nextTick(() => {
    if (props.selection === "single" && currentSelectRow) {
      tableRef.value.toggleRowSelection(currentSelectRow, true);
      // tableRef.value.setCurrentRow(currentSelectRow);
    }
    // 有侧边分类
    if (props.isSide) {
      allSelection.value = nestedCategories(JSON.parse(JSON.stringify(res.data.records)));
      cate.value = isDeleteCate(state.selection, allSelection.value);
    }
  });

  return res;
}

async function getCategory() {
  if (!props.category) return;
  if (Array.isArray(props.category)) {
    return (state.categories = props.category);
  }
  setTimeout(async () => {
    const [err, res] = await to(props.category({}, {}));
    if (err) return;

    if (isFunction(props.categoryFormatter)) {
      state.categories = props.categoryFormatter(res.data);
    } else {
      const [name, code] = props.categoryFormatter;
      const tree = arrayToTree(res.data, "cateProductCode");
      addPropertyToTree(tree, name, "cateProductCode");
      state.categories = tree;
    }
  }, 100);
}

function filteredList(data, code) {
  3;

  // 有多个搜索项
  if (typeof data === "object") {
    const reg = new RegExp(data[0]);
    const reg1 = new RegExp(data[1]);
    let ii = allTable.value.filter((item) => reg.test(item[code[0]]));
    return ii.filter((item) => reg1.test(item[code[1]]));
  } else {
    const reg = new RegExp(data);
    return allTable.value.filter((item) => reg.test(item[code]));
  }
}

async function handleConditionChange() {
  loading.value = true;

  let tempData = [];

  if (queryForm.category.length && queryForm[props.searchKey]) {
    let body = queryForm.category;

    for (let i = 0; i < body.length; i++) {
      let data = filteredList(
        [body[i], queryForm[props.searchKey]],
        ["productCateCode", "finishedProductName"]
      );

      tempData.push(...data);
    }
  } else if (queryForm.category.length === 0 && queryForm[props.searchKey]) {
    // 只有搜索项
    let data = filteredList(queryForm[props.searchKey], "finishedProductName");
    tempData.push(...data);
  } else if (queryForm.category.length && !queryForm[props.searchKey]) {
    let body = queryForm.category;
    // 只有分类项
    for (let i = 0; i < body.length; i++) {
      let data = filteredList(body[i], "productCateCode");
      tempData.push(...data);
    }
  } else if (!queryForm.category.length && !queryForm[props.searchKey]) {
    tempData = allTable.value;
  }

  state.tableData = tempData;

  loading.value = false;
}

function setDefaultSelect() {
  nextTick(() => {
    state.selection.forEach((row) => {
      if (props.selection === "multi") {
        tableRef.value?.toggleRowSelection(row, true);
      } else {
        tableRef.value.setCurrentRow(row);
      }
    });
  });
}

function tableRowClassName({ row }) {
  if (!props.tableProps?.selectable) return "";

  return props.tableProps.selectable(row) ? "" : "!bg-red-50";
}

function getCategoryQueryParam(categories) {
  const { category } = queryForm;
  if (!category || !category.length) return [];

  const searchCategory = (list) => {
    for (const item of list) {
      if (item.value === category) return item;
      const res = searchCategory(item.children);
      if (res) return res;
    }
  };

  const target = searchCategory(categories);
  const cates = [];

  const getList = (item, cates) => {
    cates.push(item.value);
    for (const i of item.children) {
      getList(i, cates);
    }
  };
  getList(target, cates);
  return cates;
}

function submit() {
  emit("submit", state);
}

function handleClosed() {
  emit("close");
}
// 单击分类名称 显示当前分类的数据
function changeIndexShow(showData) {
  queryForm.category = showData;
  console.log(showData, 333);
  let data = [];
  showData.forEach((val) => {
    data.push(...allTable.value.filter((item) => item.productCateCode === val));
  });
  state.tableData = data;
}

// 侧边分类值变化
async function handleNodeCateChange(node) {
  /**node为 全选值 和上次剩余的值 已过滤掉点击取消全选的值
   * allselect 为 true 为全选 是当前请求的参数值 false说明是上次剩余的参数值
   * state.selection 添加目前全选中分类的数据 删除点击取消全选分类的值 又要保留没有全选后的剩余值
   *  */

  loading.value = true;
  // 侧边分类值 当前请求的分类参数值
  categoryNode.value = node
    .filter((val) => val.allSelect)
    .map((item) => {
      if (item.allSelect) return item.code;
    });
  let selectLength = node
    .filter((val) => val.allSelect)
    .map((item) => {
      if (item.allSelect) return item.code;
    });
  let tempArr = [];
  let tempData = [];
  queryForm.category = categoryNode.value;
  // 筛选出当前选中分类中 所有数据 展示在页面上
  if (selectLength.length) {
    selectLength.filter((val) => {
      let data = allTable.value.filter(
        (item) => item[props.categoryFormatter[1]] === val
      );
      tempData.push(...data);
    });
  } else {
    tempData = allTable.value;
  }
  state.tableData = tempData;
  // const res = await getData()

  // 清空表格里所有选中的值
  tableRef.value?.clearSelection();

  // 未全选分类里还有上次剩余的值
  if (node.length) {
    // 未全选还剩的值
    let arr = node.filter((item) => !item.allSelect);
    arr.forEach((item) => {
      if (!item.allSelect) {
        let data = state.selection.filter(
          (val) => val[props.categoryFormatter[1]] === item.code
        );
        tempArr.push(...data);
      }
    });
  } else {
    tempArr = [];
  }
  // 有剩余的值 重新勾选上
  tempArr.forEach((val) => {
    tableRef.value.toggleRowSelection(val, true);
  });
  state.selection = JSON.parse(JSON.stringify(tempArr));

  if (selectLength?.length) {
    // 全选的数据
    state.tableData.forEach((row) => {
      const curIndex = state.selection.findIndex(
        (val) => val[props.mainKey] === row[props.mainKey]
      );
      if (curIndex <= -1) {
        tableRef.value?.toggleRowSelection(row, true);
        state.selection.push(row);
      }
    });
  }

  // allSelection.value = nestedCategories(JSON.parse(JSON.stringify(res.data.records)))

  loading.value = false;
}

function handleSelect(selectedRows: any) {
  state.selection = selectedRows;
  // 判断右侧分类是否全选
  if (props.isSide) {
    cate.value = isDeleteCate(state.selection, allSelection.value);
  }
}

function pushRow(row) {
  if (isFunction(props.tableProps?.selectable)) {
    const selectable = props.tableProps.selectable(row);
    if (!selectable) {
      return;
    }
  }

  if (props.selection === "single") {
    state.selection = [row];
  } else {
    const indexTag = state.selection.findIndex(
      (val) => val[props.mainKey] === row[props.mainKey]
    );
    if (indexTag <= -1) {
      state.selection.push(row);
    } else {
      state.selection.splice(indexTag, 1);
    }
    tableRef.value.toggleRowSelection(row, indexTag === -1);
  }
  // 判断右侧分类是否全选
  if (props.isSide) {
    cate.value = isDeleteCate(state.selection, allSelection.value);
  }
}

function isDeleteCate(selection, data) {
  let selectionnode = nestedCategories(JSON.parse(JSON.stringify(selection)));
  let isdeletCate = [];

  for (const item of data) {
    // 判断是否全选
    const indexCur = selectionnode.findIndex(
      (val) => val[props.categoryFormatter[1]] === item[props.categoryFormatter[1]]
    );
    if (indexCur > -1) {
      // 找到当前分类的选择项 与 当前全部分类数据相比较
      if (
        (selectionnode[indexCur]?.children
          ? selectionnode[indexCur]?.children?.length + 1
          : 1) < (item?.children ? item.children.length + 1 : 1)
      ) {
        isdeletCate.push({
          code: selectionnode[indexCur][props.categoryFormatter[1]],
          isdel: true,
        });
      } else {
        isdeletCate.push({
          code: selectionnode[indexCur][props.categoryFormatter[1]],
          isdel: false,
        });
      }
    } else {
      isdeletCate.push({ code: item[props.categoryFormatter[1]], isdel: true });
    }
  }
  return isdeletCate;
}

function nestedCategories(data: any) {
  let ret = [];
  for (const item of data) {
    const target = ret.findIndex(
      (i) => i[props.categoryFormatter[1]] === item[props.categoryFormatter[1]]
    );
    if (target > -1) {
      (ret[target]?.children ? ret[target]?.children : (ret[target].children = [])).push(
        item
      );
    } else {
      ret.push(item);
    }
  }
  return ret;
}

function handleCloseTag(value: any) {
  state.selection = state.selection.filter((i) => i !== value);
  if (props.selection === "single") {
    tableRef.value.setCurrentRow();
    state.selection = [];
  } else {
    const selectedRows = tableRef.value.getSelectionRows();
    const row = selectedRows.find((i) => i[props.mainKey] === value[props.mainKey]);
    if (row) {
      tableRef.value.toggleRowSelection(row, false);
      if (props.isSide) cate.value = isDeleteCate(state.selection, allSelection.value);
    }
  }
}
</script>
<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 10px;
  }
}
.controls {
  margin-top: 24px;
}

:deep(.success-row) {
  --el-table-tr-bg-color: var(--el-fill-color-light) !important;
  cursor: not-allowed;
}
.pagination-wrapper {
  margin-bottom: 30px;
}
.tag-wrapper {
  > * {
    margin-right: 8px;
  }
}
</style>
