<template>
  <div
    class="flex space-x-3 items-start sm:flex-col sm:space-x-0 sm:border sm:border-solid sm:border-blue-300 sm:rounded"
  >
    <div
      :class="[
        'py-[10px] px-[10px] rounded text-xs min-w-[80px] text-center sm:rounded-none sm:w-full sm:mb-2',
        props.craft.curStatus === -1
          ? 'bg-gray-100 text-gray-500'
          : `bg-blue-100 text-blue-400 
          sm:bg-blue-400 sm:text-white
          `,
      ]"
    >
      {{ props.craft.attrName }}
    </div>
    <craft-group>
      <craft-item
        v-for="limit in props.craft.basicAttributeLimitList"
        :key="limit.attrLimitDevelopValue"
        :label="limit.attrLimitDevelopValue"
        :is-multi="isMulti"
        :default-crafts="defaultCrafts"
        :select-crafts="currentSelectCrafts"
        :craft-detail="getCraftDetail(limit.attrLimitDevelopValue)"
        :radio-select="radio"
        :disabled2="disabled"
        :default-value="getDefaultValue(limit.attrLimitDevelopValue)"
        :disabled="props.craft.curStatus === -1"
        @radio-change="(val) => (radio = val)"
        @change="handleCraftChange"
      >
        {{ limit.attrLimitDisplayValue }}
      </craft-item>
    </craft-group>
  </div>
</template>

<script setup>
import { h } from "vue";
import craftItem from "./craft-item";

const props = defineProps({
  craft: {
    type: Object,
    default: () => ({}),
  },
  defaultValue: {
    type: Object,
    default: null,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["change"]);
const isMulti = computed(() => {
  return props.craft.attrIsMulti > 0;
});
const radio = ref(
  props.defaultValue?.select_craft_list?.[0]?.effect_craft_code ??
    props.craft.attrValueDefault
);
const craftItemsData = ref([]);
const checkList = computed(() =>
  craftItemsData.value.map((craft) => craft.effect_craft_code)
);
const currentSelectCrafts = computed(() =>
  isMulti.value ? checkList.value.map(getCraftDetail) : [checkList.value]
);

const defaultCrafts = computed(() => {
  if (props.defaultValue)
    return props.defaultValue.select_craft_list.map((craft) => craft.effect_craft_code);
  return props.craft.attrValueDefault ? props.craft.attrValueDefault.split(",") : [];
});

function getCraftDetail(code) {
  return props.craft.craftVoList.find((i) => i.effectCraftCode === code);
}

function handleCraftChange(isSelect, value) {
  props.craft.attrIsMulti > 0
    ? multiCraftChange(isSelect, value)
    : singleCraftChange(isSelect, value);
  emit("change", props.craft, craftItemsData.value);
}

function singleCraftChange(isSelect, value) {
  if (isSelect) {
    craftItemsData.value = [value];
  }
}

function multiCraftChange(isSelect, value) {
  const index = craftItemsData.value.findIndex(
    (i) => i.effect_craft_code === value.effect_craft_code
  );
  if (isSelect) {
    if (index > -1) return;
    craftItemsData.value.push(value);
  } else {
    if (index <= -1) return;
    craftItemsData.value.splice(index, 1);
  }
}

function getDefaultValue(attrLimitDevelopValue) {
  if (!props.defaultValue) return;
  return props.defaultValue.select_craft_list.find(
    (craft) => craft.effect_craft_code === attrLimitDevelopValue
  );
}

const craftGroup = (prop, { slots }) => {
  const checkProps = {};
  return h(
    "span",
    {
      ...checkProps,
    },
    slots.default()
  );
};
</script>
