<template>
  <div>
    <el-row justify="center">
      <el-col :span="18" v-if="!loading">
        <div class="append-header">
          <router-link
            v-if="!props.showSubmit"
            :to="{ name: ROUTE_NAME_ENUM.MATERIAL_ROUTE }"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              <!-- {{ route.name === ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE ? '编辑材质' : '新增材质' }} -->
              {{ Pagetitle }}
            </h2>
          </router-link>
          <h2 v-else>
            <!-- {{ route.name === ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE ? '编辑材质' : '新增材质' }} -->
            新增材质
          </h2>
        </div>
        <el-form
          ref="formRef"
          :label-width="95"
          :rules="rules"
          :model="form"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="10">
              <el-form-item label="名称" prop="materialSpuName">
                <el-input
                  ref="formRefName"
                  v-model="form.materialSpuName"
                  autofocus
                  maxlength="28"
                  show-word-limit
                />
              </el-form-item>
              <el-form-item label="分类" prop="materialCateCode">
                <div style="display: flex" class="w-full">
                  <el-tree-select
                    v-model="form.materialCateCode"
                    class="w-full"
                    :data="categories"
                    placeholder="请选择分类"
                    check-strictly
                    :render-after-expand="false"
                  />
                </div>
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="form.sortNo" />
              </el-form-item>

              <el-form-item label="状态" prop="curStatus">
                <el-radio-group v-model="form.curStatus">
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="编码" prop="originMaterialSpuCode">
                <el-input
                  v-model="form.originMaterialSpuCode"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                  :disabled="route.name === ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE"
                >
                  <template #prepend> {{ CODE_ENUM.SPU_CODE }}- </template>
                </el-input>
              </el-form-item>

              <el-form-item label="单位" prop="materialSpuUnit">
                <el-select
                  v-model="form.materialSpuUnit"
                  style="width: 100%"
                  placeholder="选择单位"
                >
                  <el-option
                    v-for="unit in units"
                    :key="unit.globalKey"
                    :label="unit.globalValue"
                    :value="unit.globalKey"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="备注" prop="remark">
                <el-input
                  v-model="form.remark"
                  :rows="6"
                  type="textarea"
                  maxlength="100"
                  show-word-limit
                  placeholder="请输入备注，可不填"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <div class="attribute-type-container">
            <div>
              <div v-if="isAppend">
                <el-tabs v-model="activeName" @tab-change="skuList = []">
                  <el-tab-pane label="无属性SKU" name="withoutSKU" lazy>
                    <div>
                      <div class="flex justify-between items-center mb-2">
                        <span>SKU列表</span>
                        <div>
                          <el-button @click="sheetEditOpen = true"> 高级编辑 </el-button>
                        </div>
                      </div>

                      <div class="table-wrapper">
                        <el-table
                          ref="tableRef"
                          :key="attrs.map((i) => i.label).join(',')"
                          :data="skuList"
                          row-key="label"
                          border
                          @selection-change="handleSelect"
                        >
                          <cols />
                        </el-table>
                      </div>
                    </div>
                  </el-tab-pane>
                  <el-tab-pane label="有属性SKU" name="withSKU">
                    <set-template
                      :is-edit="route.name === ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE"
                      :data="form"
                      :table-content-keys="tableContentKeys"
                      :selection="attrs"
                      @attr="handleAttrChange"
                      @generate="handleGenerate"
                    />
                    <div class="mt-4">
                      <div class="flex items-center justify-between mb-2">
                        <span class="text-lg">SKU列表</span>
                        <div>
                          <col-edit :attrs="attrs" @confirm="handleColEdit" />
                          <el-button @click="sheetEditOpen = true"> 高级编辑 </el-button>
                          <el-button @click="AddSku"> 新增SKU </el-button>
                          <el-button type="danger" @click="deleteList">
                            批量删除
                          </el-button>
                        </div>
                      </div>

                      <div class="table-wrapper">
                        <el-table
                          ref="tableRef"
                          :key="attrs.map((i) => i.label).join(',')"
                          :data="skuList"
                          row-key="label"
                          border
                          @selection-change="handleSelect"
                        >
                          <cols />
                        </el-table>
                      </div>
                    </div>
                  </el-tab-pane>
                </el-tabs>
              </div>
              <div v-else>
                <!-- <el-col class="warp-flex-full" :span="24"> -->
                <div class="mb-4" :span="24">
                  <div class="table-wrapper">
                    <set-template
                      :is-edit="route.name === ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE"
                      :data="form"
                      :table-content-keys="tableContentKeys"
                      @attr="handleAttrChange"
                      :selection="attrs"
                      @generate="handleGenerate"
                    />
                  </div>
                </div>
                <div class="warp-flex-full" :span="24">
                  <div class="flex items-center justify-between mb-2">
                    <span>SKU列表</span>
                    <div>
                      <col-edit :attrs="attrs" @confirm="handleColEdit" />
                      <el-button @click="sheetEditOpen = true"> 高级编辑 </el-button>
                      <el-button @click="AddSku"> 新增SKU </el-button>
                      <el-button type="danger" @click="deleteList"> 批量删除 </el-button>
                    </div>
                  </div>

                  <div class="table-wrapper">
                    <el-table
                      ref="tableRef"
                      :key="attrs.map((i) => i.label).join(',')"
                      :data="skuList"
                      row-key="label"
                      border
                      @selection-change="handleSelect"
                    >
                      <cols />
                    </el-table>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="props.showSubmit" class="mt-4">
            <el-button type="primary" @click="handleSubmit"> 提交 </el-button>
          </div>
        </el-form>
      </el-col>
      <el-col :span="18" v-else>
        <el-skeleton :rows="17" animated />
      </el-col>
    </el-row>
    <form-sku
      v-if="dialogOpen.formSku"
      :open="dialogOpen.formSku"
      :attrs="attrs"
      :sku="editSKU"
      :is-edit="dialogOpen.isEdit"
      @close="dialogOpen.formSku = false"
      @add-sku="handleSku"
    />
    <sheet-edit
      v-if="sheetEditOpen"
      :open="sheetEditOpen"
      :sheet-table-data="skuList"
      :attrs="activeName === 'withoutSKU' ? null : attrs"
      @close="sheetEditOpen = false"
      @handle-export-data="handleExportData"
    />
    <qy-dialog
      v-model="loadSetupDialog"
      title="加载保存内容"
      width="300px"
      draggable
      :layout="false"
      @cancel="inited = true"
    >
      <span>是否加载上次保存的内容</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="danger"
            @click="
              () => {
                removeSetup();
                loadSetupDialog = false;
              }
            "
            >舍弃</el-button
          >
          <el-button
            type="primary"
            @click="
              () => {
                loadSetup();
                loadSetupDialog = false;
              }
            "
          >
            加载
          </el-button>
        </span>
      </template>
    </qy-dialog>
  </div>
