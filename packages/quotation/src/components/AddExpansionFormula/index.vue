<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <div class="append-header">
          <router-link
            v-if="!props.embed"
            to="expansionFormulaList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === "ExpansionFormulaAppend"
                  ? "新增展开公式"
                  : route.name === "ExpansionFormulaEdit"
                  ? "编辑展开公式"
                  : "详情展开公式"
              }}
            </h2>
          </router-link>
        </div>

        <el-form
          ref="formRef"
          :label-width="100"
          :rules="rules"
          :model="selectform"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="名称" prop="expansionFormulaName">
                <el-input
                  v-model="selectform.expansionFormulaName"
                  :disabled="onlyready"
                  autofocus
                  maxlength="28"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item label="分类" prop="expansionFormulaCateCode">
                <el-tree-select
                  v-model="selectform.expansionFormulaCateCode"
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
              <el-form-item label="长" prop="lengthFormulaCode">
                <div class="content-wrapper">
                  <span v-if="islengthList.length">
                    <el-tag
                      v-for="iitem in islengthList"
                      :key="iitem.formulaCode"
                      style="margin-right: 4px"
                    >
                      {{ iitem.formulaName }}
                    </el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addLength()"
                      class="ml-1"
                    >
                      修改
                    </el-button>
                  </span>
                  <span v-else style="margin-right: 4px">
                    <el-tag type="info">无</el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addLength()"
                      class="ml-1"
                    >
                      添加
                    </el-button>
                  </span>
                </div>
              </el-form-item>
              <el-form-item label="宽" prop="widthFormulaCode">
                <div class="content-wrapper">
                  <span v-if="isbreadth.length">
                    <el-tag
                      v-for="iitem in isbreadth"
                      :key="iitem.formulaCode"
                      style="margin-right: 4px"
                    >
                      {{ iitem.formulaName }}
                    </el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addWidth"
                      class="ml-1"
                    >
                      修改
                    </el-button>
                  </span>
                  <span v-else style="margin-right: 4px">
                    <el-tag type="info">无</el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addWidth"
                      class="ml-1"
                    >
                      添加
                    </el-button>
                  </span>
                </div>
              </el-form-item>
              <el-form-item label="刀线" prop="knifeLineFormulaCode">
                <div class="content-wrapper">
                  <span v-if="dart.length">
                    <el-tag
                      v-for="iitem in dart"
                      :key="iitem.formulaCode"
                      style="margin-right: 4px; cursor: pointer"
                      @click="edit(iitem)"
                    >
                      {{ iitem.formulaName }}
                    </el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addDart"
                      class="ml-1"
                    >
                      修改
                    </el-button>
                  </span>
                  <span v-else style="margin-right: 4px">
                    <el-tag type="info">无</el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addDart"
                      class="ml-1"
                    >
                      添加
                    </el-button>
                  </span>
                </div>
              </el-form-item>
              <el-form-item label="压线长" prop="pressureLineFormulaCode">
                <div class="content-wrapper">
                  <span v-if="lineLength.length">
                    <el-tag
                      v-for="iitem in lineLength"
                      :key="iitem.formulaCode"
                      style="margin-right: 4px; cursor: pointer"
                      @click="edit(iitem)"
                    >
                      {{ iitem.formulaName }}
                    </el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addLineLength"
                      class="ml-1"
                    >
                      修改
                    </el-button>
                  </span>
                  <span v-else style="margin-right: 4px">
                    <el-tag type="info">无</el-tag>
                    <el-button
                      v-if="!onlyready"
                      size="small"
                      type="primary"
                      @click="addLineLength"
                      class="ml-1"
                    >
                      添加
                    </el-button>
                  </span>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="expansionFormulaCode">
                <el-input
                  v-model="selectform.expansionFormulaCode"
                  :disabled="onlyready"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                >
                  <template #prepend> FW- </template>
                </el-input>
              </el-form-item>

              <el-form-item label="说明" prop="expansionFormulaDescription">
                <el-input
                  v-model="selectform.expansionFormulaDescription"
                  :disabled="onlyready"
                  :rows="6"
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
              <el-form-item label="刀线图片" prop="knifeLineUrl">
                <el-upload
                  class="avatar-uploader"
                  :http-request="sendImg"
                  :show-file-list="false"
                  :on-success="handleAvatarSuccess"
                  :before-upload="beforeAvatarUpload"
                >
                  <img
                    v-if="selectform.knifeLineUrl"
                    :src="selectform.knifeLineUrl"
                    style="width: 126px; height: 126px"
                  />
                  <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
                </el-upload>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row v-if="embed && loadingValue" class="mt-3 flex justify-center w-full">
            <el-form-item>
              <slot />
            </el-form-item>
          </el-row>
        </el-form>
      </el-col>
    </el-row>

    <SelectRadioFormula
      v-if="materialFlag"
      :open="materialFlag"
      :defaultCodes="formTable.map((i) => i.formulaCode)"
      @close="materialFlag = false"
      @save="saveFormula"
    ></SelectRadioFormula>
  </div>
