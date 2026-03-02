<template>
  <div class="app-container">
    <el-form ref="formRef" :label-width="100" :rules="rules" :model="form">
      <el-row>
        <el-col :span="12">
          <el-form-item label="名称" prop="strategyGroupName">
            <el-input
              ref="formRefName"
              v-model="form.strategyGroupName"
              :disabled="onlyready"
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
              :disabled="onlyready"
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="onlyready" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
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
            <el-input
              v-model="form.strategyGroupDescription"
              :disabled="onlyready"
              type="textarea"
            />
          </el-form-item>
          <el-form-item label="是否启用" prop="curStatus">
            <el-radio-group v-model="form.curStatus" :disabled="onlyready">
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-row justify="end">
      <div>
        <el-button type="primary" @click="associationFlag = true" :disabled="onlyready"
          >新增</el-button
        >
        <el-button type="danger" @click="batchesProduct" :disabled="onlyready"
          >批量删除</el-button
        >
      </div>
    </el-row>
    <el-row>
      <el-col :span="24"
        ><el-table
          ref="multipleTableRef"
          :data="association"
          style="width: 100%; margin-top: 50px"
          @selection-change="handleSelectionChange2"
          :border="true"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column label="产品编码" property="finishedProductCode" />

          <el-table-column
            property="finishedProductName"
            label="产品名称"
          /> </el-table></el-col
    ></el-row>

    <el-row justify="end" style="margin-top: 30px">
      <div>
        <el-button type="primary" @click="openCraft" :disabled="onlyready"
          >新增</el-button
        >
        <el-button type="danger" @click="batches" :disabled="onlyready"
          >批量删除</el-button
        >
      </div>
    </el-row>

    <el-row>
      <el-col :span="24"
        ><el-table
          ref="multipleTableRef"
          :data="tableData"
          style="width: 100%; margin-top: 50px"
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

          <el-table-column property="first.strategyTreeName" label="通用" align="center">
            <template #default="{ row }">
              <div>
                <el-tag v-for="item in row.first">{{ item.strategyTreeName }}</el-tag>
              </div>
            </template>
          </el-table-column>

          <!-- <el-table-column
            property="profit.profitFormName"
            label="利润表"
            align="center"
          /> -->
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
          <el-table-column label="操作" width="120px" align="center">
            <template #default="scope">
              <div>
                <span
                  :class="{ btn: !onlyready, no: onlyready }"
                  @click="edit(scope.row, scope.$index, false)"
                  >编辑</span
                >
                <span
                  :class="{ btn: !onlyready, no: onlyready }"
                  @click="edit(scope.row, scope.$index, true)"
                  >复制</span
                >
                <span
                  :class="{ del: !onlyready, no: onlyready }"
                  @click="del(scope.$index)"
                  >删除</span
                >
              </div>
            </template>
          </el-table-column>
        </el-table></el-col
      ></el-row
    >
    <el-row>
      <el-col
        ><el-table
          ref="multipleTableRef"
          :data="processData"
          style="width: 100%; margin-top: 20px"
          @selection-change="handleSelectionChange3"
          border
        >
          <el-table-column type="selection" width="55" />
          <el-table-column label="策略树" property="strategyTreeName" />

          <el-table-column label="工序类型"
            ><template #default="{ row }">
              <div v-if="!row.flag">{{ row.processName }}</div>
              <el-select v-model="row.code" placeholder="请选择类型" v-else>
                <el-option
                  v-for="item in processList"
                  :key="item.code"
                  :label="item.name"
                  :value="item.code"
                />
              </el-select> </template
          ></el-table-column>
          <el-table-column label="操作" align="center" width="120px">
            <template #default="{ row }">
              <div class="flex justify-center" v-if="!row.flag">
                <span
                  :class="{ btn: !onlyready, no: onlyready }"
                  @click="
                    () => {
                      row.flag = true;
                      row.code = row.process;
                    }
                  "
                  >编辑</span
                >
              </div>
              <div class="flex justify-center" v-else>
                <span class="text-blue-500 mr-3 cursor-pointer" @click="saveProcess(row)"
                  >确定</span
                >
                <span class="text-red-500 cursor-pointer" @click="row.flag = false"
                  >取消</span
                >
              </div>
            </template>
          </el-table-column>
        </el-table></el-col
      ></el-row
    >
    <el-row justify="center">
      <el-button
        type="primary"
        @click="save"
        style="width: 375px; margin-top: 30px"
        v-loading="submitLoading"
        >提交</el-button
      ></el-row
    >
    <Craft
      v-if="craftFlag"
      v-model:craftFlag="craftFlag"
      @clsoeCraft="clsoeCraft"
      @saveCraft="saveCraft"
      v-model:DetailData="DetailData"
      :isCopy="isCopy"
      :tableData="tableData"
    ></Craft>

    <Product
      v-if="associationFlag"
      :open="associationFlag"
      :defaultCodes="association.map((i) => i.finishedProductCode)"
      @close="associationFlag = false"
      @save="saveAssociation"
    ></Product>
    <AddPolicyGroup
      v-if="copyFlag"
      :open="copyFlag"
      :data="DetailData"
      :tableData="tableData"
      @close="copyFlag = false"
      @saveCopy="saveCopy"
    ></AddPolicyGroup>
  </div>
