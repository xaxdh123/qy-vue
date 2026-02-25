<template>
  <qy-dialog
    :model-value="props.open"
    @confirm="submit"
    @cancel="handleClosed"
    width="500px"
    title="新增重量计费"
    destroy-on-close
    draggable
    @closed="handleClosed"
  >
    <el-form label-width="90" :model="form" :rules="rules" ref="formRef">
      <el-form-item label="选择区域" prop="region">
        <div
          class="w-full flex min-h-[40px] items-center border border-solid border-gray-300 rounded px-1"
        >
          <div v-if="form.region && !form.default" class="mr-2">
            <el-badge
              :value="`${getRegionChildrenLength(
                province.checked,
                (r) => r.checked
              )}/${getRegionChildrenLength(province.children, (r) => r.children)}`"
              class="mr-2"
              v-for="province in form.region.checked"
            >
              <el-tag>{{ province.label }}</el-tag>
            </el-badge>
          </div>
          <div v-else-if="form.default">默认</div>
          <el-popover
            :visible="popoverOpen"
            title="选择区域"
            trigger="click"
            :width="1100"
            v-if="
              !props.addParams.row ||
              (props.addParams.row && !props.addParams.row.default)
            "
          >
            <template #reference>
              <el-button text type="primary" size="small" @click="popoverOpen = true"
                >添加区域</el-button
              >
            </template>
            <div>
              <div class="flex flex-wrap">
                <checkbox :item="form.region" />
              </div>
              <div class="text-right">
                <el-button size="small" type="primary" @click="confirmRegion"
                  >确认</el-button
                >
              </div>
            </div>
          </el-popover>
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
      <el-form-item label="起步费" prop="start">
        <div class="flex">
          <el-input class="w-24" v-model="form.start" />
          <span class="ml-2">元</span>
        </div>
      </el-form-item>
      <el-form-item label="单价(千克)" prop="per">
        <div class="flex">
          <el-input v-model="form.per" />
          <span class="ml-2">元</span>
        </div>
      </el-form-item>
    </el-form>
  </qy-dialog>
</template>
<script setup>
import { regionData } from "element-china-area-data";
import { cloneDeep } from "lodash-es";
import checkbox from "./checkbox";

const emit = defineEmits(["close", "submit"]);
const { isEdit, isDetail, detail } = inject("pageState");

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
const formRef = ref();
const rules = reactive({
  start: [
    {
      required: true,
      message: "缺少起始金额",
      trigger: "blur",
    },
  ],
  per: [
    {
      required: true,
      message: "缺少单价",
      trigger: "blur",
    },
  ],

  range: [
    {
      required: true,
      message: "缺少区间",
      trigger: "blur",
    },
  ],
});
function getRegionChildrenLength(region, fn, length = 0) {
  for (const r of region) {
    const list = fn(r);
    if (!list?.length) length += 1;
    else length = getRegionChildrenLength(list, fn, length);
  }
  return length;
}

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
  region: props.addParams.row
    ? cloneDeep(props.addParams.row.region)
    : setChecked({
        checked: [],
        indeterminate: false,
        children: cloneDeep(regionData),
      }),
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

// const rules = reactive({
//   range: [{ validator: rangeValidator, trigger: ["blur", "change"] }],
// });

function handleClosed() {
  emit("close");
}

function confirmRegion() {
  popoverOpen.value = false;
}

async function submit() {
  const validate = await formRef.value.validate();
  if (!validate) return;
  form.fromQuoteStartNum = form.left ? form.range[1] : form.range[0];
  const formData = {
    ...form,
    region: cloneDeep(form.region),
  };
  emit("submit", formData);
}

watch(
  () => props.open,
  () => {
    console.log(props.addParams, 111);
    if (props.addParams.new) {
      Object.assign(form, {
        ...initState,
        region: props.addParams.row
          ? cloneDeep(props.addParams.row.region)
          : setChecked({
              checked: [],
              indeterminate: false,
              children: cloneDeep(regionData),
            }),
      });
      return;
    }
    const formula = props.addParams.row.formula[props.addParams.index];

    form.region = cloneDeep(props.addParams.row.region);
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
</script>
