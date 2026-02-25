<template>
  <div class="w-9/12 mx-auto" v-if="!initLoading">
    <h2>{{ title }}</h2>
    <div>
      <el-form ref="formRef" :label-width="120" :model="form" label-position="right">
        <div class="grid grid-cols-2 gap-x-20 items-start">
          <el-form-item label="名称" prop="factorySpecificationName">
            <el-input
              ref="formRefName"
              v-model="form.factorySpecificationName"
              :disabled="isDetail"
              autofocus
              maxlength="28"
              show-word-limit
              placeholder="请输入名称"
            />
          </el-form-item>
          <el-form-item label="编码" prop="factorySpecificationCode">
            <el-input
              v-model="form.factorySpecificationCode"
              placeholder="输入名称后自动填充"
              readonly
              :disabled="isDetail || isEdit"
            >
              <template #prepend> {{ CODE_ENUM.SPEC_CODE }}- </template>
            </el-input>
          </el-form-item>
          <el-form-item label="分类" prop="craftProcessCateCode">
            <el-tree-select
              v-model="form.factorySpecificationCate"
              class="w-full"
              :disabled="isDetail"
              :data="categories"
              placeholder="请选择分类"
              check-strictly
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="isDetail" />
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group
              v-model="form.curStatus"
              :disabled="isDetail"
              style="margin: -4px 20px"
            >
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="适用SPU" prop="specAttrValue">
            <div class="border border-solid border-gray-300 w-full px-2 py-1">
              <!-- <el-tag
                v-for="spu in spus"
                :key="spu.originMaterialSpuCode"
                class="mr-1"
                :closable="!isDetail"
                @close="handleTagClose(spu)"
              >
                {{ spu.materialSpuName }}
              </el-tag> -->

              <div v-if="spus?.length !== 0" class="tag-wrapper">
                <el-popover
                  class=""
                  v-for="spu in spus"
                  :key="spu.originMaterialSpuCode"
                  placement="top"
                  title="已选择SKU"
                  trigger="click"
                  popper-class="material-popper"
                >
                  <div>
                    <el-tag
                      v-for="i in spu.selectSkus"
                      :key="i.originMaterialSkuCode"
                      size="large"
                      class="ml-2 mt-2"
                      style="margin: 0 4px 2px 0"
                      closable
                      @close="handleTagClose(spu, i)"
                    >
                      {{ i.materialSkuName }}[{{ i.originMaterialSkuCode }}]
                    </el-tag>
                  </div>
                  <template #reference>
                    <el-badge
                      class="mr-3 cursor-move"
                      :value="`${spu.selectSkus.length}/${spu.allSkus.length}`"
                    >
                      <el-tag size="large">
                        {{ spu.materialSpuName }}
                      </el-tag>
                    </el-badge>
                  </template>
                </el-popover>
                <el-button
                  type="primary"
                  size="small"
                  v-if="!isDetail"
                  @click="selectSpuDialog = true"
                  >添加</el-button
                >
              </div>

              <el-button
                v-else
                type="primary"
                size="small"
                v-if="!isDetail"
                @click="selectSpuDialog = true"
                >添加</el-button
              >
            </div>
          </el-form-item>

          <el-form-item class="col-span-2" label="子规格" prop="specificationChildList">
            <div class="flex justify-end w-full">
              <el-button type="primary" @click="ceshi(tagFlag)" v-if="!isDetail">{{
                tagFlag ? "修改" : "确定"
              }}</el-button>
              <el-button type="primary" @click="childOpen = true" v-if="!isDetail"
                >添加</el-button
              >
              <el-button type="danger" @click="deleteChild" v-if="!isDetail"
                >批量删除</el-button
              >
            </div>
            <el-table ref="tableRef" :data="tableData" border class="mt-2">
              <cols />
            </el-table>
          </el-form-item>

          <div
            class="border border-gray-300 border-solid col-span-2 grid grid-cols-2 p-4"
          >
            <el-form-item label="规格类型" prop="specType">
              <el-select
                v-model="form.specType"
                class="w-full"
                :disabled="isDetail"
                placeholder="请选择类型"
                check-strictly
              >
                <el-option
                  v-for="t in configs"
                  :key="t.globalKey"
                  :label="t.globalValue"
                  :value="t.globalKey"
                />
              </el-select>
            </el-form-item>
            <el-form-item></el-form-item>
            <el-form-item
              label="长度(mm)"
              prop="specLength"
              v-if="
                form.specType === 'SPEC-TY-RECT' ||
                form.specType === 'SPEC-TY-COMB' ||
                form.specType === 'SPEC-TY-SCROLL'
              "
            >
              <el-input v-model="form.specLength" :disabled="isDetail" />
            </el-form-item>
            <el-form-item
              label="宽度(mm)"
              prop="specWidth"
              v-if="
                form.specType === 'SPEC-TY-RECT' ||
                form.specType === 'SPEC-TY-ROLL' ||
                form.specType === 'SPEC-TY-COMB' ||
                form.specType === 'SPEC-TY-SCROLL'
              "
            >
              <el-input v-model="form.specWidth" :disabled="isDetail" />
            </el-form-item>
            <el-form-item
              label="重量(g)"
              prop="specWeight"
              v-if="form.specType === 'SPEC-TY-WEIGHT'"
            >
              <el-input
                v-model="form.specWeight"
                :disabled="isDetail"
                placeholder="选填"
              />
            </el-form-item>
            <el-form-item
              label="厚度(mm)"
              prop="specThickness"
              v-if="form.specType === 'SPEC-TY-THICK'"
            >
              <el-input
                v-model="form.specThickness"
                :disabled="isDetail"
                placeholder="选填"
              />
            </el-form-item>
            <el-form-item
              label="其他描述(名称)"
              prop="specAttrName"
              v-if="form.specType === 'SPEC-TY-OTHER'"
            >
              <el-input
                v-model="form.specAttrName"
                :disabled="isDetail"
                placeholder="选填"
              />
            </el-form-item>
            <el-form-item
              label="其他描述(数值)"
              prop="specAttrValue"
              v-if="form.specType === 'SPEC-TY-OTHER'"
            >
              <el-input
                v-model="form.specAttrValue"
                :disabled="isDetail"
                placeholder="选填"
              />
            </el-form-item>
            <el-form-item
              label="米数(mm)"
              prop="specMeters"
              v-if="form.specType === 'SPEC-TY-SCROLL'"
            >
              <el-input v-model="form.specMeters" :disabled="isDetail" />
            </el-form-item>
          </div>
        </div>
      </el-form>
    </div>
    <el-dialog
      width="400px"
      :model-value="childOpen"
      title="添加子规格"
      @close="childOpen = false"
    >
      <el-form label-width="50px" label-position="right">
        <el-form-item label="开数">
          <el-select class="w-full" v-model="childSpec.specCutNum">
            <el-option
              v-for="(o, index) in options"
              :key="o.globalKey"
              :label="o.globalValue"
              :value="index + 1"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="编号">
          <el-input v-model="childSpec.specChildCode" readonly>
            <template #prepend> {{ CODE_ENUM.SPEC_CHILD_CODE }}- </template>
          </el-input>
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="childSpec.specChildName" readonly></el-input>
        </el-form-item>
        <el-form-item label="长">
          <el-input v-model="childSpec.specChildLength"></el-input>
        </el-form-item>
        <el-form-item label="宽">
          <el-input v-model="childSpec.specChildWidth"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="w-44" @click="handleAddChildSpec"
            >保存</el-button
          >
        </el-form-item>
      </el-form>
    </el-dialog>
    <!-- <select-spu
      v-if="selectSpuDialog"
      :open="selectSpuDialog"
      :default-codes="spus.map((spu) => spu.originMaterialSpuCode)"
      @close="selectSpuDialog = false"
      @add="handleSelectSpu"
    /> -->
    <formMaterial
      v-if="selectSpuDialog"
      :open="selectSpuDialog"
      :sku-arr="spus"
      title="来源表单-材质"
      @close="selectSpuDialog = false"
      @add-material="handleSelectSpu"
    />
  </div>