</template>

<script setup lang="jsx" name="AppendMaterial">
import { GlobalAPI, AttributeAPI, MaterialAPI } from "@/api/system";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { useCol, useReload } from "@qiyin/hooks";
import formSku from "./form-sku.vue";
import setTemplate from "./automaticGeneration.vue";
import sheetEdit from "./sheet-edit.vue";
import { ElMessage, ElButton, ElLink, ElMessageBox, ElTag } from "element-plus";
import { useBottomBar, usePageTitle, usePinyin, afterSubmit } from "@/hooks";
import { KEY_TYPE_ENUM, CODE_ENUM, ROUTE_NAME_ENUM, SETUP_ENUM } from "@/utils/enum";
import to from "await-to-js";
import colEdit from "./col-edit.vue";
import { cloneDeep, difference } from "lodash-es";
import { getFirstLetter } from "@qiyin/utils";
import { getOriginMaterialSkuCode, getMaterialSkuName, FIXED_MODE_ENUM } from "./utils";
import { getCurrentInstance } from "vue";

const { proxy } = getCurrentInstance();

const skuList = ref([]);
const attrs = ref([]);
const editSKU = ref(null);
// 根据attrCode来存储生成SKU的历史
const generateHistory = new Map();
const skuTableSelection = ref([]);
const categories = ref([]);
const tableRef = ref(null);
const inited = ref(false);
const dialogOpen = reactive({
  formSku: false,
  formMaterial: false,
  formCraft: false,
  formProduct: false,
  isEdit: false,
});