</template>

<script setup>
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { FormulaWidgetCategoryAPI } from "@api/index";
import { ElMessage, ElButton, ElLink } from "element-plus";
import { useBottomBar, usePinyin } from "@/hooks";
import { useIndex } from "./use-index";
import SelectRadioFormula from "@/components/SelectRadioFormula";
import { useRouter } from "vue-router";
import UploadAPI from "@/api/system/upload";
import { customPinyin, pinyin } from "pinyin-pro";
const router = useRouter();
const state = reactive({});
const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  embed: {
    type: Boolean,
    default: false,
  },
  embedCode: {
    type: String,
    default: "",
  },
  productName: {
    type: String,
    default: null,
  },
});

const submitLoading = ref(false);
const loadSetupDialog = ref(false);
const { PriceVariableCategoryAPI, ExpansionFormulaWidgetAPI, selectform } = useIndex(
  state,
  props
);
const route = useRoute();
const dart = ref([]);
const SETUP_EXPANSIONFORMULA_KEY = "expansionFormula_setup";
const editForm = route.query;
const categories = ref([]);

const breadth = ref([]);
const lengthList = ref([]);
const lineLength = ref([]);
const isbreadth = ref([]);
const islengthList = ref([]);

// const addLength = ref(false)

const formTable = ref([]);
const materialWFlag = ref(false);
const materialFlag = ref(false);
const isLength = ref(1);
const loadingValue = ref(false);