</template>

<script setup lang="jsx">
import { useCol, usePinyin, usePageTitle, useReload } from "@qiyin/hooks";
import { CODE_ENUM } from "@/utils/enum";
import { useConfig } from "@/hooks";
import { ROUTE_NAME_ENUM, SETUP_ENUM } from "@/utils/enum";
import selectSpu from "@/components/SelectSpu";
import formMaterial from "@/components/SubstituteMaterial";
import { getFirstLetter } from "@qiyin/utils";
import { afterSubmit, useBottomBar } from "@/hooks";
import { ElButton, ElMessage } from "element-plus";
import to from "await-to-js";
import { RepositoryAPI, GlobalAPI } from "@api/index";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { onActivated } from "vue";

const { mapping, getConfig, configs } = useConfig(17);
const useSubmit = afterSubmit();
const route = useRoute();
const router = useRouter();
const isEdit = computed(() => route.name === ROUTE_NAME_ENUM.SPECIFICATION_EDIT_ROUTE);
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.SPECIFICATION_DETAIL_ROUTE
);

useReload("factorySpecificationCode", init);

const title = usePageTitle({
  [ROUTE_NAME_ENUM.SPECIFICATION_EDIT_ROUTE]: "规格编辑",
  [ROUTE_NAME_ENUM.SPECIFICATION_DETAIL_ROUTE]: "规格详情",
  [ROUTE_NAME_ENUM.SPECIFICATION_APPEND_ROUTE]: "新增规格",
});

