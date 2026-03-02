<template>
  <div class="grid grid-cols-12 gap-4 h-full" v-loading="submitLoading">
    <div class="col-span-2"></div>
    <div class="col-span-8 mt-[30px]">
      <el-form ref="formRef" label-width="auto" :rules="rules" :model="form">
        <el-row justify="space-between">
          <el-col :span="10">
            <el-form-item label="名称" prop="strategyGroupName">
              <el-input
                ref="formRefName"
                v-model="form.strategyGroupName"
                autofocus
                maxlength="28"
                show-word-limit
                @input="capitalize"
              />
            </el-form-item>

            <el-form-item label="分类" prop="strategyGroupCateCode">
              <el-tree-select
                v-model="form.strategyGroupCateCode"
                class="w-full"
                :data="cate"
                clearable
                placeholder="请选择分类"
                check-strictly
                :render-after-expand="false"
              />
            </el-form-item>
            <el-form-item label="排序" prop="sortNo">
              <el-input v-model="form.sortNo" />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="编码" prop="strategyGroupCode">
              <el-input
                v-model="form.strategyGroupCode"
                placeholder="输入名称后自动填充"
                maxlength="28"
                show-word-limit
              >
                <template #prepend> SO- </template>
              </el-input>
            </el-form-item>

            <el-form-item label="说明" prop="strategyGroupDescription">
              <el-input v-model="form.strategyGroupDescription" type="textarea" />
            </el-form-item>

            <el-form-item label="状态" prop="curStatus">
              <el-radio-group v-model="form.curStatus">
                <el-radio :label="0" size="large"> 启用 </el-radio>
                <el-radio :label="-1" size="large"> 禁用 </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <div class="flex float-end">
              <el-button type="primary" @click="openCraft"> 新增 </el-button>
              <el-button type="danger" @click="batches"> 批量删除 </el-button>
            </div>
          </el-col>
          <el-col :span="24" class="mt-5">
            <el-table
              ref="multipleTableRef"
              :data="tableData"
              @selection-change="handleSelectionChange"
              :border="true"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column
                label="策略类型"
                property="rules.type.strategyTypeName"
                align="center"
                width="100px"
              />

              <el-table-column
                property="first.strategyTreeName"
                label="通用"
                align="center"
              >
                <template #default="{ row }">
                  <div>
                    <el-tag v-for="item in row.first" :key="item">{{
                      item.strategyTreeName
                    }}</el-tag>
                  </div>
                </template>
              </el-table-column>

              <el-table-column
                property="combination.strategyTreeName"
                label="合拼"
                align="center"
              />
              <el-table-column
                property="makeup.strategyTreeName"
                label="专版"
                align="center"
              />
              <el-table-column
                property="proof.strategyTreeName"
                label="打样"
                width="200px"
                align="center"
              />
              <el-table-column label="操作" align="center" width="180px">
                <template #default="scope">
                  <div class="flex justify-center">
                    <span class="btn" @click="edit(scope.row, scope.$index, false)"
                      >编辑</span
                    >
                    <span class="btn" @click="edit(scope.row, scope.$index, true)"
                      >复制</span
                    >
                    <span class="btn" @click="del(scope.$index)">删除</span>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>
      </el-form>

      <Craft
        v-if="craftFlag"
        v-model:craftFlag="craftFlag"
        @clsoeCraft="clsoeCraft"
        @saveCraft="saveCraft"
        v-model:DetailData="DetailData"
        :tableData="tableData"
        :product="association"
        :isCopy="isCopy"
      ></Craft>

      <SaveData
        v-if="loadSetupDialog"
        :open="loadSetupDialog"
        @close="loadSetupDialog = false"
        name="policyGroup"
        @getData="loadSetup"
      ></SaveData>

      <AddPolicyGroup
        v-if="copyFlag"
        :open="copyFlag"
        :data="DetailData"
        :tableData="tableData"
        @close="copyFlag = false"
        @saveCopy="saveCopy"
      ></AddPolicyGroup>
    </div>
    <div class="col-span-2"></div>
  </div>
  <!-- <div class="absolute bottom-5 right-5">
    <el-button type="primary" @click="save">保存并继续</el-button>
  </div> -->
