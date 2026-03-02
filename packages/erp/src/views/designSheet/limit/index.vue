<template>
  <div class="app-container">
    <el-row justify="center">
      <el-col :span="18">
        <div class="flex">
          <router-link
            to="/design/strategy/limit/limitList"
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
          :label-width="120"
          :rules="rules"
          :model="queryForm"
          label-position="right"
        >
          <el-row justify="space-between">
            <el-col :span="11">
              <el-form-item label="名称" prop="strategyLimitName">
                <el-input
                  ref="formRefName"
                  v-model="queryForm.strategyLimitName"
                  autofocus
                  maxlength="28"
                  show-word-limit
                  placeholder="请输入名称"
                  :disabled="onlyready"
                />
              </el-form-item>
              <el-form-item label="排序" prop="sortNo">
                <el-input v-model="queryForm.sortNo" :disabled="onlyready" />
              </el-form-item>
              <el-form-item
                label="起始金额"
                prop="startPrice"
                v-if="queryForm.strategyLimitType == 1"
              >
                <el-input
                  v-model="queryForm.startPrice"
                  :disabled="onlyready"
                  placeholder="请输入起始金额"
                  @input="
                    (val) => {
                      queryForm.startPrice = onlyNumber(val);
                    }
                  "
                />
              </el-form-item>
              <el-form-item
                label="稿件类型"
                prop="fileTypeList"
                v-if="queryForm.strategyLimitType == 2"
              >
                <el-select
                  v-model="queryForm.fileTypeList"
                  multiple
                  placeholder="请选择稿件类型"
                  :disabled="onlyready"
                >
                  <el-option
                    v-for="item in typeList"
                    :key="item.code"
                    :label="item.description"
                    :value="item.code"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="适用产品" v-if="queryForm.strategyLimitType == 0">
                <div
                  :class="[
                    'flex min-h-[35px] items-center py-1 border border-solid rounded border-gray-200 w-full px-2 flex-wrap',
                    onlyready ? 'bg-[#f5f7fa] cursor-no-drop' : '',
                  ]"
                >
                  <el-tooltip
                    class="box-item"
                    effect="light"
                    trigger="click"
                    placement="bottom"
                    v-for="(item, index) in cateProduct"
                  >
                    <el-badge
                      :value="`${item.products.length}/${item.productList.length}`"
                      class="item"
                      :offset="[-30, 0]"
                    >
                      <el-tag
                        :closable="!onlyready"
                        class="mr-4 mb-1 cursor-pointer"
                        @close="delCate(index)"
                      >
                        {{ item.cateName }}
                      </el-tag>
                    </el-badge>
                    <template #content>
                      <el-scrollbar max-height="500px">
                        <div class="max-w-[1000px] grid grid-cols-4 gap-2">
                          <el-checkbox
                            v-for="product in item.productList"
                            :label="product.finishedProductName"
                            @change="
                              (val) => {
                                changeProduct(val, index, product);
                              }
                            "
                            :checked="
                              item.products.find(
                                (i) =>
                                  i.finishedProductCode == product.finishedProductCode
                              )
                            "
                          ></el-checkbox>
                        </div>
                      </el-scrollbar>
                    </template>
                  </el-tooltip>
                  <el-button
                    size="small"
                    type="primary"
                    @click="dialogOpen = true"
                    v-if="!onlyready && cateProduct.length === 0"
                    >添加</el-button
                  >
                  <el-button
                    size="small"
                    type="primary"
                    @click="dialogOpen = true"
                    v-if="!onlyready && cateProduct.length"
                    >修改</el-button
                  >
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="11">
              <el-form-item label="类型" prop="strategyLimitType">
                <el-select
                  v-model="queryForm.strategyLimitType"
                  placeholder="请选择类型"
                  :disabled="onlyready"
                >
                  <el-option
                    v-for="item in typeList2"
                    :key="item.code"
                    :label="item.description"
                    :value="item.code"
                  />
                </el-select>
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
              <el-form-item
                label="结束金额"
                prop="endPrice"
                v-if="queryForm.strategyLimitType == 1"
              >
                <el-input
                  v-model="queryForm.endPrice"
                  :disabled="onlyready"
                  placeholder="请输入结束金额"
                  @input="
                    (val) => {
                      queryForm.endPrice = onlyNumber(val);
                    }
                  "
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-col>
    </el-row>
  </div>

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
  <SelectShop
    v-if="dialogOpen"
    :open="dialogOpen"
    :selection="tableData"
    @close="dialogOpen = false"
    @add-attribute="saveProduct"
  ></SelectShop>