if (!isDetail.value) {
  useBottomBar(() => {
    return (
      <div>
        <ElButton type="primary" onClick={submit}>
          提交
        </ElButton>
      </div>
    );
  });
}

const form = reactive({
  factorySpecificationName: "",
  factorySpecificationCode: "",
  factorySpecificationCate: route.query?.cateCode ? route.query?.cateCode : "",
  updateVersion: "",
  curStatus: 0,
  sortNo: 1,
  specLength: "",
  specWidth: "",
  specWeight: "",
  specThickness: "",
  specAttrValue: "",
  specAttrName: "",
  specType: "SPEC-TY-RECT",
  specMeters: "",
});
const options = ref([]);
const childSpec = reactive({
  specChildCode: "",
  specChildName: "",
  specCutNum: 1,
  specChildLength: "",
  specChildWidth: "",
});
const initLoading = ref(true);
const selectSpuDialog = ref(false);
const spus = ref([]);
const tableData = ref([]);
const childOpen = ref(false);
const formRef = ref(null);
const categories = ref([]);
const tableRef = ref(null);

const firstLetter = usePinyin(toRef(form, "factorySpecificationName"));
watch(firstLetter, () => {
  if (!isEdit.value) {
    form.factorySpecificationCode = firstLetter.value;
    formRef.value?.validateField(["factorySpecificationCode"]);
  }
});

watch(
  [
    () => form.factorySpecificationName,
    () => childSpec.specCutNum,
    () => childSpec.specChildLength,
    () => childSpec.specChildWidth,
  ],
  () => {
    const index = options.value.findIndex(
      (i, index) => index + 1 === childSpec.specCutNum
    );

    const name = form.factorySpecificationName + options.value[index].globalValue;
    childSpec.specChildName = `${index + 1}开-${name}${
      childSpec.specChildLength ? `-${childSpec.specChildLength}` : ""
    }${childSpec.specChildWidth ? `-${childSpec.specChildWidth}` : ""}`;

    childSpec.specChildCode = getFirstLetter(childSpec.specChildName);
  }
);

const table = ref([
  {
    type: "selection",
  },
  {
    label: "编码",
    prop: "specChildCode",
  },
  {
    label: "名称",
    prop: "specChildName",
  },
  {
    label: "开数",
    type: "edit-input",
    prop: "specCutNum",
    isEdit: "false",
  },
  {
    label: "长",
    type: "edit-input",
    prop: "specChildLength",
    isEdit: "false",
  },
  {
    label: "宽",
    type: "edit-input",
    prop: "specChildWidth",
    isEdit: "false",
  },
]);

const { cols, updateCol } = useCol([
  {
    type: "selection",
  },
  {
    label: "编码",
    prop: "specChildCode",
  },
  {
    label: "名称",
    prop: "specChildName",
  },
  {
    label: "开数",
    type: "edit-input",
    prop: "specCutNum",
    isEdit: false,
    controlProps({ row }) {
      return {
        disabled: isDetail.value,
      };
    },
  },
  {
    label: "长",
    type: "edit-input",
    prop: "specChildLength",
    isEdit: false,
    controlProps({ row }) {
      return {
        disabled: isDetail.value,
      };
    },
  },
  {
    label: "宽",
    type: "edit-input",
    prop: "specChildWidth",
    isEdit: false,
    controlProps({ row }) {
      return {
        disabled: isDetail.value,
      };
    },
  },
]);
const tagFlag = ref(true);

function ceshi(tag) {
  if (tag) {
    table.value.map((val) => {
      val.isEdit = true;
    });
    updateCol((colRef, forceUpdate) => {
      colRef.value = [...table.value];
      forceUpdate();
    });
    tagFlag.value = false;
  } else {
    table.value.map((val) => {
      val.isEdit = false;
    });
    updateCol((colRef, forceUpdate) => {
      colRef.value = [...table.value];
      forceUpdate();
    });
    tagFlag.value = true;
  }
}

async function init() {
  initLoading.value = true;
  getConfig();
  getOptions();
  const { data: categoryRes } = await RepositoryAPI.getCategory();
  const tree = arrayToTree(categoryRes, "cateSpecificationCode");
  addPropertyToTree(tree, "specificationCateName", "cateSpecificationCode");
  categories.value = tree;

  if (isEdit.value || isDetail.value) {
    const code = route.query.factorySpecificationCode;
    if (!code) return ElMessage.error("无该规格信息");
    const [err, res] = await to(
      RepositoryAPI.getRepositoryDetails({
        factorySpecificationCode: code,
      })
    );
    if (!err) {
      for (const prop in form) {
        form[prop] = res.data[prop];
      }

      // spus.value = res.data.specificationSuitSpuList.map((spu) => ({
      //   originMaterialSpuCode: spu.specSuitSpu,
      // }))
      spus.value = res.data.spuVoList ? res.data.spuVoList : [];
      // spuArr.value = res.data.spuVoList
      tableData.value = res.data.specificationChildList;
    }
  }
  initLoading.value = false;
}
const getOptions = async () => {
  const res = await GlobalAPI.getConfig({ num: 33 });
  options.value = res.data;
};
function handleSelectSpu(val) {
  spus.value = val;
  // spuArr.value = val
  selectSpuDialog.value = false;
}