</template>
<script setup>
import { reactive, ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { ProductAPI, OrgAPI, OrgCategoryAPI } from "@/api/__generated__";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { customPinyin, pinyin } from "pinyin-pro";
import SaveData from "@/components/saveData/index.vue";
import Craft from "@/views/formulaStrategy/policyGroup/components/Craft.vue";
import { ElMessage, ElButton } from "element-plus";
import Product from "@/components/selectRadioProduct";
import Log from "@/components/Log";
import AddPolicyGroup from "@/views/formulaStrategy/policyGroup/components/AddPolicyGroup.vue";
import guidePageStore from "@/store/modules/guidePage";

const { getOrg, saveOrg, upOrg } = OrgAPI;
const { getCategoryList } = OrgCategoryAPI;
const { getProductList } = ProductAPI;
const route = useRoute();

const { proxy } = getCurrentInstance();

const form = reactive({
  strategyGroupCode: "",
  strategyGroupName: "",
  strategyGroupCateCode: "",
  strategyGroupDescription: "",
  curStatus: 0,
  sortNo: 1,
  isDel: 0,
  updateVersion: 0,
  orgLimitVOList: [],
  limitCraftRelVOList: [],
  orgProductRels: [],
});
const rules = reactive({
  strategyGroupName: [
    {
      required: true,
      message: "缺少名称",
      trigger: "blur",
    },
  ],
  strategyGroupCateCode: [
    {
      required: true,
      message: "缺少分类",
      trigger: "blur",
    },
  ],
  strategyGroupCode: [
    {
      required: true,
      message: "缺少编码",
      trigger: "blur",
    },
  ],
});
const loadSetupDialog = ref(false);
const DetailData = ref();
const tableData = ref([]);
const isCopy = ref(false);
const cate = ref([]);
const craftFlag = ref(false);
const association = ref([]);
const selection = ref([]);
const formRef = ref(null);
const copyFlag = ref(false);
const submitLoading = ref(false);

const title = ref("");
const hasStrategyGroupCode = ref(false);

const initCategoryList = async () => {
  const res = await getCategoryList();
  const tree = arrayToTree(res.data, "strategyGroupCateCode");
  addPropertyToTree(tree, "cateName", "strategyGroupCateCode");
  cate.value = tree;
};

//输入名称自动填充编码
const capitalize = (val) => {
  let code = pinyin(val, { pattern: "first", type: "array" }).join("");
  form.strategyGroupCode = pinyin(code, {
    toneType: "none",
  })
    .replace(/\s/g, "")
    .toUpperCase();
};

const getData = async () => {
  if (formRef.value) {
    formRef.value.resetFields();
  }
  const { data: data1 } = await getProductList({
    page: 1,
    pageSize: 1,
    conditions: guidePageStore().productCode,
    code: "",
    category: [],
    type: "",
    required: "",
  });
  if (data1.records[0].strategyGroupCode) {
    title.value = "修改策略组";
    hasStrategyGroupCode.value = true;
  } else {
    title.value = "新增策略组";
    Object.assign(form, {
      strategyGroupCode: "",
      strategyGroupName: data1.records[0].finishedProductName + "策略组",
      strategyGroupCateCode: "",
      strategyGroupDescription: null,
      curStatus: 0,
      sortNo: 1,
      isDel: 0,
      updateVersion: 0,
      orgLimitVOList: [],
      limitCraftRelVOList: [],
      orgProductRels: [],
      cateName: null,
    });

    capitalize(data1.records[0].finishedProductName + "策略组");

    tableData.value = [];
    association.value = [];
    hasStrategyGroupCode.value = false;
  }
  console.log("form", form);
  if (!hasStrategyGroupCode.value) return;

  const { data } = await getOrg({ code: data1.records[0].strategyGroupCode });
  Object.assign(form, data);

  form.strategyGroupCode = form.strategyGroupCode.substring(3);

  association.value = data.orgProductRels;
  tableData.value = [];
  data.orgLimitVOList.map((item, index) => {
    let obj = {
      first: [],

      rules: {
        type: {
          strategyTypeCode: item.strategyTypeCode,
          strategyTypeName: item.strategyTypeName,
        },
      },
    };
    if (item.firStrategyTreeMap) {
      let arr = Object.keys(item.firStrategyTreeMap);
      arr.map((item2) => {
        let obj2 = {
          strategyTreeCode: item2,
          strategyTreeName: item.firStrategyTreeMap[item2],
          type: {
            globalKey: item.firstStrategyTreeRule,
            globalValue: item.firstTreeRuleName,
          },
        };
        obj.first.push(obj2);
      });
    }

    // if (item.profitRelCode) {
    //   obj.profit = {
    //     profitFormCode: item.profitRelCode,
    //     profitFormName: item.profitRelName,
    //   };
    // }
    if (item.combStrategyTreeCode) {
      obj.makeup = {
        strategyTreeCode: item.combStrategyTreeCode,
        strategyTreeName: item.combStrategyTreeName,
      };
    }
    if (item.collectStrategyTreeCode) {
      obj.combination = {
        strategyTreeCode: item.collectStrategyTreeCode,
        strategyTreeName: item.collectStrategyTreeName,
      };
    }
    if (item.proofStrategyTreeCode) {
      obj.proof = {
        strategyTreeCode: item.proofStrategyTreeCode,
        strategyTreeName: item.proofStrategyTreeName,
      };
    }
    tableData.value.push(obj);
  });
};

const handleSelectionChange = (val) => {
  selection.value = val;
};
const save = async () => {
  let isSuccess = false;
  try {
    const valid = await formRef.value.validate();
    if (!valid) return isSuccess;

    submitLoading.value = true;
    const body = {
      ...form,
    };
    if (body.strategyGroupCode.includes("SO-")) {
    } else {
      body.strategyGroupCode = "SO-" + body.strategyGroupCode;
    }
    let arr1 = [];

    tableData.value.map((item, index) => {
      let arr = item.first.map((i) => i.strategyTreeCode);
      let obj = {
        strategyGroupCode: body.strategyGroupCode,
        strategyTypeCode: item.rules.type.strategyTypeCode,
        firstStrategyTreeCode: arr.length ? arr.join(",") : null,

        strategyTypeName: item.rules.type.strategyTypeName,
      };
      if (item.first.length) {
        obj.firstStrategyTreeRule = item.first[0]?.type?.globalKey;
      }
      // if (item.profit) {
      //   obj.profitRelCode = item.profit.profitFormCode;
      // }
      if (item.makeup) {
        obj.combStrategyTreeCode = item.makeup.strategyTreeCode;
      }
      if (item.combination) {
        obj.collectStrategyTreeCode = item.combination.strategyTreeCode;
      }
      if (item.proof) {
        obj.proofStrategyTreeCode = item.proof.strategyTreeCode;
      }
      arr1.push(obj);
    });
    let arr2 = [];
    body.orgLimitVOList = arr1;

    const store = guidePageStore();
    arr2.push({
      finishedProductCode: store.productCode,
      strategyGroupCode: body.strategyGroupCode,
    });
    body.orgProductRels = arr2;

    if (hasStrategyGroupCode.value) {
      const data = await upOrg(body);
      ElMessage({
        message: "修改成功",
        type: "success",
      });
      isSuccess = true;
    } else {
      const data = await saveOrg(body);
      if (data.code == 200) {
        ElMessage({
          message: "新增成功",
          type: "success",
        });
        isSuccess = true;
      }
    }

    initCategoryList();
    getData();
    return { isSuccess };
  } catch (err) {
    console.error("save error:", err);
    return { isSuccess };
  } finally {
    submitLoading.value = false;
  }
};

defineExpose({
  save,
});

const clsoeCraft = () => {
  craftFlag.value = false;
  DetailData.value = {};
};
const openCraft = () => {
  craftFlag.value = true;
  DetailData.value = null;
};
const batches = () => {
  tableData.value = tableData.value.filter((item) => !selection.value.includes(item));
};
const saveCraft = (val1, val2, val3, val4, val5) => {
  let obj = {
    first: val1,
    rules: val2,
    makeup: val3,
    combination: val4,
    proof: val5,
  };
  console.log(val4);
  if (isCopy.value) {
    tableData.value.push(obj);
  } else {
    if (DetailData.value != null) {
      let i = DetailData.value.index;
      tableData.value[i] = obj;
    } else {
      tableData.value.push(obj);
    }
  }

  craftFlag.value = false;
  DetailData.value = {};
};
const saveCopy = (val1, val2, val3, val4) => {
  copyFlag.value = false;

  let obj = {
    first: val1,

    rules: val3,
    profit: val4,
  };
  tableData.value.push(obj);
};
const edit = (row, i, flag) => {
  row.index = i;
  isCopy.value = flag;
  craftFlag.value = true;
  DetailData.value = row;
};
const del = (index) => {
  tableData.value.splice(index, 1);
};

const loadSetup = (data) => {
  form.strategyGroupCode = data.strategyGroupCode;
  form.strategyGroupName = data.strategyGroupName;
  form.strategyGroupCateCode = data.strategyGroupCateCode;
  form.strategyGroupDescription = data.strategyGroupDescription;
  form.curStatus = data.curStatus;
  form.sortNo = data.sortNo;
  form.updateVersion = data.updateVersion;
  tableData.value = data.tableData;
  association.value = data.association;
  loadSetupDialog.value = false;
};

const copy = (val) => {
  copyFlag.value = true;
  isCopy.value = true;
  DetailData.value = val;
};

onActivated(() => {
  getData();
  initCategoryList();
});
</script>
<style scoped lang="scss">
.button {
  width: 100%;
  position: fixed;
  bottom: 50px;
  left: 230px;
}
.btn {
  margin-right: 5px;
  cursor: pointer;
  color: #165dff;
}
.no {
  cursor: no-drop;
  margin-right: 5px;
  color: #165dff;
}
.del {
  cursor: pointer;
  color: red;
}
</style>