</template>
<script setup lang="jsx">
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { useBottomBar } from "@qiyin/hooks";
import { afterSubmit } from "@/hooks";
import { EnumAPI, StrategyAPI, RequestAPI } from "@api/index";
import { pinyin } from "pinyin-pro";
import SelectShop from "../royaltyStrategy/components/selectShop";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
const route = useRoute();
const router = useRouter();
const dialogOpen = ref(false);
const tableData = ref([]);
const selection = ref([]);
const formRef = ref();
const onlyready = computed(() => route.name === "LimitDetail");
const submitLoading = ref(false);
const useSubmit = afterSubmit();
const loadSetupDialog = ref(false);
const typeList = ref([]);
const typeList2 = ref([]);
const cateList = ref([]);
const productList = ref([]);
const cateProduct = ref([]);
const queryForm = reactive({
  strategyLimitName: "",
  strategyLimitType: 0,
  productList: "",
  startPrice: "",
  endPrice: "",
  fileTypeList: "",
  curStatus: 0,
  sortNo: 0,
});
const rules = reactive({
  strategyLimitName: [
    {
      message: "缺少名称",
      trigger: "blur",
      required: true,
    },
  ],
  strategyLimitType: [
    {
      message: "缺少类型",
      trigger: "blur",
      required: true,
    },
  ],
  startPrice: [
    {
      message: "缺少起始金额",
      trigger: "blur",
      required: true,
    },
  ],
  endPrice: [
    {
      message: "缺少结束金额",
      trigger: "blur",
      required: true,
    },
  ],
  fileTypeList: [
    {
      message: "缺少稿件类型",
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

const save = async () => {
  const valid = await formRef.value.validate();
  if (!valid) return false;
  const body = {
    ...queryForm,
  };
  if (queryForm.strategyLimitType == 0) {
    if (tableData.value.length === 0) return ElMessage.error("产品不能为空");
    body.productList = tableData.value.map((i) => i.finishedProductCode).join(",");
    body.fileTypeList = "";
  }
  if (queryForm.strategyLimitType == 1) {
    body.startPrice = Number(queryForm.startPrice) * 100;
    body.endPrice = Number(queryForm.endPrice) * 100;
    body.fileTypeList = "";
  }
  if (queryForm.strategyLimitType == 2) {
    body.fileTypeList = queryForm.fileTypeList.join(",");
  }
  if (route.name === "AppendLimit") {
    delete body.strategyLimitId;
    const res = await StrategyAPI.saveErpDesignStrategyLimit(body);
    if (res.code === 200) {
      isSubmit.value = true;
      ElMessage.success("新增成功");
      useSubmit({ to: "LimitList" });
    }
  } else {
    const res = await StrategyAPI.updateErpDesignStrategyLimit(body);
    if (res.code === 200) {
      isSubmit.value = true;
      ElMessage.success("编辑成功");
      useSubmit({ to: "LimitList" });
    }
  }
};
const init = async () => {
  await getCate();
  await getProductList();
  if (route.query.code) {
    const res = await StrategyAPI.getErpDesignStrategyLimitDetail({
      id: route.query.code,
    });
    if (res.data.strategyLimitType == 0) {
      queryForm.fileTypeList = [];

      queryForm.startPrice = "";
      queryForm.endPrice = "";
      let arr = res.data.productList.split(",");
      tableData.value = arr.map((item) => {
        return productList.value.find((i) => i.finishedProductCode == item);
      });
      cateProduct.value = changeCate(tableData.value);
    }

    Object.assign(queryForm, res.data);
    if (queryForm.strategyLimitType == 1) {
      queryForm.startPrice = queryForm.startPrice / 100;
      queryForm.endPrice = queryForm.endPrice / 100;
      tableData.value = [];
      queryForm.fileTypeList = [];
    }
    if (queryForm.strategyLimitType == 2) {
      queryForm.fileTypeList = queryForm.fileTypeList.split(",").map((i) => Number(i));
      tableData.value = [];
      queryForm.startPrice = "";
      queryForm.endPrice = "";
    }
  }
  if (route.name === "AppendLimit" && localStorage.getItem("StrategyLimit")) {
    loadSetupDialog.value = true;
  }
};

const saveData = () => {
  const body = {
    ...queryForm,
    productList: tableData.value,
  };

  localStorage.setItem("StrategyLimit", JSON.stringify(body));
  ElMessage.success("保存成功");
};
const loadSetup = () => {
  let data = JSON.parse(localStorage.getItem("StrategyLimit"));
  tableData.value = data.productList;
  Object.assign(queryForm, data);
};
const removeSetup = () => {
  localStorage.removeItem("StrategyLimit");
};

const findRootCate = (code) => {
  const find = (currentCode) => {
    // 深度优先搜索查找当前分类
    const findCate = (list, code) => {
      for (const cate of list) {
        if (cate.cateProductCode === code) {
          return cate;
        }
        if (cate.children && cate.children.length > 0) {
          const found = findCate(cate.children, code);
          if (found) return found;
        }
      }
      return null;
    };

    // 查找当前分类
    const currentCate = findCate(cateList.value, currentCode);
    if (!currentCate) return null;

    // 如果当前分类没有父分类，返回当前分类
    if (currentCate.parentCateCode === "") {
      return currentCate;
    }

    // 递归查找父分类
    const parentCate = findCate(cateList.value, currentCate.parentCateCode);

    // 如果父分类存在，继续递归查找
    if (parentCate) {
      return find(parentCate.cateProductCode);
    }

    // 如果父分类不存在，返回当前分类
    return currentCate;
  };
  return find(code);
};

const saveProduct = (val) => {
  cateProduct.value = changeCate(val);
  console.log(cateProduct.value, 11);
  tableData.value = val;
  dialogOpen.value = false;
};
const changeCate = (val) => {
  const categoryArr = val.reduce((acc, item) => {
    const cateCode = item.productCateCode;

    const rootCateCode = findRootCate(cateCode);
    console.log(acc, 88);
    const existingIndex = acc.findIndex((group) => group.cateCode === rootCateCode);
    if (existingIndex === -1) {
      acc.push({
        cateCode: rootCateCode,
        cateName: rootCateCode.cateName,
        products: [item],
      });
    } else {
      acc[existingIndex].products.push(item);
    }
    return acc;
  }, []);
  categoryArr.forEach(async (item) => {
    if (!item.productList) {
      let arr = getChildrenCateCodes(item.cateCode.cateProductCode);
      let array = [];

      productList.value.forEach((product) => {
        let index = arr.findIndex((i) => i == product.productCateCode);
        if (index != -1) {
          array.push(product);
        }
      });
      item.productList = array;
    }
  });
  return categoryArr;
};
const getChildrenCateCodes = (cateProductCode) => {
  const result = [];
  const findChildren = (node) => {
    result.push(node.cateProductCode);
    node.children.forEach((child) => {
      findChildren(child);
    });
  };
  cateList.value.forEach((node) => {
    if (node.cateProductCode === cateProductCode) {
      findChildren(node);
    }
  });
  return result;
};

const getCate = async () => {
  const res = await RequestAPI.getProductCategory({});
  const tree = arrayToTree(res.data, "cateProductCode");
  addPropertyToTree(tree, "cateName", "cateProductCode");
  cateList.value = tree;
  console.log(cateList.value, 444);
};
const getProductList = async () => {
  const res = await RequestAPI.getProductList({
    category: [],
    code: "",
    conditions: "",
    page: 1,
    pageSize: 9999,
    type: "GC-FP-TY-FULL",
  });
  if (res.code === 200) {
    productList.value = res.data.records;
  }
};
const delProduct = (val, index) => {
  if (onlyready.value) return;
  tableData.value = tableData.value.filter(
    (i) => i.finishedProductCode !== val.finishedProductCode
  );
  cateProduct.value[index].products = cateProduct.value[index].products.filter(
    (i) => i.finishedProductCode !== val.finishedProductCode
  );
};
const delList = () => {
  const codes = selection.value.map((item) => item.finishedProductCode);
  tableData.value = tableData.value.filter(
    (item) => !codes.includes(item.finishedProductCode)
  );
  selection.value = [];
  ElMessage.success("删除成功");
};
const handleSelectionChange = (val) => {
  selection.value = val;
};
const getTypeList = async () => {
  const res = await EnumAPI.getEnumValues({ name: "DesignFileTypeEnums" });
  typeList.value = res;
};
const getTypeList2 = async () => {
  const res = await EnumAPI.getEnumValues({ name: "ErpDesignLimitTypeEnums" });
  typeList2.value = res;
};
const onlyNumber = (val) => {
  if (typeof val !== "string") val = String(val);
  return val.replace(/\D/g, "");
};
const delCate = (i) => {
  cateProduct.value[i].products.forEach((item) => {
    tableData.value = tableData.value.filter(
      (i) => i.finishedProductCode !== item.finishedProductCode
    );
  });
  cateProduct.value.splice(i, 1);
};
const changeProduct = (val, i, product) => {
  if (val) {
    tableData.value.push(product);
    cateProduct.value[i].products.push(product);
  } else {
    tableData.value = tableData.value.filter(
      (i) => i.finishedProductCode != product.finishedProductCode
    );
    cateProduct.value[i].products = cateProduct.value[i].products.filter(
      (i) => i.finishedProductCode != product.finishedProductCode
    );
  }
};
useBottomBar((h) => {
  return route.name == "LimitDetail"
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
init();
getTypeList();
getTypeList2();
</script>
