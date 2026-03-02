<template>
  <input-wrapper v-slot="{ focus, blur }" :title="props.label" :show="value !== ''">
    <el-input
      v-model="value"
      :formatter="formatValue"
      :parser="parseValue"
      :placeholder="props.label"
      :disabled="props.disabled2"
      v-bind="$attrs"
      @input="handleChange"
      @focus="focus"
      @blur="blur"
      ref="input"
    >
      <template v-if="props.suffix" #suffix>
        <div>
          {{ props.suffix }}
        </div>
      </template>
    </el-input>
  </input-wrapper>
</template>

<script setup>
import format from "number-format.js";
import inputWrapper from "./input-wrapper";
import { nextTick } from "vue";

const props = defineProps({
  label: {
    type: String,
    default: "",
  },
  suffix: {
    type: String,
    default: "",
  },
  value: {
    type: [String, Number],
    default: "",
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  disabled2: {
    type: Boolean,
    default: false,
  },
  num: {
    type: Number,
    default: 10,
  },
  max: {
    type: Number,
    default: 0,
  },
  min: {
    type: Number,
    default: 0,
  },
});
const input = ref(null);
const value = ref(+props.value || 0);
value.value = formatValue(value.value);

const emit = defineEmits(["change"]);

function formatValue(val) {
  if (!val) return val;
  return format("#,##0.", val);
}

function parseValue(val) {
  val = `${val}`;
  return Number(val.replace(/,/g, ""));
}

function handleChange(val) {
  val = parseValue(val);
  if (props.label == "数量") {
    if (val < props.min) {
      value.value = props.min;
    } else if (val > props.max) {
      value.value = props.max;
    } else {
      emit("change", val);
    }
  } else {
    emit("change", val);
  }
}

defineExpose({
  setValue,
});

function setValue(val) {
  value.value = format("#,##0.", val);
  handleChange(val);
}
watch(
  () => props.num,
  () => {
    if (props.label == "数量") {
      value.value = props.num;
    }
  }
);
nextTick(() => {
  if (props.label == "数量") {
    input.value.max = props.max;
    input.value.min = props.min;
    if (Number(props.min) > props.value || Number(props.max) < props.value) {
      value.value = props.min;
    }
  }
});
</script>