const router = useRouter();
const route = useRoute();
const formRef = ref(null);
const loadSetupDialog = ref(false);
const sheetEditOpen = ref(false);
const units = ref([]);
const submitLoading = ref(false);
const submitLoading2 = ref(false);
const loading = ref(true);

const tableContentKeys = ref([
  KEY_TYPE_ENUM.SINGLE_LIST,
  KEY_TYPE_ENUM.FROM_ATTRS,
  KEY_TYPE_ENUM.FROM_MK,
  KEY_TYPE_ENUM.FROM_PRODUCT,
  KEY_TYPE_ENUM.FROM_CRAFT,
]);
const form = reactive({
  originMaterialSpuCode: "",
  materialCateCode: route.query.materialCateCode || "",
  materialSpuName: "",
  materialSpuUnit: "",
  curStatus: 0,
  sortNo: 1,
  remark: "",
  isDel: 0,
});
const isAppend = computed(() => {
  return route.name === ROUTE_NAME_ENUM.MATERIAL_APPEND_ROUTE;
});
// tbas用来切换的值
const activeName = ref("withoutSKU");

const useSubmit = afterSubmit();
// 表单名称
const formRefName = ref();
const rules = reactive({
  originMaterialSpuCode: [
    {
      required: true,
      message: "缺少材质Spu编码",
      trigger: "blur",
    },
  ],
  materialCateCode: [
    {
      required: true,
      message: "缺少材质分类",
      trigger: "change",
    },
  ],
  sortNo: [
    {
      required: true,
      message: "缺少材质排序",
      trigger: "blur",
    },
  ],
  curStatus: [
    {
      required: true,
      message: "缺少材质状态",
      trigger: "change",
    },
  ],
  materialSpuName: [
    {
      required: true,
      message: "缺少材质Spu名称",
      trigger: "blur",
    },
  ],
  materialSpuUnit: [
    {
      required: true,
      message: "缺少材质单位",
      trigger: "change",
    },
  ],
});

const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false,
  },
  onlyattrKeyType: {
    type: String,
    default: "",
  },
});
const Pagetitle = usePageTitle({
  [ROUTE_NAME_ENUM.MATERIAL_APPEND_ROUTE]: "新增材质",
  [ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE]: "编辑材质",
});
onMounted(() => {
  if (route.name !== ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE) {
    if (!loading.value) {
      formRefName.value.focus();
    }
  }
});
const firstLetter = usePinyin(toRef(form, "materialSpuName"));
const SETUP_MATERIAL_KEY = SETUP_ENUM.SETUP_MATERIAL;
watch(firstLetter, () => {
  if (route.name !== ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE) {
    form.originMaterialSpuCode = firstLetter.value;

    skuList.value.forEach((sku) => {
      if (sku.fixedMode === FIXED_MODE_ENUM.FIXED) return;
      Object.assign(sku, getSkuParams(sku, sku.fixed));
    });
  }
});
if (!props.showSubmit) {
  useBottomBar((h) => {
    return h("div", {}, [
      h(
        ElButton,
        {
          type: "primary",
          loading: submitLoading.value,
          async onClick() {
            if (route.name === ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE) {
              await updateMaterials();
            } else {
              await saveMaterial();
            }
          },
        },
        { default: () => "提交" }
      ),
      h(
        ElButton,
        {
          onClick() {
            saveSetup();
          },
        },
        { default: () => "保存" }
      ),
    ]);
  });
}

const emit = defineEmits(["on-submit"]);

