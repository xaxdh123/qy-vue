<template>
  <fieldset class="from-attr">
    <legend>来源属性-{{ props.attrContent.attrName }}</legend>
    <div class="p-1">
      <el-empty
        v-if="!fromOwnAttr.length && !fromMateAttr.length && !fromCraft.length"
        :image-size="140"
        description="请先选择属性"
      />
      <div v-if="fromOwnAttr?.length" class="flex">
        <div class="detail-title pt-1">属 性</div>
        <div class="w-full grid grid-cols-3 gap-3">
          <template v-for="attr in fromOwnAttr" :key="attr.attrCode">
            <div
              :class="[
                attr.attrKeyType === KEY_TYPE_ENUM.FROM_PRODUCT ||
                attr.attrKeyType === KEY_TYPE_ENUM.FROM_ATTRS
                  ? 'col-span-3 order-last'
                  : '',
              ]"
            >
              <attr-input
                :class="[
                  'w-full',
                  attr.attrKeyType === KEY_TYPE_ENUM.FROM_MK ? 'col-span-2' : '',
                ]"
                :attr-content="attr"
                :default-value="getAttr(attr.attrCode)"
                @input-change="handleChange"
              />
              <from-form
                :attr-content="attr"
                :attr-item="
                  props.attrItem.select_attr_list.find(
                    (fromAttr) => fromAttr.attr_code === attr.attrCode
                  )
                "
                :default-value="getFromformDefaultValue(attr)"
              />
            </div>
          </template>
        </div>
      </div>
      <div v-if="fromMateAttr.length" class="flex">
        <div class="detail-title pt-4">材 质</div>
        <div class="w-full grid grid-cols-6 gap-1 mt-1.5">
          <attr-input
            v-for="attr in fromMateAttr"
            :key="attr.attrCode"
            :class="[
              'w-full',
              attr.attrKeyType === KEY_TYPE_ENUM.FROM_MK ? 'col-span-3' : '',
            ]"
            :attr-content="attr"
            :default-value="getAttr(attr.attrCode)"
            :product="props.product"
            checked
            @input-change="handleChange"
          />
        </div>
      </div>
      <div v-if="fromCraft.length" class="mt-4">
        <div class="detail-title">工 艺</div>
        <div class="mt-2 space-y-2">
          <craft
            v-for="c in fromCraft"
            :key="c.attrCode"
            :craft="c"
            :default-value="getAttr(c.attrCode)"
            @change="handleCraftChange"
          />
        </div>
      </div>
    </div>
  </fieldset>
</template>
<script setup>
import attrInput from "../attr-input";
import { KEY_TYPE_ENUM, getTargetAttr, clone } from "../../utils";
import craft from "../../craft";
import useValueChangeHandler from "../../useValueChangeHandler";
import fromForm from "./index";
const props = defineProps({
  attrContent: {
    type: Object,
    default: () => ({}),
  },
  attrItem: {
    type: Object,
    default: () => ({}),
  },
  defaultValue: {
    type: Object,
    default: null,
  },
});

const currentAttrs = computed(() => {
  const codes = props.attrItem.select_attr_list.map((attr) => attr.attr_code);
  console.log(props.attrContent);
  return props.attrContent.basicAttributeLimitList?.filter((attr) =>
    codes.includes(attr.attrCode)
  );
});

const fromOwnAttr = computed(() => {
  return currentAttrs.value.filter(
    (i) =>
      i.attrKeyType !== KEY_TYPE_ENUM.FROM_CRAFT &&
      i.attrKeyType !== KEY_TYPE_ENUM.FROM_MK
  );
});

const fromCraft = computed(() => {
  return currentAttrs.value.filter((i) => i.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT);
});

const fromMateAttr = computed(() => {
  return currentAttrs.value.filter((i) => i.attrKeyType === KEY_TYPE_ENUM.FROM_MK);
});

const handleAttrValueChange = useValueChangeHandler();

function handleChange(attrContent, value) {
  if (attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_MK && typeof value === "boolean")
    return;
  const { attrCode } = attrContent;
  const attrItem = props.attrItem.select_attr_list.find(
    (attr) => attr.attr_code === attrCode
  );

  if (attrItem) handleAttrValueChange(attrItem, attrContent, value);
}

function handleCraftChange({ attrCode }, value) {
  const attrItem = props.attrItem.select_attr_list.find(
    (attr) => attr.attr_code === attrCode
  );
  if (!attrItem) return;
  // // 如果是单选的并且没有value (代表没选中) 则直接返回防止覆盖了已选中的值
  // if (!attrItem.attr_is_multi && !value.length) return
  attrItem.select_craft_list = value;
  attrItem.attr_value = value.map((craft) => craft.effect_craft_code).join(",");
}

function getAttr(attrCode) {
  return props.defaultValue?.find((attr) => attr.attr_code === attrCode);
}

function getFromformDefaultValue(attr) {
  if (!props.defaultValue) return;
  if (![KEY_TYPE_ENUM.FROM_PRODUCT, KEY_TYPE_ENUM.FROM_ATTRS].includes(attr.attrKeyType))
    return;
  const list =
    attr.attrKeyType === KEY_TYPE_ENUM.FROM_PRODUCT
      ? "select_product_list"
      : "select_attr_list";
  return {
    prod_code: attr.attrCode,
    own_attr: [
      {
        attr_code: attr.attrCode,
        [list]: getAttr(attr.attrCode)[list],
      },
    ],
  };
}
</script>
<style lang="postcss" scoped>
.from-attr {
  @apply border-solid border-purple-100 bg-purple-50 text-sm border-[1px] rounded-md;
}
legend {
  @apply text-[10px] text-purple-300;
}
.detail-title {
  @apply w-[50px];
}
</style>
