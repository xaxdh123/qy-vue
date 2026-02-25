<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <div class="flex">
          <router-link
            to="/design/royaltyStrategy/royaltyStrategyList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === "AppendRoyaltyStrategy"
                  ? "新增提成策略"
                  : route.name === "EditRoyaltyStrategy"
                  ? "编辑提成策略"
                  : "提成策略详情"
              }}
            </h2>
          </router-link>
        </div>

        <el-form
          ref="formRef"
          :label-width="70"
          :rules="rules"
          :model="queryForm"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="11">
              <el-form-item label="名称" prop="designCommissionName">
                <el-input
                  ref="formRefName"
                  v-model="queryForm.designCommissionName"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  placeholder="请输入名称"
                  @input="capitalize"
                  :disabled="onlyready"
                />
              </el-form-item>

              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="queryForm.sortNo" :disabled="onlyready" />
              </el-form-item>
              <el-form-item label="适用部门" prop="shopRelList">
                <div
                  :class="[
                    'flex min-h-[35px] items-center py-1 border border-solid rounded border-gray-200 w-full px-2 flex-wrap',
                    route.name === 'DetailRoyaltyStrategy'
                      ? 'bg-[#f5f7fa] cursor-no-drop'
                      : '',
                  ]"
                >
                  <el-tag
                    v-for="item in queryForm.shopRelList"
                    :closable="route.name !== 'DetailRoyaltyStrategy'"
                    class="mr-1 mb-1"
                    @close="delDept(item)"
                  >
                    {{ item.shopName }}
                  </el-tag>
                  <el-button
                    size="small"
                    type="primary"
                    @click="dialogOpen3 = true"
                    v-if="!onlyready"
                    >添加</el-button
                  >
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="11">
              <el-form-item label="编码" prop="designCommissionCode">
                <el-input
                  v-model="queryForm.designCommissionCode"
                  placeholder="输入名称后自动填充"
                  maxlength="28"
                  show-word-limit
                  :disabled="onlyready || isEdit"
                >
                  <template #prepend> {{ "CP" }}- </template>
                </el-input>
              </el-form-item>
              <el-form-item label="状态" prop="curStatus">
                <el-radio-group
                  v-model="queryForm.curStatus"
                  style="margin: -4px 20px"
                  :disabled="onlyready"
                >
                  <el-radio :label="0" size="large"> 启用 </el-radio>
                  <el-radio :label="-1" size="large"> 禁用 </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-col>
    </el-row>
  </div>
  <el-row justify="center"
    ><el-col :span="18">
      <Formula
        :detail="detail"
        :data="tableData2"
        @change="(list) => (tableData = list)"
      /> </el-col
  ></el-row>
  <qy-dialog
    v-model="loadSetupDialog"
    title="加载保存内容"
    width="300px"
    draggable
    :layout="false"
    @cancel="loadSetupDialog = false"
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

  <selectShops
    v-if="dialogOpen3"
    :open="dialogOpen3"
    :data="queryForm.shopRelList"
    selection="multi"
    @close="dialogOpen3 = false"
    @save="saveDept"
  ></selectShops>
