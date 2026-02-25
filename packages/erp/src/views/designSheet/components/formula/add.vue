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
    <el-form label-width="80" :model="form" :rules="rules">
      <el-form-item label="选择货品" prop="product">
        <div
          class="flex min-h-[35px] items-center py-1 border border-solid rounded border-gray-200 w-full px-2 flex-wrap"
        >
          <el-tag class="mr-1" @close="product = null" v-if="form.product">
            {{ form.product.product.finishedProductName }}
          </el-tag>
          <el-button size="small" type="primary" @click="dialogOpen = true">{{
            form.product ? "修改" : "添加"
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
    </el-form>
    <SelectGood
      v-if="dialogOpen"
      :open="dialogOpen"
      :defaultCodes="form.product ? [form.product.code] : []"
      @close="dialogOpen = false"
      @add="saveProduct"
    ></SelectGood>
  </qy-dialog>
</template>
<script setup>
import { cloneDeep } from "lodash-es";
import SelectGood from "@/components/SelectGood";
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
});

const dialogOpen = ref(false);

function setChecked(item) {
  if (!item.children) return;
  for (const i of item.children) {
    i.checked = [];
    i.indeterminate = false;
    i.parent = item;
    setChecked(i);
  }
  return item;
}

const initState = {
  product: null,
  left: true,
  range: [0, "∞"],
  start: "",
  per: "",
  fromQuoteStartNum: 0,
};

const prev = ref(null);
const next = ref(null);
const popoverOpen = ref(false);
const form = reactive({ ...initState });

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

const rules = reactive({
  range: [{ validator: rangeValidator, trigger: ["blur", "change"] }],
});

function handleClosed() {
  emit("close");
}

function submit() {
  form.fromQuoteStartNum = form.left ? form.range[1] : form.range[0];
  const formData = {
    ...form,
  };
  emit("submit", formData);
}

watch(
  () => props.open,
  () => {
    console.log(props.addParams);
    if (props.addParams.new) {
      Object.assign(form, {
        ...initState,
      });
      return;
    }
    const formula = props.addParams.row.formula[props.addParams.index];

    form.product = props.addParams.row.product;
    form.start = formula.startAmount;
    form.per = formula.quoteEachPiece;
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
  form.product = val[0];
  dialogOpen.value = false;
};
</script>