function handleTagClose(spu, temIndex) {
  // spus.value = spus.value.filter((spu) => spu !== val)

  temIndex.selectSkus = spu.selectSkus.filter(
    (i) => i.originMaterialSkuCode !== temIndex.originMaterialSkuCode
  );

  spus.value.forEach((element, index) => {
    if (element.originMaterialSpuCode === spu.originMaterialSpuCode) {
      // 点击tag的删除事件后  用传入的sku的materialSpuCode去查找  然后赋值

      const temp = element.selectSkus.filter(
        (item) => item.originMaterialSkuCode !== temIndex.originMaterialSkuCode
      );
      element.selectSkus = temp;
    }
    // 点击tag的删除事件后  用传入的spu的originMaterialSpuCode  然后赋值
    if (element.selectSkus.length === 0) {
      const temp = spus.value.filter(
        (item) => item.originMaterialSpuCode !== spu.originMaterialSpuCode
      );
      spus.value = temp;
    }
  });
}

function handleAddChildSpec() {
  childOpen.value = false;
  tableData.value.push({
    ...childSpec,
  });

  childSpec.specCutNum = 1;
  childSpec.specChildLength = "";
  childSpec.specChildWidth = "";
}

function deleteChild() {
  const selections = tableRef.value.getSelectionRows();
  tableData.value = tableData.value.filter((row) => !selections.includes(row));
}

function beforeSubmit() {
  form.specAttrValue = form.specType === "SPEC-TY-OTHER" ? form.specAttrValue : "";
  form.specAttrName = form.specType === "SPEC-TY-OTHER" ? form.specAttrName : "";
  form.specLength =
    form.specType === "SPEC-TY-RECT" || form.specType === "SPEC-TY-SCROLL"
      ? form.specLength
      : "";
  form.specWidth =
    form.specType === "SPEC-TY-RECT" ||
    form.specType === "SPEC-TY-ROLL" ||
    form.specType === "SPEC-TY-COMB" ||
    form.specType === "SPEC-TY-SCROLL"
      ? form.specWidth
      : "";
  form.specWeight =
    form.specType === "SPEC-TY-WEIGHT" || form.specType === "SPEC-TY-COMB"
      ? form.specWeight
      : "";
  form.specThickness = form.specType === "SPEC-TY-THICK" ? form.specThickness : "";
  form.specMeters = form.specType === "SPEC-TY-SCROLL" ? form.specMeters : "";
}

async function submit() {
  beforeSubmit();
  let specificationSuitSpuList = [];
  for (const item of spus.value) {
    item.selectSkus.forEach((element) => {
      specificationSuitSpuList.push({
        specSuitSku: element.originMaterialSkuCode,
        specSuitSpu: item.originMaterialSpuCode,
        specSuitSpuName: item.materialSpuName,
        specSuitSkuName: element.materialSkuName,
      });
    });
  }
  if (!isEdit.value) {
    const [err, res] = await to(
      RepositoryAPI.saveRepository({
        ...form,
        factorySpecificationCode: `${CODE_ENUM.SPEC_CODE}-${form.factorySpecificationCode}`,
        // specificationSuitSpuList: spus.value.map((spu) => ({
        //   specSuitSpu: spu.originMaterialSpuCode
        // })),
        specificationSuitSpuList,
        specificationChildList: tableData.value,
      })
    );
    if (!err) {
      ElMessage.success("添加成功");
      useSubmit({ to: ROUTE_NAME_ENUM.SPECIFICATION_ROUTE });
      // router.push({ name: ROUTE_NAME_ENUM.SPECIFICATION_ROUTE })
    }
  } else {
    const [err, res] = await to(
      RepositoryAPI.updateRepository({
        ...form,
        // specificationSuitSpuList: spus.value.map((spu) => ({
        //   specSuitSpu: spu.originMaterialSpuCode
        // })),
        specificationSuitSpuList,
        specificationChildList: tableData.value,
      })
    );
    if (!err) {
      ElMessage.success("修改成功");
      useSubmit({ to: ROUTE_NAME_ENUM.SPECIFICATION_ROUTE });
      // router.push({ name: ROUTE_NAME_ENUM.SPECIFICATION_ROUTE })
    }
  }
}

init();
</script>
<style scoped>
.el-badge {
  margin-right: 5px;
}
</style>