const { cols } = useCol(
  computed(() => {
    return [
      {
        type: "selection",
      },
      {
        label: "编码",
        prop: "originMaterialSkuCode",
        type: isAppend.value ? "edit-input" : "default",
      },
      {
        label: "名称",
        prop: "materialSkuName",
        type: "edit-input",
      },
      ...(activeName.value === "withoutSKU" && isAppend.value
        ? []
        : attrs.value
            .filter((attr) => attr.status)
            .map((attr) => ({
              label: attr.label,
              prop: attr.attrCode,
              render(h, { row }) {
                const skuAttr = row.productOriginMaterialSkuAttrValues.find(
                  (i) => i.attributeCode === attr.attrCode
                );
                return skuAttr?.attrValueDisplay ?? "?";
              },
            }))),
      // {
      //   label: '可替代材料',
      //   render(h, { row }) {
      //     return (
      //       <div class="flex flex-wrap">
      //         {row.standbySku.map((spu) => {
      //           return spu.selectSkus.map((sku) => {
      //             return (
      //               <ElTag class="ml-1 mb-1" key={sku.materialSpuCode}>
      //                 {sku.materialSkuName
      //                   ? sku.materialSkuName
      //                   : sku.standbySkuCode}
      //               </ElTag>
      //             )
      //           })
      //         })}
      //       </div>
      //     )
      //   }
      // },
      {
        label: "排序",
        prop: "sortNo",
      },
      {
        type: "menu-horizontal",
        label: "操作",
        menus: [
          {
            label: "编辑SKU",
            function({ row, col }) {
              edit(row, col.$index);
            },
          },
          {
            label: "删除SKU",
            type: "danger",
            function({ row, col }, { setLoading }) {
              deleteData(row);
            },
          },
        ],
      },
    ];
  })
);

function saveSetup() {
  const setup = {
    form,
    skuList: skuList.value,
  };
  localStorage.setItem(SETUP_MATERIAL_KEY, JSON.stringify(setup));
  ElMessage.success("保存成功");
}

function handleSelect(selectedRows) {
  skuTableSelection.value = selectedRows;
}
function deleteList() {
  skuTableSelection.value.forEach((item) => {
    skuList.value = skuList.value.filter(
      (i) => i.originMaterialSkuCode !== item.originMaterialSkuCode
    );
  });
  skuTableSelection.value = [];
  // 清除选中状态
  tableRef.value.clearSelection();
}

async function init() {
  loading.value = true;
  const res = await MaterialAPI.getMaterialCategory();
  const unitRes = await GlobalAPI.getConfig(2);
  const tree = arrayToTree(res.data, "cateMaterialCode");
  addPropertyToTree(tree, "cateName", "cateMaterialCode");
  categories.value = tree;
  units.value = unitRes.data;
  form.materialSpuUnit = unitRes.data[0].globalKey;
  const setup = localStorage.getItem(SETUP_MATERIAL_KEY);

  if (route.name !== ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE) {
    if (setup) loadSetupDialog.value = true;
  }
  if (
    route.name === ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE ||
    route.query.originMaterialSpuCode
  ) {
    if (!props.showSubmit) {
      await editInit();
    }
  }
  loading.value = false;
}
async function handleSubmit() {
  submitLoading2.value = true;
  let res, err;
  if (route.name === ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE) {
    [err, res] = await to(updateMaterials());
  } else {
    [err, res] = await to(saveMaterial());
  }

  submitLoading2.value = false;
}

function processSkuVoList(skuVoList) {
  const ret = [];
  for (const sku of skuVoList) {
    ret.push({
      ...sku,
      productOriginMaterialSkuAttrValues: sku.productOriginMaterialSkuAttrValues.filter(
        (i) => i.enable !== false
      ),
    });
  }
  return ret;
}