</template>
<script setup>
import { reactive, ref, onMounted, defineEmits } from "vue";
import { useRoute, useRouter } from "vue-router";
import OrgCategoryAPI from "@/api/__generated__/OrgCategory";
import OrgAPI from "@/api/__generated__/Org";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { customPinyin, pinyin } from "pinyin-pro";
import AddPolicyGroup from "./components/AddPolicyGroup.vue";
import Craft from "./components/Craft.vue";
import { ElMessage, ElButton } from "element-plus";
import Product from "@/components/selectRadioProduct";
import AbstractStrategyTreeAPI from "@/api/__generated__/AbstractStrategyTree";
const { saveOrg } = OrgAPI;
const { getCategoryList } = OrgCategoryAPI;
const route = useRoute();
const router = useRouter();
const form = reactive({
  strategyGroupCode: "",
  strategyGroupName: "",
  strategyGroupCateCode: "OC-WFL",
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
const emit = defineEmits();
const submitLoading = ref(false);
const DetailData = ref();
const tableData = ref([]);
const associationFlag = ref(false);
const cate = ref([]);
const craftFlag = ref(false);
const association = ref([]);
const selection = ref([]);
const formRef = ref(null);
const copyFlag = ref(false);
const isCopy = ref(false);
const selectProduct = ref([]);
const processList = ref([]);
const processData = ref([]);
const init = async () => {
  getArrangeTypeList();
  const res = await getCategoryList();
  const tree = arrayToTree(res.data, "strategyGroupCateCode");
  addPropertyToTree(tree, "cateName", "strategyGroupCateCode");
  cate.value = tree;
};
const onlyready = ref(false);

const capitalize = (val) => {
  let code = pinyin(val, { pattern: "first", type: "array" }).join("");

  form.strategyGroupCode = pinyin(code, {
    toneType: "none",
  })
    .replace(/\s/g, "")
    .toUpperCase();
};

const handleSelectionChange = (val) => {
  selection.value = val;
};
const save = async () => {
  const valid = await formRef.value.validate();
  if (!valid) return false;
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
    if (item.combination) {
      obj.collectStrategyTreeCode = item.combination.strategyTreeCode;
    }
    if (item.makeup) {
      obj.combStrategyTreeCode = item.makeup.strategyTreeCode;
    }
    if (item.proof) {
      obj.proofStrategyTreeCode = item.proof.strategyTreeCode;
    }
    // if (item.profit) {
    //   obj.profitRelCode = item.profit.profitFormCode;
    // }
    arr1.push(obj);
  });
  let arr2 = [];
  body.orgLimitVOList = arr1;
  association.value.map((item) => {
    let obj = {
      finishedProductCode: item.finishedProductCode,
      finishedProductName: item.finishedProductName,
      strategyGroupCode: body.strategyGroupCode,
    };
    arr2.push(obj);
  });
  body.orgProductRels = arr2;
  try {
    const data = await saveOrg(body);
    if (data.code == 200) {
      ElMessage({
        message: "新增策略组成功",
        type: "success",
      });
      emit("close", body);
    }
    submitLoading.value = false;
  } catch (e) {
    submitLoading.value = false;
  }
};
const saveAssociation = (selection) => {
  associationFlag.value = false;
  association.value = selection;
};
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
const copy = (val) => {
  if (!onlyready.value) {
    copyFlag.value = true;
    isCopy.value = true;
    DetailData.value = val;
  }
};
const saveCraft = (val1, val2, val3, val4, val5) => {
  let obj = {
    first: val1,

    rules: val2,

    makeup: val3,
    combination: val4,
    proof: val5,
  };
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
const edit = (row, i, flag) => {
  if (!onlyready.value) {
    craftFlag.value = true;
    row.index = i;
    isCopy.value = flag;
    DetailData.value = row;
  }
};
const del = (index) => {
  tableData.value.splice(index, 1);
};
const saveCopy = (val1, val2, val3, val4) => {
  copyFlag.value = false;

  let obj = {
    first: val1,
    follow: val2.strategyTreeName == "" ? null : val2,
    rules: val3,
    profit: val4,
  };
  tableData.value.push(obj);
};
const batchesProduct = () => {
  association.value = association.value.filter(
    (item) => !selectProduct.value.includes(item)
  );
};
const handleSelectionChange2 = (val) => {
  selectProduct.value = val;
};
const saveProcess = async (val) => {
  const res = await AbstractStrategyTreeAPI.upTreeArrangeType({
    strategyTreeCode: val.strategyTreeCode,
    arrangeTypeCode: val.code,
  });
  if (res.code === 200) {
    let arr = processList.value.filter((i) => i.code === val.code);
    val.processName = arr[0].name;
    val.process = arr[0].code;
    val.flag = false;
  }
};
const mergeAndUnique = (arr1, arr2) => {
  const merged = [...arr1, ...arr2];
  return merged.reduce((acc, cur) => {
    const index = acc.findIndex((item) => item.strategyTreeCode === cur.strategyTreeCode);
    if (index === -1) {
      acc.push(cur);
    }
    return acc;
  }, []);
};
watch(
  () => tableData.value,
  () => {
    let arr = [];
    tableData.value.forEach((item) => {
      item.first.forEach((item2) => {
        arr.push(item2);
      });
      if (item.makeup) {
        arr.push(item.makeup);
      }
      if (item.combination) {
        arr.push(item.combination);
      }
      if (item.proof) {
        arr.push(item.proof);
      }
    });
    processData.value = mergeAndUnique(processData.value, arr);
    processData.value.forEach((item) => {
      if (item.arrangeTypeCode) {
        item.process = item.arrangeTypeCode;
        let arr = processList.value.filter((i) => i.code === item.arrangeTypeCode);

        item.processName = arr[0]?.name;
      }
    });
  },
  {
    immediate: true,
    deep: true,
  }
);
const getArrangeTypeList = async () => {
  const res = await AbstractStrategyTreeAPI.getArrangeTypeList();
  let arr = [];
  Object.keys(res.data).forEach((item) => {
    arr.push({
      code: item,
      name: res.data[item],
    });
  });
  processList.value = arr;
};
init();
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
