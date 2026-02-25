<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <div class="flex">
          <router-link
            to="/design/strategy/strategyList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{ route.meta.title }}
            </h2>
          </router-link>
        </div>

        <el-form
          ref="formRef"
          :label-width="150"
          :rules="rules"
          :model="queryForm"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="11">
              <el-form-item label="名称" prop="designStrategyName">
                <el-input
                  ref="formRefName"
                  v-model="queryForm.designStrategyName"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  placeholder="请输入名称"
                  :disabled="onlyready"
                />
              </el-form-item>
              <el-form-item label="最大待设计单数权重" prop="maxWaitNumScore">
                <el-input
                  v-model="queryForm.maxWaitNumScore"
                  placeholder="请输入最大待设计单数的权重"
                  :disabled="onlyready"
                  @input="
                    (val) => {
                      queryForm.maxWaitNumScore = onlyNumber(val);
                    }
                  "
                />
              </el-form-item>
         

              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="queryForm.sortNo" :disabled="onlyready" />
              </el-form-item>
              <el-form-item label="适用店铺" prop="shopList">
                <div
                  :class="[
                    'flex min-h-[35px] items-center py-1 border border-solid rounded border-gray-200 w-full px-2 flex-wrap',
                    route.name === 'DetailRoyaltyStrategy'
                      ? 'bg-[#f5f7fa] cursor-no-drop'
                      : '',
                  ]"
                >
                  <el-tag
                    v-for="item in queryForm.shopList"
                    :closable="route.name !== 'DetailStrategy'"
                    class="mr-1 mb-1"
                    @close="delDept(item)"
                  >
                    {{ item.shopName }}
                  </el-tag>
                  <el-button
                    size="small"
                    type="primary"
                    class="mb-1"
                    @click="dialogOpen3 = true"
                    v-if="!onlyready"
                    >添加</el-button
                  >
                
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="11">
              <el-form-item label="最多可设计单数权重" prop="maxDesignNumScore">
                <el-input
                  v-model="queryForm.maxDesignNumScore"
                  placeholder="请输入最多可设计单数权重"
                  :disabled="onlyready"
                  @input="
                    (val) => {
                      queryForm.maxDesignNumScore = onlyNumber(val);
                    }
                  "
                />
              </el-form-item>
              <el-form-item label="业务能力权重" prop="abilityScore">
                <el-input
                  v-model="queryForm.abilityScore"
                  placeholder="请输入业务能力权重"
                  :disabled="onlyready"
                  @input="
                    (val) => {
                      queryForm.abilityScore = onlyNumber(val);
                    }
                  "
                />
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
      <div class="flex justify-end">
        <el-button type="primary" @click="dialogOpen = true" :disabled="onlyready"
          >新增</el-button
        >
        <el-button
          type="danger"
          @click="delList"
          :disabled="onlyready || selection.length == 0"
          >批量删除</el-button
        >
      </div>
      <el-table
        ref="multipleTableRef"
        :data="tableData"
        style="width: 100%; margin-top: 20px"
        height="400px"
        @selection-change="handleSelectionChange"
        :border="true"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="设计师Id" property="designerId" />

        <el-table-column label="设计师名称" property="nickName" />
        <el-table-column label="最多可设计单数" property="maxDesignNum">
          <template #default="{ row }">
            <div>
              <div v-if="!row.flag">{{ row.maxDesignNum }}</div>
              <el-input
                v-model="row.num1"
                v-else
                @input="
                  (val) => {
                    row.num1 = onlyNumber(val);
                  }
                "
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="最大待设计单数" property="maxWaitNum">
          <template #default="{ row }">
            <div>
              <div v-if="!row.flag">{{ row.maxWaitNum }}</div>
              <el-input
                v-model="row.num2"
                v-else
                @input="
                  (val) => {
                    row.num2 = onlyNumber(val);
                  }
                "
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="能力分值" property="designerScore">
          <template #default="{ row }">
            <div>
              <div v-if="!row.flag">{{ row.designerScore }}</div>
              <el-input
                v-model="row.num3"
                v-else
                @input="
                  (val) => {
                    row.num3 = onlyNumber(val);
                  }
                "
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="限制条件列表" property="strategyLimitList" width="350px">
          <template #default="{ row, $index }">
            <div class="flex flex-wrap gap-2 my-2 items-center">
              <el-tag
                v-for="item in row.strategyLimitList"
                closable
                @close="removeLimit(row, item.strategyLimitId)"
                :key="item.strategyLimitId"
                >{{ item.strategyLimitName }}</el-tag
              >
              <!-- <el-button
                v-show="!row.flag"
                type="primary"
                size="small"
                :disabled="onlyready"
                @click="showSelect(row, $index)"
                >选择</el-button
              > -->
              <el-button
               v-show="!row.flag&&row.strategyLimitList.length"
                    size="small"
                    type="primary"
                    class="mb-1"
                    @click="copyLimit(row, $index)"
                    v-if="!onlyready"
                    >复制</el-button
                  >
              <el-select
                v-show="row.flag"
                :ref="(el) => (selectRefs[$index] = el)"
                v-model="row.strategyLimitList"
                placeholder="请选择限制条件"
                filterable
                value-key="strategyLimitId"
                size="small"
                placement="bottom"
                style="width: 240px !important"
                multiple
                collapse-tags
                remote
                :remote-method="
                  (val) => {
                    setSelection(val,row,$index)
                    getStrategyLimit(val, row.strategyLimitList);
                  }
                "
                
              >
                <el-option
                  v-for="item in strategyLimit"
                  :key="item.strategyLimitId"
                  :label="item.strategyLimitName"
                  :value="item"
                />
              </el-select>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="{ row, $index }">
            <div v-if="!row.flag">
              <span
                class="text-blue-500 cursor-pointer mr-2"
                @click="editTable(row, $index)"
                >编辑</span
              >

              <span @click="del(row, $index)" class="cursor-pointer mr-2 text-red-500"
                >删除</span
              >
            </div>
            <div v-else>
              <span
                @click="saveTable(row, $index)"
                class="cursor-pointer mr-2 text-blue-500"
                >确定</span
              ><span @click="cancel(row, $index)" class="cursor-pointer mr-2 text-red-500"
                >取消</span
              >
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-col></el-row
  >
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
  <SelectShops
    v-if="dialogOpen3"
    :open="dialogOpen3"
    :defaultCodes="queryForm.shopList"
    selection="multi"
    @close="dialogOpen3 = false"
    @save="saveDept"
  ></SelectShops>
  <SelectLimit
    v-if="dialogOpen2"
    :open="dialogOpen2"
    :selected="editData ? editData.strategyLimitList : []"
    selection="multi"
    @close="dialogOpen2 = false"
    @save="savetLimit"
  ></SelectLimit>
  <SelectUser
    v-if="dialogOpen"
    :open="dialogOpen"
    :data="tableData"
    :single="false"
    @close="dialogOpen = false"
    @save="saveUser"
  ></SelectUser>
