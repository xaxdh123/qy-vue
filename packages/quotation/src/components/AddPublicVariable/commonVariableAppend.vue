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
              <el-form-item label="名称" prop="publicVariableName">
                <el-input
                  v-model="selectform.publicVariableName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  @input="capitalize"
                />
              </el-form-item>
              <el-form-item label="数值" prop="publicVariableRealValue">
                <el-input
                  v-model="selectform.publicVariableRealValue"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item label="分类" prop="variableCateCode">
                <el-tree-select
                  v-model="selectform.variableCateCode"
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
              <el-form-item label="编码" prop="publicVariableCode">
                <el-input
                  v-model="selectform.publicVariableCode"
                  :disabled="onlyready"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> PV- </template>
                </el-input>
              </el-form-item>
              <el-form-item label="单位" prop="publicVariableUnit">
                <el-select
                  v-model="selectform.publicVariableUnit"
                  class="unit"
                  size="default"
                  :disabled="onlyready"
                >
                  <el-option
                    v-for="item in unitList"
                    :key="item.globalKey"
                    :label="item.globalValue"
                    :value="item.globalKey"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="说明" prop="variableDescription">
                <el-input
                  v-model="selectform.variableDescription"
                  :disabled="onlyready"
                  type="textarea"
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
    <el-row justify="center"
      ><el-button
        type="primary"
        @click="saveVariable"
        class="submit"
        v-loading="submitLoading"
        >提交</el-button
      ></el-row
    >
  </div>
</template>

<script setup>
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { ElMessage, ElButton, ElLink } from "element-plus";
import { useBottomBar, usePinyin } from "@qiyin/hooks";
import { useIndex } from "./use-index";
import { useRouter } from "vue-router";
import PriceFormAPI from "@/api/__generated__/PriceForm.ts";
import to from "await-to-js";
import { defineEmits } from "vue";
import { customPinyin, pinyin } from "pinyin-pro";
const state = reactive({});
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits();

const submitLoading = ref(false);
const { PriceVariableCategoryAPI, CommonVariableAPI, selectform } = useIndex(
  state,
  props
);
const route = useRoute();
const unitList = ref([]);
const categories = ref([]);

// 只能查看
const onlyready = ref(false);
// 表单名称
const formRef = ref();
const rules = reactive({
  publicVariableName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  publicVariableRealValue: [
    {
      required: true,
      message: "缺少数值",
      trigger: "blur",
    },
  ],
  variableCateCode: [
    {
      required: true,
      message: "缺少分类",
      trigger: "blur",
    },
  ],
  curStatus: [
    {
      required: true,
      message: "缺少材质状态",
      trigger: "blur",
    },
  ],
  publicVariableCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
});

const loadSetupDialog = ref(false);
const SETUP_COMMON_KEY = "commonVariable_setup";

const capitalize = (val) => {
  let code = pinyin(val, { pattern: "first", type: "array" }).join("");

  selectform.publicVariableCode = pinyin(code, {
    toneType: "none",
  })
    .replace(/\s/g, "")
    .toUpperCase();
};
function loadSetup() {
  let setup;
  try {
    setup = JSON.parse(localStorage.getItem(SETUP_COMMON_KEY));
  } catch (e) {
    removeSetup();
    ElMessage.error("读取保存失败");
    loadSetupDialog.value = false;
  }
  Object.assign(selectform, setup.selectform);
}

function removeSetup() {
  localStorage.removeItem(SETUP_COMMON_KEY);
  loadSetupDialog.value = false;
}
const getUnitList = async () => {
  const res = await PriceFormAPI.getAttrConfig({ num: 2 });
  unitList.value = res.data;
};
function saveSetup() {
  const setup = {
    selectform,
  };
  localStorage.setItem(SETUP_COMMON_KEY, JSON.stringify(setup));
  ElMessage.success("保存成功");
}

// 初始化分类的树数据
async function init() {
  const res = await PriceVariableCategoryAPI.variableCategoryList();
  const tree = arrayToTree(res.data, "cateVariableCode");
  addPropertyToTree(tree, "cateName", "cateVariableCode");
  categories.value = tree;
  getUnitList();
}

async function saveVariable() {
  const validate = await formRef.value.validate();
  //   if (editForm) {
  //     selectform.variableCateCode = selectform.variableCateCode.split('VC-')[1]
  //   }

  if (validate) {
    submitLoading.value = true;
    let obj = {
      ...selectform,
      publicVariableCode: `PV-${selectform.publicVariableCode}`,
      variableCateCode:
        typeof selectform.variableCateCode === "string"
          ? `${selectform.variableCateCode}`
          : selectform.variableCateCode[selectform.variableCateCode.length - 1],
    };
    try {
      const res = await CommonVariableAPI.saveVariable(obj);
      ElMessage.success("提交成功");
      emit("close", obj);
      submitLoading.value = false;
    } catch (e) {
      submitLoading.value = false;
    }
  }
}

init();
</script>

<style lang="scss" scoped>
.append-container {
  padding: 10px 20px;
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
}
</style>
