<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <el-form
          ref="formRef"
          :label-width="70"
          :rules="rules"
          :model="selectform"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="名称" prop="expansionName">
                <el-input
                  v-model="selectform.expansionName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item label="分类" prop="expansionCateCode">
                <el-tree-select
                  v-model="selectform.expansionCateCode"
                  class="w-full"
                  :data="categories"
                  clearable
                  placeholder="请选择分类"
                  check-strictly
                  :disabled="onlyready"
                  :render-after-expand="false"
                />
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="selectform.sortNo" :disabled="onlyready" />
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="expansionCode">
                <el-input
                  v-model="selectform.expansionCode"
                  :disabled="onlyready"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> PE- </template>
                </el-input>
              </el-form-item>
              <el-form-item label="说明" prop="expansionDescription">
                <el-input
                  v-model="selectform.expansionDescription"
                  :disabled="onlyready"
                  type="textarea"
                  maxlength="100"
                />
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group v-model="selectform.curStatus" :disabled="onlyready">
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
          <div class="text-gray-700 text-sm">分部件公式</div>
          <div v-if="!onlyready">
            <el-button size="small" type="primary" @click="handleOpen"> 新增 </el-button>
            <el-button size="small" type="danger" @click="deleteList">
              批量删除
            </el-button>
          </div>
        </div>
        <el-table
          ref="tableRef"
          :data="tableData"
          row-key="expansionFormulaCode"
          border
          size="small"
          height="160"
          style="width: 100%"
        >
          <el-table-column type="selection" width="35" />
          <el-table-column prop="expansionFormulaCode" label="编码" show-overflow-tooltip>
          </el-table-column>
          <el-table-column
            prop="expansionFormulaName"
            label="名称"
            show-overflow-tooltip
          />
          <el-table-column
            prop="lengthFormulaCode"
            label="长公式"
            show-overflow-tooltip
          />
          <el-table-column prop="widthFormulaCode" label="宽公式" show-overflow-tooltip>
          </el-table-column> </el-table
      ></el-col>
    </ElRow>
    <el-row justify="center">
      <el-button type="primary" class="submit" @click="save" v-loading="submitLoading"
        >提交</el-button
      ></el-row
    >
    <Material
      v-if="materialFlag"
      :open="materialFlag"
      :default-codes="tableData.map((item) => item.expansionFormulaCode)"
      @close="materialFlag = false"
      @add-attribute="selectLimit"
      :productName="props.productName"
    />
  </div>
</template>

<script setup>
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { ExpansionCategoryAPI, ExpansionFormulaWidgetAPI } from "@api/index";
import { ElMessage, ElButton, ElLink } from "element-plus";
import { useBottomBar, usePinyin } from "@qiyin/hooks";
import { useIndex } from "./use-index";
import { customPinyin, pinyin } from "pinyin-pro";
import Material from "./add.vue";
import to from "await-to-js";
import { useRouter } from "vue-router";

const router = useRouter();
const state = reactive({});
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  embedCode: {
    type: String,
    default: null,
  },
  productName: {
    type: String,
    default: null,
  },
});
const emit = defineEmits();
const submitLoading = ref(false);
const { PriceVariableCategoryAPI, ExpansionAPI, selectform } = useIndex(state, props);
const route = useRoute();

const editForm = route.query;
const categories = ref([]);

const breadth = ref([]);
const lengthList = ref([]);

// const addLength = ref(false)

const tableData = ref([]);
const materialFlag = ref(false);
const isLength = ref(null);
const tableRef = ref(null);

const loadSetupDialog = ref(false);