async function saveMaterial() {
  if (!skuList.value) return ElMessage.error("sku列表不能为空");
  formRef.value.validate(async (valid) => {
    if (valid) {
      form.productOriginMaterialSkuVoList = cloneDeep(skuList.value);
      // 如果不是无属性的条件
      for (const sku of form.productOriginMaterialSkuVoList) {
        if (
          sku.productOriginMaterialSkuAttrValues.some(
            (attr) => attr.attrValueDisplay === "?" || attr.attrValueDevelop === "?"
          )
        ) {
          return ElMessage.error("sku属性值不能为?");
        }
      }

      const body = {
        ...form,
        originMaterialSpuCode: `${CODE_ENUM.SPU_CODE}-${form.originMaterialSpuCode}`,
        materialCateCode:
          typeof form.materialCateCode === "string"
            ? form.materialCateCode
            : form.materialCateCode[form.materialCateCode.length - 1],
        productOriginMaterialSkuVoList: processSkuVoList(
          form.productOriginMaterialSkuVoList
        ),
      };

      const [err, res] = await to(MaterialAPI.saveMaterial(body));
      if (!err) {
        ElMessage.success("提交成功");
        if (props.showSubmit) {
          emit("on-submit");
        } else {
          useSubmit({ to: ROUTE_NAME_ENUM.MATERIAL_ROUTE });
        }
      }
    }
  });
}
async function updateMaterials() {
  formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true;
      const productOriginMaterialSkuVoList = cloneDeep(skuList.value);
      for (const sku of form.productOriginMaterialSkuVoList) {
        if (
          sku.productOriginMaterialSkuAttrValues.some(
            (attr) => attr.attrValueDisplay === "?" || attr.attrValueDevelop === "?"
          )
        ) {
          return ElMessage.error("sku属性值不能为?");
        }
      }

      const body = {
        ...form,
        originMaterialSpuCode: `${CODE_ENUM.SPU_CODE}-${form.originMaterialSpuCode}`,
        materialCateCode:
          typeof form.materialCateCode === "string"
            ? form.materialCateCode
            : form.materialCateCode[form.materialCateCode.length - 1],
        productOriginMaterialSkuVoList: processSkuVoList(productOriginMaterialSkuVoList),
      };
      if (!body.productOriginMaterialSkuVoList.length)
        return ElMessage.error("请输入sku属性值");

      const [err, res] = await to(MaterialAPI.updateMaterial(body));
      if (!err) {
        ElMessage.success("编辑成功");
        useSubmit({ to: ROUTE_NAME_ENUM.MATERIAL_ROUTE });
      }
      submitLoading.value = false;
    }
  });
}

function handleAttrChange(selectAttrs) {
  const attrCodes = selectAttrs.map((attr) => attr.attrCode);
  for (const sku of skuList.value) {
    sku.productOriginMaterialSkuAttrValues = sku.productOriginMaterialSkuAttrValues.filter(
      (skuAttr) => attrCodes.includes(skuAttr.attributeCode)
    );
  }
  const tempAttrs = [];
  for (const attr of selectAttrs) {
    const index = attrs.value.findIndex((i) => i.attrCode === attr.attrCode);
    if (index <= -1) {
      tempAttrs.push({ ...attr, status: true });
    } else {
      tempAttrs.push(attrs.value[index]);
    }
  }
  attrs.value = tempAttrs;
}

function AddSku() {
  dialogOpen.isEdit = false;
  dialogOpen.formSku = true;
  editSKU.value = null;
}

async function handleGenerate({ attrs, composedSKU }) {
  const attrCodes = attrs.map((attr) => attr.attrCode);
  const codes = attrCodes.sort().join(",");

  const history = generateHistory.get(codes);
  if (history && attrs.length) {
    const [err, res] = await to(
      ElMessageBox.confirm("有相同属性生成的SKU，是否覆盖？", "提示", {
        confirmButtonText: "确认",
        cancelButtonText: "取消",
        type: "warning",
      })
    );
    if (err) return;

    for (const item of history) {
      const index = skuList.value.findIndex(
        (sku) => sku.originMaterialSkuCode === item.originMaterialSkuCode
      );
      skuList.value.splice(index, 1);
    }
  }

  skuList.value.forEach((sku) => {
    sku.productOriginMaterialSkuAttrValues = sku.productOriginMaterialSkuAttrValues.filter(
      (innerSku) => {
        return attrCodes.includes(innerSku.attributeCode);
      }
    );
  });

  for (let sku of composedSKU) {
    /**
     * 判断已有的sku是否有与生成的sku有重复的属性列表
     * 如果有重复的属性列表则不添加
     */
    if (
      skuList.value.some((i) =>
        isSameSku(
          i.productOriginMaterialSkuAttrValues,
          sku.productOriginMaterialSkuAttrValues
        )
      )
    ) {
      continue;
    }

    sku = {
      ...sku,
      fixedMode: FIXED_MODE_ENUM.NO_FIXED,
      ...getSkuParams(sku),
      standbyList: [],
      standbySku: [],
      productOriginMaterialSkuAttrValues: sku.productOriginMaterialSkuAttrValues.map(
        (i) => ({
          ...i,
          enable: true,
        })
      ),
    };
    skuList.value.push(sku);
  }

  ElMessage.success("生成成功");
  generateHistory.set(codes, composedSKU);
}