</template>
<script setup lang="jsx">
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { useBottomBar } from "@qiyin/hooks";
import { afterSubmit } from "@/hooks";
import { DesignAPI, GlobalAPI, StrategyAPI } from "@api/index";
import SelectShops from "@/components/selectShops";
import SelectUser from "@/components/SelectDesigner"
import SelectLimit from "./components/selectLimit.vue";
import to from "await-to-js";
import { copy } from "@qiyin/utils";
const route = useRoute();
const router = useRouter();
const dialogOpen = ref(false);
const dialogOpen2 = ref(false);
const dialogOpen3 = ref(false);
const tableData = ref([]);
const selection = ref([]);
const formRef = ref();
const onlyready = computed(() => route.name === "DetailStrategy");
const submitLoading = ref(false);
const useSubmit = afterSubmit();
const loadSetupDialog = ref(false);
const tableData2 = ref();
const editData = ref();
const defaultValue = ref([]);
const strategyLimit = ref([]);
const selectRefs = ref([]);
const multipleTableRef = ref();
const queryForm = reactive({
  designStrategyName: "",
  curStatus: 0,
  sortNo: 0,
  isDel: 0,
  shopList: [],
  maxDesignNumScore: "",
  maxWaitNumScore: "",
  abilityScore: "",
  limitRelList: [],
});
const rules = reactive({
  designStrategyName: [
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
  maxDesignNumScore: [
    {
      message: "缺少最多可设计单数权重",
      trigger: "blur",
      required: true,
    },
  ],
  maxWaitNumScore: [
    {
      message: "缺少最大待设计单数权重",
      trigger: "blur",
      required: true,
    },
  ],
  abilityScore: [
    {
      message: "缺少业务能力权重",
      trigger: "blur",
      required: true,
    },
  ],
});

const saveDept = (val) => {
  queryForm.shopList = val;
  dialogOpen3.value = false;
};
const delDept = (val) => {
  queryForm.shopList = queryForm.shopList.filter((i) => i.id !== val.id);
};
const save = async () => {
  if (queryForm.shopList.length == 0) return ElMessage.error("请选择店铺");
  if (tableData.value.length == 0) return ElMessage.error("请选择设计师");
  const valid = await formRef.value.validate();
  if (!valid) return false;
  const body = {
    ...queryForm,
    shopList: queryForm.shopList.map((i) => i.id).join(","),
  };
  body.limitRelList = JSON.parse(JSON.stringify(tableData.value));
  body.limitRelList.forEach((item) => {
    item.strategyLimitList = item.strategyLimitList
      .map((i) => i.strategyLimitId)
      .join(",");
  });
  if (route.name === "AppendStrategy") {
    delete body.designStrategyId;
    body.limitRelList.forEach((item) => {
      delete item.designStrategyId;
      delete item.id;
    });
    const res = await DesignAPI.saveErpDesignStrategy(body);
    if (res.code === 200) {
      isSubmit.value = true;
      ElMessage.success("新增成功");
      useSubmit({ to: "StrategyList" });
    }
  } else {
    const res = await DesignAPI.updateErpDesignStrategy(body);
    if (res.code === 200) {
      isSubmit.value = true;
      ElMessage.success("编辑成功");
      useSubmit({ to: "StrategyList" });
    }
  }
};
const init = async () => {
  if (route.query.code) {
    const res = await DesignAPI.getErpDesignStrategyDetail({ id: route.query.code });
    Object.assign(queryForm, res.data);
    if (res.data.shopNameMap) {
      let arr = Object.keys(res.data.shopNameMap);
      queryForm.shopList = arr.map((item) => {
        return {
          id: item,
          shopName: res.data.shopNameMap[item],
        };
      });
    }

    tableData.value = res.data.strategyLimitRelList.map((item) => {
      if (item.limitMap) {
        let arr = Object.keys(item.limitMap).map((key) => {
          return item.limitMap[key];
        });
        item.strategyLimitList = arr;
      } else {
        item.strategyLimitList = [];
      }

      item.nickName = item.designerName;
      item.userId = item.designerId;
      return item;
    });
  }
  if (route.name === "AppendStrategy" && localStorage.getItem("StrategyErp")) {
    loadSetupDialog.value = true;
  }
};

init();
const saveData = () => {
  const body = {
    ...queryForm,
    limitRelList: tableData.value,
  };

  localStorage.setItem("StrategyErp", JSON.stringify(body));
  ElMessage.success("保存成功");
};
const loadSetup = () => {
  let data = JSON.parse(localStorage.getItem("StrategyErp"));
  Object.assign(queryForm, data);
  tableData.value = data.limitRelList;
};
const removeSetup = () => {
  localStorage.removeItem("StrategyErp");
};
const saveUser = (val) => {
  let arr = [];
  val.forEach((item) => {
    let obj = {};
    let index = tableData.value.findIndex((i) => i.userId == item.userId);

    if (index == -1) {
      obj.maxDesignNum = defaultValue.value[0].globalValue ?? "";
      obj.maxWaitNum = defaultValue.value[1].globalValue ?? "";
      obj.designerScore = defaultValue.value[2].globalValue ?? "";
      obj.num1 = defaultValue.value[0].globalValue ?? "";
      obj.num2 = defaultValue.value[1].globalValue ?? "";
      obj.num3 = defaultValue.value[2].globalValue ?? "";
      obj.strategyLimitList = [];

      obj.designerId = item.userId;
      obj.userId = item.userId;
      obj.nickName = item.nickName;
      obj.designStrategyId = item.designStrategyId;
      obj.flag = true;
      obj.flag2 = true;
    } else {
      obj.maxDesignNum = tableData.value[index].maxDesignNum;
      obj.designerScore = tableData.value[index].designerScore;
      obj.strategyLimitList = tableData.value[index].strategyLimitList;
      obj.maxWaitNum = tableData.value[index].maxWaitNum;
      obj.designerId = item.userId;
      obj.userId = item.userId;
      obj.nickName = item.nickName;
      obj.designStrategyId = item.designStrategyId;
    }

    if (route.query.code) {
      obj.designStrategyId = route.query.code;
    }
    arr.push(obj);
  });

  tableData.value = arr;

  dialogOpen.value = false;
};
const editTable = (row, i) => {
  if (onlyready.value) return;
  row.flag = true;
  tableData.value[i].num1 = row.maxDesignNum;
  tableData.value[i].num2 = row.maxWaitNum;
  tableData.value[i].num3 = row.designerScore;
  row.flag2 = true;
};
const saveTable = (row, i) => {
  tableData.value[i].maxDesignNum = row.num1;
  tableData.value[i].maxWaitNum = row.num2;
  tableData.value[i].designerScore = row.num3;
  row.flag = false;
  row.flag2 = false;
};
const cancel = (row, i) => {
  row.flag = false;
  row.flag2 = false;
};
const savetLimit = (val) => {
  console.log(val);
  editData.value.strategyLimitList = val;
  dialogOpen2.value = false;
};
const openLimit = (val) => {
  editData.value = val;
  console.log(val);
  dialogOpen2.value = true;
};
const del = (row, i) => {
  if (onlyready.value) return;
  tableData.value.splice(i, 1);
};
const handleSelectionChange = (val) => {
  selection.value = val;
};
const delList = () => {
  selection.value.forEach((item) => {
    tableData.value = tableData.value.filter((i) => i.userId !== item.userId);
  });
};
// 只保留字符串中的数字，删除其他字符
const onlyNumber = (val) => {
  if (typeof val !== "string") val = String(val);
  return val.replace(/\D/g, "");
};
const getDefaultValue = async () => {
  const res = await GlobalAPI.getErpConfig({ num: 2 });
  defaultValue.value = res;
};
const getStrategyLimit = async (val = null, list = null) => {

  const body = {
    page: 1,
    pageSize: 100,
    conditions: val ? val.trim() : "",
  };
  const [err, res] = await to(StrategyAPI.getErpDesignStrategyLimitList(body));
  if (!err) {
    strategyLimit.value = res.data.records;
    if (list) {
      strategyLimit.value.push(...list);
      // 根据strategyLimitId去重
      const map = new Map();
      strategyLimit.value = strategyLimit.value.filter((item) => {
        if (!item || !item.strategyLimitId) return false;
        if (map.has(item.strategyLimitId)) {
          return false;
        } else {
          map.set(item.strategyLimitId, true);
          return true;
        }
      });
    }
  }
};
getStrategyLimit();
const removeLimit = (row, id) => {
  row.strategyLimitList = row.strategyLimitList.filter((i) => i.strategyLimitId != id);
};
const showSelect = async (row, i) => {
  row.flag2 = true;
  await nextTick();
  const select = selectRefs.value[i];
  select?.focus?.();
  select?.toggleMenu?.();
};
getDefaultValue();

useBottomBar((h) => {
  return route.name === "DetailStrategy"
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
const copyLimit = (row, i) => {
  copy(JSON.stringify(row.strategyLimitList));
  ElMessage.success("复制成功");
  
};
function setSelection(data,row,i) {
  if(!data) return
  function isJson(str) {
    try {
      JSON.parse(str);
      return true;
    } catch {
      return false;
    }
  }

  if (typeof data === 'string' && !isJson(data)) {
   
    return;
  }

  if (typeof data === 'string') {
    data = JSON.parse(data);
  }
  data= data.filter((item) => item.strategyLimitId)
  for (const item of data) {
    const index =  row.strategyLimitList.findIndex(
      (i) => i.strategyLimitId === item.strategyLimitId
    )
    if (index === -1) {
      row.strategyLimitList.push(item)
      
    }
  }
  selectRefs.value[i].blur?.();

 
}
</script>
