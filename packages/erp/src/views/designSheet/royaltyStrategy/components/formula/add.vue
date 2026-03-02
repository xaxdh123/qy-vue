<template>
  <qy-dialog
    :model-value="props.open"
    @confirm="submit"
    @cancel="handleClosed"
    width="500px"
    title="新增提成公式"
    destroy-on-close
    draggable
    @closed="handleClosed"
  >
    <el-form label-width="80" :model="form" :rules="rules" ref="formRef">
      <el-form-item label="选择产品" prop="product">
        <div
          class="flex min-h-[35px] items-center py-1 border border-solid rounded border-gray-200 w-full px-2 flex-wrap"
        >
          <!-- <el-tag
            class="mr-1 mb-1"
            @close="delProduct(item)"
            v-for="item in form.product"
          >
            {{ item?.finishedProductName }}
          </el-tag> -->
          <el-tooltip
            class="box-item"
            effect="light"
            trigger="click"
            placement="bottom"
            v-for="(item, index) in form.cateProduct"
          >
            <el-badge
              :value="`${item.products.length}/${item.productList.length}`"
              class="item"
              :offset="[-10, 0]"
            >
              <el-tag
                :closable="!onlyready"
                class="mr-3 mb-1 cursor-pointer"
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
                        (i) => i.finishedProductCode == product.finishedProductCode
                      )
                    "
                  ></el-checkbox>
                </div>
              </el-scrollbar>
            </template>
          </el-tooltip>
          <el-button size="small" type="primary" @click="dialogOpen = true">{{
            form.product.length ? "修改" : "添加"
          }}</el-button>
        </div>
      </el-form-item>
      <el-form-item label="左侧新增" prop="left">
        <el-switch
          :disabled="props.addParams.new"
          v-model="form.left"
          inline-prompt
          active-text="开"
          inactive-text="关"
        />
      </el-form-item>
      <el-form-item label="区间" prop="range">
        <div class="flex space-x-2">
          <el-input
            v-model="form.range[0]"
            :disabled="!props.addParams.update && (props.addParams.new || form.left)"
          ></el-input>
          <span>-</span>
          <el-input
            v-model="form.range[1]"
            :disabled="!props.addParams.update && (props.addParams.new || !form.left)"
          ></el-input>
        </div>
      </el-form-item>
      <el-form-item label="起始金额" prop="start">
        <div class="flex">
          <el-input class="w-24" v-model="form.start" />
          <span class="ml-2">元</span>
        </div>
      </el-form-item>
      <el-form-item label="单价(个)" prop="per">
        <div class="flex">
          <el-input v-model="form.per" />
          <span class="ml-2">元</span>
        </div>
      </el-form-item>
      <el-form-item label="递减值" prop="commonD">
        <div class="flex">
          <el-input v-model="form.commonD" />
        </div>
      </el-form-item>
    </el-form>
    <SelectShop
      v-if="dialogOpen"
      :open="dialogOpen"
      :selection="form.product"
      @close="dialogOpen = false"
      @add-attribute="saveProduct"
    ></SelectShop>
  </qy-dialog>
</template>
<script setup>
import { cloneDeep } from "lodash-es";
import SelectShop from "../selectShop";
import { arrayToTree, addPropertyToTree } from "@/utils/dataProcess";
import { RequestAPI } from "@api/index";
const emit = defineEmits(["close", "submit"]);

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  addParams: {
    type: Object,
    default: () => ({}),
  },
  data: {
    type: Array,
    default: () => [],
  },
  cateList: {
    type: Array,
    default:[],
  },
  productList: {
    type: Array,
    default: () => [],
  },
});
const rules = reactive({
  start: [
    {
      message: "缺少起始金额",
      trigger: "blur",
      required: true,
    },
  ],
  per: [
    {
      message: "缺少单价",
      trigger: "blur",
      required: true,
    },
  ],

  range: [
    {
      message: "缺少区间",
      trigger: "blur",
      required: true,
    },
  ],
});
const dialogOpen = ref(false);

const initState = {
  product: [],
  left: true,
  range: [0, "∞"],
  start: "",
  per: "",
  fromQuoteStartNum: 0,
  commonD: 0,
  cateProduct: [],
};

