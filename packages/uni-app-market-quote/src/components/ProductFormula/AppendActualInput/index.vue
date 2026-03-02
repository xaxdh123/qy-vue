<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="24">
        <el-form
          ref="formRef"
          :label-width="70"
          :rules="rules"
          :model="selectform"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="名称" prop="inputParamGroupName">
                <el-input
                  v-model="selectform.inputParamGroupName"
                  :disabled="isDetail"
                  autofocus
                  maxlength="28"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item label="分类" prop="inputParamGroupCateCode">
                <el-tree-select
                  v-model="selectform.inputParamGroupCateCode"
                  class="w-full"
                  :data="categories"
                  clearable
                  placeholder="请选择分类"
                  check-strictly
                  :disabled="isDetail"
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="selectform.sortNo" :disabled="isDetail" />
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="inputParamGroupCode">
                <el-input
                  v-model="selectform.inputParamGroupCode"
                  :disabled="isDetail || isEdit"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> PG- </template>
                </el-input>
              </el-form-item>
              <el-form-item label="说明" prop="inputParamGroupDescription">
                <el-input
                  v-model="selectform.inputParamGroupDescription"
                  :disabled="isDetail"
                  type="textarea"
                  maxlength="100"
                />
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group v-model="selectform.curStatus" :disabled="isDetail">
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-col>
    </el-row>
    <ElRow justify="center">
      <el-col :span="18">
        <div class="flex justify-between mb-2 items-center">
          <div class="text-gray-700 text-sm">入参</div>
          <div v-if="!isDetail">
            <el-button size="small" type="primary" @click="handleOpen"> 选择 </el-button>
            <el-button size="small" type="danger" @click="deleteList">
              批量删除
            </el-button>
          </div>
        </div>
        <el-table
          ref="tableRef"
          :data="tableData"
          row-key="inputParamCode"
          border
          size="small"
          style="width: 100%"
        >
          <el-table-column type="selection" width="35" />
          <el-table-column prop="inputParamCode" label="编码" show-overflow-tooltip />
          <el-table-column prop="inputParamName" label="入参名称" show-overflow-tooltip />
          <el-table-column
            prop="inputParamTypeValue"
            label="入参类型"
            show-overflow-tooltip
            ><template #default="{ row }">{{
              row.inputParamTypeValue
            }}</template></el-table-column
          >
          <el-table-column label="操作" fixed="right" width="300">
            <template #default="{ row, $index }">
              <el-button type="success" text @click="move(row, -1)" :disabled="isDetail">
                上移
              </el-button>
              <el-button type="success" text @click="move(row, 1)" :disabled="isDetail">
                下移
              </el-button>
              <el-button
                type="success"
                text
                @click="edit(row, $index)"
                :disabled="isDetail"
              >
                编辑
              </el-button>
              <el-button :disabled="isDetail" type="danger" text @click="deleteList(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table></el-col
      >
    </ElRow>
    <el-row justify="center"
      ><el-button type="primary" @click="submit" style="width: 375px; margin-top: 40px"
        >提交</el-button
      ></el-row
    >
    <addCom
      v-if="materialFlag"
      :open="materialFlag"
      :selectData="tableData"
      @close="materialFlag = false"
      @add-actualVlaue="selectLimit"
    />
  </div>
</template>

<script setup name="ActualInputAppend">
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { GroupCategoryAPI, ParamGroupAPI } from "@api/index";
import { ElMessage, ElButton, ElLink } from "element-plus";
import { useBottomBar, usePinyin } from "@/hooks";
import { useIndex } from "./use-index";
import addCom from "./Formula.vue";
import Material from "./add.vue";
import to from "await-to-js";
import { useRouter } from "vue-router";
import { number } from "echarts";

const router = useRouter();
const state = reactive({});
const emit = defineEmits();
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});
const submitLoading = ref(false);
const { PriceVariableCategoryAPI, selectform } = useIndex(state, props);
const route = useRoute();

const categories = ref([]);

const tableData = ref([]);
const materialFlag = ref(false);
const seleceted = ref(null);
const selecetedIndex = ref(null);
const tableRef = ref(null);

const loadSetupDialog = ref(false);

// 只能查看
const isDetail = computed(() => {
  return route.name === "ActualInputDetail";
});

const mapping = {
  GC_FP_OUTSIDE: "外部入参",
  GC_FP_FORM: "表单入参",
  GC_FP_FORMULA: "公式入参",
  GC_FP_RANGE: "自定义区间入参",
  GC_FP_VARIABLE: "公共变量入参",
  GC_FP_BOX: "中间箱变量入参",
  GC_FP_FUNCTION: "自定义函数入参",
  GC_FP_MODEL: "计算模型入参",
};

const isEdit = computed(() => {
  return route.name === "ActualInputEdit";
});
// 表单名称
const formRef = ref();
const rules = reactive({
  inputParamGroupName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  inputParamGroupCateCode: [
    {
      required: true,
      message: "缺少分类",
      trigger: "blur",
    },
  ],
  curStatus: [
    {
      required: true,
      message: "缺少状态",
      trigger: "blur",
    },
  ],
  inputParamGroupCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
});