function isSameSku(sku1, sku2) {
  if (sku1.length !== sku2.length) return false;

  return sku1.every((i) => {
    const target = sku2.find((j) => i.attributeCode === j.attributeCode);
    return target?.attrValueDevelop === i.attrValueDevelop;
  });
}

function handleColEdit(data, resetParams) {
  data.forEach((attr) => {
    const item = attrs.value.find((i) => i.attrCode === attr.attrCode);
    item.status = attr.status;

    for (const sku of skuList.value) {
      const skuAttr = sku.productOriginMaterialSkuAttrValues.find(
        (i) => i.attributeCode === attr.attrCode
      );
      if (skuAttr) skuAttr.enable = attr.status;
      if (!resetParams) return;

      if (sku.fixedMode === FIXED_MODE_ENUM.FIXED) return;

      const skuParams = getSkuParams(sku);
      if (!isAppend.value) {
        delete skuParams.originMaterialSkuCode;
        delete skuParams.materialSpuCode;
        Object.assign(sku, skuParams);
      }
    }
  });
}

function getSkuParams(
  sku,
  opts = {
    codePrefix: null,
    namePrefix: null,
  }
) {
  return {
    originMaterialSkuCode: concatSpuCode(
      opts.codePrefix ?? getOriginMaterialSkuCode(sku.productOriginMaterialSkuAttrValues),
      firstLetter.value
    ),
    materialSpuCode: `${CODE_ENUM.SPU_CODE}-${form.originMaterialSpuCode}`,
    materialSkuName: `${
      opts.namePrefix ?? getMaterialSkuName(sku.productOriginMaterialSkuAttrValues)
    }${form.materialSpuName}`,
  };
}

function concatSpuCode(skuCode, spuCode) {
  return `${skuCode}${spuCode ? "-" + spuCode : ""}`;
}

function edit(row) {
  editSKU.value = row;
  dialogOpen.formSku = true;
  dialogOpen.isEdit = true;
}

function deleteData(data) {
  // skuList.value.splice(data, 1)
  skuList.value = skuList.value.filter((val) => val !== data);
}

function handleSku(data, isEdit) {
  const skuParams = {
    fixed: {
      codePrefix: data.originMaterialSkuCode,
      namePrefix: data.materialSkuName,
    },
    originMaterialSkuCode: data.originMaterialSkuCode,
    productOriginMaterialSkuAttrValues: data.productOriginMaterialSkuAttrValues,
    standbySku: data.standbySku,
    standbyList: data.standbyLi,
    materialSkuName: data.materialSkuName,
    sortNo: data.sortNo,
    curStatus: data.curStatus,
    fixedMode: FIXED_MODE_ENUM.FIXED,
  };

  if (isEdit) {
    Object.assign(editSKU.value, skuParams);
    editSKU.value = null;
  } else {
    skuList.value.push(skuParams);
  }

  dialogOpen.formSku = false;
}