const prev = ref(null);
const next = ref(null);
const form = reactive({ ...initState });
const formRef = ref();


const resolveNum = (val) => (val === "∞" ? Infinity : +val);

const rangeValidator = (rule, value, callback) => {
  const formula = props.addParams.row.formula[props.addParams.index];
  const prev = props.addParams.row.formula[props.addParams.index - 1];
  const next = props.addParams.row.formula[props.addParams.index + 1];
  if (props.addParams.newRange) {
    if (form.left) {
      if (value[1] > resolveNum(formula.endNum) - 2)
        return callback(new Error(`结束区间必须小于${resolveNum(formula.endNum) - 2}`));

      callback();
    } else {
      if (value[0] < formula.startNum + 2)
        return callback(new Error(`开始区间必须大于${formula.startNum + 2}`));

      callback();
    }
  }
};

// const rules = reactive({
//   range: [{ validator: rangeValidator, trigger: ["blur", "change"] }],
// });

function handleClosed() {
  emit("close");
}

async function submit() {
  const valid = await formRef.value.validate();
  if (!valid) return false;
  form.fromQuoteStartNum = form.left ? form.range[1] : form.range[0];
  const formData = {
    ...form,
  };

  emit("submit", formData);
}

watch(
  () => props.open,
  () => {
    if (props.addParams.new) {
      Object.assign(form, {
        ...initState,
      });
      return;
    }
    const formula = props.addParams.row.formula[props.addParams.index];

    form.product = props.addParams.row.product;
    form.cateProduct = props.addParams.row.cateProduct;
    form.start = formula.startAmount;
    form.per = formula.quoteEachPiece;
    form.commonD = formula.commonD;
    form.left = true;
    form.range = [formula.startNum, formula.endNum];
    prev.value = props.addParams.row.formula[props.addParams.index - 1];
    next.value = props.addParams.row.formula[props.addParams.index + 1];
  }
);

watch(
  () => form.left,
  () => {
    if (!props.addParams) return;
    if (form.left) {
      form.range = [prev.value ? prev.value.endNum + 1 : 0, ""];
    } else {
      form.range = ["", next.value ? next.value.startNum - 1 : "∞"];
    }
  }
);
const saveProduct = (val) => {
  form.cateProduct = changeCate(val);
  form.product = val;
  dialogOpen.value = false;
};
const delProduct = (val) => {
  form.product = form.product.filter(
    (i) => i.finishedProductCode !== val.finishedProductCode
  );
};
const delCate = (i) => {
  form.cateProduct[i].products.forEach((item) => {
    form.product = form.product.filter(
      (i) => i.finishedProductCode !== item.finishedProductCode
    );
  });
  form.cateProduct.splice(i, 1);
};
const changeProduct = (val, i, product) => {
  if (val) {
    form.product.push(product);
    form.cateProduct[i].products.push(product);
  } else {
    form.product = form.product.filter(
      (i) => i.finishedProductCode != product.finishedProductCode
    );
    form.cateProduct[i].products = form.cateProduct[i].products.filter(
      (i) => i.finishedProductCode != product.finishedProductCode
    );
  }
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
    console.log(props.cateList,'props.cateList')
    // 查找当前分类
    const currentCate = findCate(props.cateList, currentCode);
    if (!currentCate) return null;

    // 如果当前分类没有父分类，返回当前分类
    if (currentCate.parentCateCode === "") {
      return currentCate;
    }

    // 递归查找父分类
    const parentCate = findCate(props.cateList, currentCate.parentCateCode);

    // 如果父分类存在，继续递归查找
    if (parentCate) {
      return find(parentCate.cateProductCode);
    }

    // 如果父分类不存在，返回当前分类
    return currentCate;
  };
  return find(code);
};

const changeCate = (val) => {
  const categoryArr = val.reduce((acc, item) => {
    const cateCode = item.productCateCode;
    console.log(cateCode,777)
    const rootCateCode = findRootCate(cateCode);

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

      props.productList.forEach((product) => {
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
  props.cateList.forEach((node) => {
    if (node.cateProductCode === cateProductCode) {
      findChildren(node);
    }
  });
  return result;
};

</script>