</template>
<script setup lang="jsx">
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import Formula from "./components/formula/index.vue";
import selectShops from "@/components/selectShops";
import { useBottomBar } from "@qiyin/hooks";
import { usePinyin, afterSubmit } from "@/hooks";
import { CommissionAPI } from "@api/index";
import { customPinyin, pinyin } from "pinyin-pro";
const route = useRoute();
const router = useRouter();
const dialogOpen = ref(false);
const dialogOpen2 = ref(false);
const dialogOpen3 = ref(false);
const deptList = ref([]);
const tableData = ref([]);
const formRef = ref();
const onlyready = computed(() => route.name === "DetailRoyaltyStrategy");
const isEdit = computed(() => route.name === "EditRoyaltyStrategy");
const submitLoading = ref(false);
const useSubmit = afterSubmit();
const detail = ref();
const loadSetupDialog = ref(false);
const tableData2 = ref();
const queryForm = reactive({
  designCommissionName: "",
  designCommissionCode: "",
  designStrategyDescription: "",
  sortNo: 1,
  curStatus: 0,
  isDel: 0,
  shopRelList: [],
});
const rules = reactive({
  designCommissionCode: [
    {
      message: "缺少编码",
      trigger: "blur",
      required: true,
    },
  ],
  designCommissionName: [
    {
      message: "缺少名称",
      trigger: "blur",
      required: true,
    },
  ],
  sortNo: [
    {
      message: "缺少排序",
      trigger: "blur",
      required: true,
    },
  ],
  curStatus: [
    {
      message: "缺少状态",
      trigger: "blur",
      required: true,
    },
  ],
});
const capitalize = (val) => {
  if (route.name === "AppendRoyaltyStrategy") {
    let code = pinyin(val, { pattern: "first", type: "array" }).join("");
    queryForm.designCommissionCode = pinyin(code, {
      toneType: "none",
    })
      .replace(/\s/g, "")
      .toUpperCase();
  }
};
const saveRow = (val) => {
  tableData.value.push(val);
  dialogOpen2.value = false;
};
const saveDept = (val) => {
  queryForm.shopRelList = val;
  dialogOpen3.value = false;
};
const delDept = (val) => {
  queryForm.shopRelList = queryForm.shopRelList.filter((i) => i.id !== val.id);
};
const save = async () => {
  const valid = await formRef.value.validate();
  if (!valid) return false;
  const body = {
    ...queryForm,
    designCommissionCode: "CP-" + queryForm.designCommissionCode,
    shopRelList: queryForm.shopRelList.map((i) => Number(i.id)),
    quoteList: [],
  };
  let arr = [];

  tableData.value.map((item) => {
    item.formula.forEach((item2) => {
      item2.product = item.product;
    });
    arr.push(...item.formula);
  });

  body.quoteList = arr.map((item) => {
    return {
      startNum: Number(item.startNum),
      endNum: item.endNum === "∞" ? 2147483647 : Number(item.endNum),
      insertLeft: item.insertLeft ? 1 : 0,
      startAmount: Number(item.startAmount) * 100,
      quoteEachPiece: Number(item.quoteEachPiece) * 100,
      productCodeList: item.product.map((i) => i.finishedProductCode),
      commonD: Number(item.commonD) * 1000,
    };
  });

  if (route.name === "AppendRoyaltyStrategy") {
    const res = await CommissionAPI.saveDesignPlan(body);
    if (res.code === 200) {
      isSubmit.value = true;
      ElMessage.success("新增成功");
      useSubmit({ to: "RoyaltyStrategyList" });
    }
  } else {
    const res = await CommissionAPI.updateDesignPlan(body);
    if (res.code === 200) {
      isSubmit.value = true;
      ElMessage.success("编辑成功");
      useSubmit({ to: "RoyaltyStrategyList" });
    }
  }
};
const init = async () => {
  if (route.query.code) {
    const res = await CommissionAPI.getPlan({ id: Number(route.query.code) });
    res.data.designCommissionCode = res.data.designCommissionCode.substring(3);
    res.data.quoteList.forEach((item) => {
      if (item.productInfoMap) {
        let arr = Object.keys(item.productInfoMap);
        arr= arr.filter((i)=> item.productInfoMap[i])
        item.product = arr.map((item2) => {
          
          return {
            code: item2,
            finishedProductCode: item2,
            finishedProductName: item.productInfoMap[item2],
          };
        });
      }
    });
    let arr = Object.keys(res.data.shopRelMap);
    res.data.shopRelList = arr.map((item) => {
      return {
        id: item,
        shopName: res.data.shopRelMap[item],
      };
    });
    Object.assign(queryForm, res.data);

    detail.value = res.data;
  }
  if (route.name === "AppendRoyaltyStrategy" && localStorage.getItem("royaltyStrategy")) {
    loadSetupDialog.value = true;
  }
};

init();
const saveData = () => {
  const body = {
    ...queryForm,
    quoteList: tableData.value,
  };

  localStorage.setItem("royaltyStrategy", JSON.stringify(body));
  ElMessage.success("保存成功");
};
const loadSetup = () => {
  let data = JSON.parse(localStorage.getItem("royaltyStrategy"));
  Object.assign(queryForm, data);
  tableData2.value = data.quoteList;
};
const removeSetup = () => {
  localStorage.removeItem("royaltyStrategy");
};

useBottomBar((h) => {
  return route.name === "DetailRoyaltyStrategy"
    ? null
    : h("div", {}, [
        h(
          ElButton,

          {
            type: "primary",
            loading: submitLoading.value,
            onClick() {
              save();
            },
          },
          { default: () => "提交" }
        ),
        h(
          ElButton,
          {
            onClick() {
              saveData();
            },
          },
          { default: () => "保存" }
        ),
      ]);
});
const isSubmit = ref(false);
const isCopyValue = ref(route.query.code);
onActivated(() => {
  if (isCopyValue.value !== route.query.code) {
    isCopyValue.value = route.query.code;
    init();
  } else {
    if (isSubmit.value) {
      init();
    }
  }
});
</script>