// 只能查看
const onlyready = false;
// 表单名称
const formRef = ref();
const rules = reactive({
  expansionName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  // expansionCateCode: [{
  //   required: true, message: '缺少分类', trigger: 'blur'
  // }],
  curStatus: [
    {
      required: true,
      message: "缺少材质状态",
      trigger: "blur",
    },
  ],
  expansionCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
});
watch(
  () => selectform.expansionName,
  () => {
    capitalize(selectform.expansionName);
  }
);
const capitalize = (val) => {
  let code = pinyin(val, { pattern: "first", type: "array" }).join("");

  selectform.expansionCode = pinyin(code, {
    toneType: "none",
  })
    .replace(/\s/g, "")
    .toUpperCase();
};
const SETUP_MATERIAL_KEY = "expansionMode_setup";
function saveSetup() {
  const setup = {
    selectform,
    tableData: tableData.value,
  };
  localStorage.setItem(SETUP_MATERIAL_KEY, JSON.stringify(setup));
  ElMessage.success("保存成功");
}

function loadSetup() {
  let setup;
  try {
    setup = JSON.parse(localStorage.getItem(SETUP_MATERIAL_KEY));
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
  localStorage.removeItem(SETUP_MATERIAL_KEY);
  loadSetupDialog.value = false;
}

// 初始化分类的树数据
async function init() {
  const res = await ExpansionCategoryAPI.getExpansionCategoryList();
  const tree = arrayToTree(res.data, "expansionCateCode");
  addPropertyToTree(tree, "cateName", "expansionCateCode");
  categories.value = tree;
  if (props.embedCode) {
    await editInit();
  }
  if (props.productName) {
    selectform.expansionName = props.productName + "展开方式";
  }
}
async function editInit() {
  const res = await ExpansionAPI.getExpansion({
    code: props.embedCode,
  });
  // selectform
  if (route.name === "ExpansionModeEdit") {
    res.data.expansionCode = res.data.expansionCode.split("PE-")[1];
  }
  Object.assign(selectform, res.data);

  tableData.value = res.data.formulaVOList;
}
async function selectLimit(value) {
  if (typeof value === "string") {
    const res = await ExpansionFormulaWidgetAPI.getExpansionFormula({
      code: value,
    });
    tableData.value.push(res.data);
  } else {
    tableData.value = value;
  }

  materialFlag.value = false;
}
function handleOpen() {
  materialFlag.value = true;
}

function deleteList() {
  const list = tableRef.value.getSelectionRows().map((i) => i.expansionFormulaCode);
  tableData.value = tableData.value.filter(
    (item) => !list.includes(item.expansionFormulaCode)
  );
}

async function save() {
  const validate = await formRef.value.validate();
  //   if (editForm) {
  //     selectform.expansionCateCode = selectform.expansionCateCode.split('WC-')[1]
  //   }

  if (validate) {
    submitLoading.value = true;
    const formulaVOList = JSON.parse(JSON.stringify(tableData.value));
    const body = {
      ...selectform,
      expansionCode: `PE-${selectform.expansionCode}`,
      expansionCateCode:
        typeof selectform.expansionCateCode === "string"
          ? `${selectform.expansionCateCode}`
          : selectform.expansionCateCode[selectform.expansionCateCode.length - 1],
      formulaVOList,
    };
    try {
      const res = await ExpansionAPI.saveExpansion(body);
      ElMessage.success("提交成功");
      if (res.code === 200) {
        // router.push({
        //   name: 'ExpansionModeList'
        // })
        emit("close", body);
      }
      submitLoading.value = false;
    } catch (e) {
      submitLoading.value = false;
    }
  }
}
// async function upVariable() {
//   const formulaVOList = JSON.parse(JSON.stringify(tableData.value))
//   const res = await ExpansionAPI.upExpansion({
//     ...selectform,
//     expansionCode: `PE-${selectform.expansionCode}`,
//     expansionCateCode:
//       typeof selectform.expansionCateCode === 'string'
//         ? `${selectform.expansionCateCode}`
//         : selectform.expansionCateCode[selectform.expansionCateCode.length - 1],
//     formulaVOList
//   })
//   ElMessage.success('编辑成功')
//   if (res.code === 200) {
//     router.push({
//       name: 'ExpansionModeList'
//     })
//   }
// }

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
.submit {
  width: 375px;
  margin-top: 30px;
}
</style>