const isLengthList = ref([]);
const isWithList = ref([]);
// 只能查看
const onlyready = false;
// 表单名称
const formRef = ref();
const rules = reactive({
  expansionFormulaName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  expansionFormulaCateCode: [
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
  expansionFormulaCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
});

async function formValid() {
  if (!formRef.value) return;
  const valid = await Promise.all([formRef.value.validate()]);
  return valid;
}
watch(
  () => selectform.expansionFormulaName,
  () => {
    capitalize(selectform.expansionFormulaName);
  }
);
const capitalize = (val) => {
  let code = pinyin(val, { pattern: "first", type: "array" }).join("");

  selectform.expansionFormulaCode = pinyin(code, {
    toneType: "none",
  })
    .replace(/\s/g, "")
    .toUpperCase();
};
function saveSetup() {
  const setup = {
    selectform,
    breadth: breadth.value,
    lengthList: lengthList.value,
    islengthList: islengthList.value,
    isbreadth: isbreadth.value,
  };
  localStorage.setItem(SETUP_EXPANSIONFORMULA_KEY, JSON.stringify(setup));
  ElMessage.success("保存成功");
}

function loadSetup() {
  let setup;
  try {
    setup = JSON.parse(localStorage.getItem(SETUP_EXPANSIONFORMULA_KEY));
  } catch (e) {
    removeSetup();
    ElMessage.error("读取保存失败");
    loadSetupDialog.value = false;
  }
  Object.assign(selectform, setup.selectform);
  Object.assign(breadth.value, setup.breadth);
  Object.assign(lengthList.value, setup.lengthList);
  Object.assign(islengthList.value, setup.islengthList);
  Object.assign(isbreadth.value, setup.isbreadth);
}

function removeSetup() {
  localStorage.removeItem(SETUP_EXPANSIONFORMULA_KEY);
  loadSetupDialog.value = false;
}

// 初始化分类的树数据
async function init() {
  const res = await FormulaWidgetCategoryAPI.getExpansionCategoryList();
  const tree = arrayToTree(res.data, "expansionFormulaCateCode");
  addPropertyToTree(tree, "cateName", "expansionFormulaCateCode");
  categories.value = tree;
  await editInit();
  if (props.productName) {
    selectform.expansionFormulaName = props.productName + "展开公式";
  }
  loadingValue.value = true;
}
async function editInit() {
  const code = props.embedCode;
  if (code) {
    const res = await ExpansionFormulaWidgetAPI.getExpansionFormula({
      code,
    });
    // selectform
    if (route.name === "ExpansionFormulaEdit") {
      res.data.expansionFormulaCode = res.data.expansionFormulaCode.split("FW-")[1];
    }
    Object.assign(selectform, res.data);

    breadth.value = [
      {
        widthFormulaCode: res.data.widthFormulaCode,
        widthFormulaName: res.data.widthFormulaName,
      },
    ];
    lengthList.value = [
      {
        lengthFormulaCode: res.data.lengthFormulaCode,
        lengthFormulaName: res.data.lengthFormulaName,
      },
    ];
    islengthList.value = [
      {
        formulaCode: res.data.lengthFormulaCode,
        formulaName: res.data.lengthFormulaName,
      },
    ];
    isbreadth.value = [
      {
        formulaCode: res.data.widthFormulaCode,
        formulaName: res.data.widthFormulaName,
      },
    ];
    if (res.data.knifeLineFormulaCode) {
      dart.value = [
        {
          formulaCode: res.data.knifeLineFormulaCode,
          formulaName: res.data.knifeLineFormulaName,
        },
      ];
    }
  }
}
const addLength = () => {
  materialFlag.value = true;

  isLength.value = 1;
  formTable.value = islengthList.value;
};

function addWidth() {
  isLength.value = 2;
  materialFlag.value = true;
  formTable.value = isbreadth.value;
}
function addDart() {
  isLength.value = 3;
  materialFlag.value = true;
  formTable.value = dart.value;
}
function addLineLength() {
  isLength.value = 4;
  materialFlag.value = true;
  formTable.value = lineLength.value;
}

function selectCraftLimit(value) {
  if (value.length) {
    const body = {
      lengthFormulaName: value[0].formulaName,
      lengthFormulaCode: value[0].formulaCode,
    };
    lengthList.value = [body];
    islengthList.value = value;
  } else {
    lengthList.value = value;
    islengthList.value = value;
  }

  materialFlag.value = false;
}

function selectCraftWLimit(value) {
  if (value.length) {
    const body = {
      widthFormulaName: value[0].formulaName,
      widthFormulaCode: value[0].formulaCode,
    };
    breadth.value = [body];
    isbreadth.value = value;
  } else {
    breadth.value = value;
    isbreadth.value = value;
  }
  materialWFlag.value = false;
}

async function saveVariable() {
  const validate = await formRef.value.validate();
  //   if (editForm) {
  //     selectform.expansionFormulaCateCode = selectform.expansionFormulaCateCode.split('WC-')[1]
  //   }

  if (validate) {
    const res = await ExpansionFormulaWidgetAPI.saveExpansionFormula({
      ...selectform,
      widthFormulaName: isbreadth.value[0]?.formulaName,
      widthFormulaCode: isbreadth.value[0]?.formulaCode,
      lengthFormulaName: islengthList.value[0]?.formulaName,
      lengthFormulaCode: islengthList.value[0]?.formulaCode,
      expansionFormulaCode: `FW-${selectform.expansionFormulaCode}`,
      expansionFormulaCateCode:
        typeof selectform.expansionFormulaCateCode === "string"
          ? `WC-${selectform.expansionFormulaCateCode}`
          : selectform.expansionFormulaCateCode[
              selectform.expansionFormulaCateCode.length - 1
            ],
    });
    ElMessage.success("提交成功");
    if (res.code === 200) {
      router.push({
        name: "ExpansionFormulaList",
      });
    }
  }
}
async function upVariable() {
  const validate = await formRef.value.validate();
  if (validate) {
    const res = await ExpansionFormulaWidgetAPI.upExpansionFormula({
      ...selectform,
      widthFormulaName: isbreadth.value[0]?.formulaName,
      widthFormulaCode: isbreadth.value[0]?.formulaCode,
      lengthFormulaName: islengthList.value[0]?.formulaName,
      lengthFormulaCode: islengthList.value[0]?.formulaCode,
      expansionFormulaCode: `FW-${selectform.expansionFormulaCode}`,
      expansionFormulaCateCode:
        typeof selectform.expansionFormulaCateCode === "string"
          ? `${selectform.expansionFormulaCateCode}`
          : selectform.expansionFormulaCateCode[
              selectform.expansionFormulaCateCode.length - 1
            ],
    });
    ElMessage.success("编辑成功");
    if (res.code === 200) {
      router.push({
        name: "ExpansionFormulaList",
      });
    }
  }
}
defineExpose({
  formValid,
  selectform,
  get: () => {
    return {
      breadth: isbreadth.value,
      lengthList: islengthList.value,
      dart: dart.value,
      lineLength: lineLength.value,
    };
  },
});
const sendImg = async (opts) => {
  const res = await UploadAPI.upload(opts.file);

  selectform.knifeLineUrl = res.urls;
};
const saveFormula = (selection) => {
  if (isLength.value == 1) {
    islengthList.value = selection;
  } else if (isLength.value == 2) {
    isbreadth.value = selection;
  } else if (isLength.value == 3) {
    dart.value = selection;
  } else {
    lineLength.value = selection;
  }
  materialFlag.value = false;
};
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