if (route.name === "ActualInputAppend") {
  selectform.inputParamGroupCateCode = route.query.cate;
}
const firstLetter = usePinyin(toRef(selectform, "inputParamGroupName"));
watch(firstLetter, () => {
  if (route.name !== "ActualInputEdit") {
    selectform.inputParamGroupCode = firstLetter.value;
  }
});

function getCraftIndex(row) {
  for (const item in tableData.value) {
    if (tableData.value[item].inputParamCode === row.inputParamCode) {
      return item;
    }
  }
}

function move(row, step) {
  const index = getCraftIndex(row);
  if (index <= -1) return;

  const moveTarget = tableData.value[Number(index) + Number(step)];

  if (!moveTarget) return;
  [tableData.value[Number(index)], tableData.value[Number(index) + Number(step)]] = [
    tableData.value[Number(index) + Number(step)],
    tableData.value[Number(index)],
  ];
}

const SETUP_KEY = "actualInput_setup";
function saveSetup() {
  const setup = {
    selectform,
    tableData: tableData.value,
  };
  localStorage.setItem(SETUP_KEY, JSON.stringify(setup));
  ElMessage.success("保存成功");
}

function loadSetup() {
  let setup;
  try {
    setup = JSON.parse(localStorage.getItem(SETUP_KEY));
  } catch (e) {
    removeSetup();
    ElMessage.error("读取保存失败");
    loadSetupDialog.value = false;
  }
  Object.assign(selectform, setup.selectform);
  tableData.value = JSON.parse(JSON.stringify(setup.tableData));
  loadSetupDialog.value = false;
}

function removeSetup() {
  localStorage.removeItem(SETUP_KEY);
  loadSetupDialog.value = false;
}

// 初始化分类的树数据
async function init() {
  const res = await GroupCategoryAPI.getCategoryList();
  const tree = arrayToTree(res.data, "cateCode");
  addPropertyToTree(tree, "cateName", "cateCode");
  categories.value = tree;
}

async function editInit() {
  const res = await ParamGroupAPI.getParamGroupVo({
    code: route.query.code,
  });
  // selectform
  if (route.name === "ActualInputEdit") {
    res.data.inputParamGroupCode = res.data.inputParamGroupCode.split("PG-")[1];
  }
  Object.assign(selectform, res.data);

  tableData.value = res.data.groupRelVOList;
}

async function selectLimit(value) {
  tableData.value = [...tableData.value, ...value];
  materialFlag.value = false;
}

function edit(row, index) {
  seleceted.value = row;
  selecetedIndex.value = index;
  materialFlag.value = true;
}

function handleOpen() {
  selecetedIndex.value = null;
  seleceted.value = [];
  materialFlag.value = true;
}

function deleteList(value) {
  if (value?.inputParamCode) {
    tableData.value = tableData.value.filter(
      (i) => i.inputParamCode !== value.inputParamCode
    );
  } else {
    const list = tableRef.value.getSelectionRows().map((i) => i.inputParamCode);
    tableData.value = tableData.value.filter(
      (item) => !list.includes(item.inputParamCode)
    );
  }
}

async function submit() {
  const validate = await formRef.value.validate();
  if (validate) {
    const groupRelVOList = JSON.parse(JSON.stringify(tableData.value));
    groupRelVOList.forEach((element, index) => {
      element.inputParamGroupCode = `PG-${selectform.inputParamGroupCode}`;
      element.sortNo = index;
    });
    const body = {
      ...selectform,
      inputParamGroupCode: `PG-${selectform.inputParamGroupCode}`,
      inputParamGroupCateCode:
        typeof selectform.inputParamGroupCateCode === "string"
          ? `${selectform.inputParamGroupCateCode}`
          : selectform.inputParamGroupCateCode[
              selectform.inputParamGroupCateCode.length - 1
            ],
      groupRelVOList,
    };
    const res = await ParamGroupAPI.saveParamGroup(body);

    if (res.code === 200) {
      ElMessage.success("提交成功");
      emit("close", body);
    }
  }
}
const isCopyValue = ref(route.query.code);

init();
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
.append-header {
  display: flex;
  align-items: center;
  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}
.form-content {
  display: flex;
}
.attribute-type-container {
  border: 1px solid #cccccc;
  padding: 14px 40px;
}
.table-operations {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 8px;
  > * {
    margin-left: 10px;
  }
}
.row-operations {
  > * {
    margin-right: 8px;
  }
}

.multi-default {
  border: 1px solid #cccccc;
  padding: 4px 12px;
  border-radius: 4px;
  width: 100%;
  min-height: 32px;
  > * {
    margin-right: 6px;
  }
}
.table-wrapper {
  width: 100%;
}
.el-tag.is-closable {
  padding-right: 5px;
  margin-bottom: 10px;
  margin-right: 10px;
}
.cell .el-tag {
  margin-right: 5px;
  margin-bottom: 5px;
}
</style>
