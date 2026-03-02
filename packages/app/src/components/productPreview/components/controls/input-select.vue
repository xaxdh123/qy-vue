<template>
  <input-wrapper
    v-slot="{ focus, blur }"
    :title="!!value ? `${props.label}${props.multiple ? '-多选' : ''}` : ''"
    :show="!!value"
  >
    <el-select
      v-model="value"
      :placeholder="props.label"
      class="w-full"
      :disabled="props.disabled2"
      v-bind="attrs"
      :multiple="props.multiple"
      @focus="focus"
      @blur="blur"
      @change="handleChange"
    >
      <el-option
        v-for="item in props.options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
        :disabled="item.disabled"
      />
    </el-select>
  </input-wrapper>
</template>

<script setup>
import { nextTick } from "vue";
import inputWrapper from "./input-wrapper";

const props = defineProps({
  label: {
    type: String,
    default: "",
  },
  value: {
    type: [String, Number],
    default: "",
  },
  options: {
    type: Array,
    default: () => [],
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  disabled2: {
    type: Boolean,
    default: false,
  },
});

const value = ref(props.multiple ? props.value.split(",").filter(Boolean) : props.value);

const emit = defineEmits(["change"]);

const attrs = useAttrs();

function handleChange(val) {
  const emitData = Array.isArray(val) ? val : [val];
  console.log(emitData);
  emit("change", emitData);
}

// 设置默认值
if (!props.disabled && props.value) {
  handleChange(value.value);
}

defineExpose({
  setValue,
});

function setValue(val) {
  value.value = val;
  handleChange(val);
}
</script>