function handleExportData(data) {
  const list = [];
  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    const originSku = skuList.value[i] ?? {
      sortNo: item.sortNo,
      materialSkuName: item.materialSkuName,
      standbyList: [],
      standbySku: [],
    };
    item.productOriginMaterialSkuAttrValues = [];
    if (
      activeName.value === "withoutSKU" &&
      originSku.fixed === FIXED_MODE_ENUM.NO_FIXED
    ) {
      item.originMaterialSkuCode =
        `${CODE_ENUM.SKU_CODE}-` +
        concatSpuCode(getFirstLetter(item.materialSkuName), form.originMaterialSpuCode);
    } else {
      for (const attr of attrs.value) {
        const limit = attr.basicAttributeLimitList.find(
          (limit) => limit.attrLimitDevelopValue === item[attr.attrCode]
        );
        item.productOriginMaterialSkuAttrValues.push(
          limit
            ? {
                attributeCode: attr.attrCode,
                attrValueDisplay: limit.attrLimitDisplayValue,
                attrValueDevelop: limit.attrLimitDevelopValue,
              }
            : {
                attrCode: "?",
                attrValue: "?",
                attributeCode: attr.attrCode,
              }
        );
      }
    }
    const sku = {
      ...originSku,
      ...item,
      fixedMode:
        activeName.value === "withoutSKU"
          ? FIXED_MODE_ENUM.NO_FIXED
          : FIXED_MODE_ENUM.FIXED,
      // 固定编码和名称的prefix，在spu code修改后会取fixed中的值作为固定前缀
      fixed: {
        codePrefix: item.originMaterialSkuCode,
        namePrefix: item.materialSkuName,
      },
    };
    list.push({
      ...Object.assign(sku),
    });
  }

  skuList.value = list;
  sheetEditOpen.value = false;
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
  Object.assign(form, setup.form);
  skuList.value = setup.skuList;
}

function removeSetup() {
  localStorage.removeItem(SETUP_MATERIAL_KEY);
}

watch(
  () => form.attrKeyType,
  () => {
    if (!inited.value) return;
    skuList.value = [];
  }
);

async function editInit() {
  const [err, { data: materialDetail }] = await to(
    MaterialAPI.getMaterialDetails({
      code: route.query.originMaterialSpuCode,
    })
  );
  if (err) {
    return;
  }

  // 分割编码spu
  materialDetail.originMaterialSpuCode = materialDetail.originMaterialSpuCode.split(
    CODE_ENUM.SPU_CODE + "-"
  )[1];

  attrs.value = [];
  materialDetail.productOriginMaterialSkuVoList.forEach((sku) => {
    sku.fixedMode = FIXED_MODE_ENUM.CODE_FIXED;
    if (sku.materialSkuName.indexOf(materialDetail.materialSpuName) !== -1) {
      // 如果sku和spu重名
      if (sku.materialSkuName === materialDetail.materialSpuName) {
        sku.materialSkuName = "";
      }
    } else {
      sku.temp = sku.materialSkuName;
    }

    sku.productOriginMaterialSkuAttrValues.forEach((skuAttr) => {
      sku.materialSkuName = sku.materialSkuName.split(materialDetail.materialSpuName)[0];

      if (route.name !== ROUTE_NAME_ENUM.MATERIAL_EDIT_ROUTE) {
        delete skuAttr.materialSkuCode;
      }
      sku[skuAttr.attributeCode] = skuAttr.attrValueDisplay;

      const attr = {
        status: true,
        attrCode: skuAttr.attributeCode,
        label: skuAttr.attrName,
        attrName: skuAttr.attrName,
        value: skuAttr.attributeCode,
      };

      const index = attrs.value.findIndex(
        (val) => val.attrCode === skuAttr.attributeCode
      );
      if (index <= -1) attrs.value.push(attr);
    });
  });

  attrs.value.map(async (i) => {
    const { data: attributeDetail } = await AttributeAPI.getDetails({
      code: i.attrCode,
    });
    i.basicAttributeLimitList = attributeDetail.basicAttributeLimitList;
    i.attrKeyType = attributeDetail.attrKeyType;
  });
  Object.assign(form, materialDetail);
  skuList.value = materialDetail.productOriginMaterialSkuVoList;
  activeName.value = attrs.value.length ? "withSKU" : "withoutSKU";
}

useReload("originMaterialSpuCode", () => {
  init();
});

init();
</script>

<style lang="scss" scoped>
.append-header {
  display: flex;
  align-items: center;

  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}

.table-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;

  .el-table {
    width: 100%;
    display: flex;
    flex-direction: column;

    .el-table__body-wrapper {
      flex: 1;
    }
  }
}
</style>
