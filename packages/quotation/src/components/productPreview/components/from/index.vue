<template>
  <div
    v-if="
      [KEY_TYPE_ENUM.FROM_PRODUCT, KEY_TYPE_ENUM.FROM_ATTRS].includes(
        props.attrContent.attrKeyType
      ) && !!(props.attrContent.curStatus + 1)
    "
  >
    <!-- <template v-if="props.attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_PRODUCT">
      <from-product
        :attr-content="props.attrContent"
        :attr-item="props.attrItem"
        :default-value="fromProductDefaultValue"
      />
    </template> -->
    <template v-if="props.attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_ATTRS">
      <from-attr
        :attr-content="props.attrContent"
        :attr-item="props.attrItem"
        :default-value="fromAttrDefaultValue"
      />
    </template>
  </div>
</template>
<script setup>
import { KEY_TYPE_ENUM, getTargetAttr, clone } from "../../utils";
import fromAttr from "./from-attr";
// import fromProduct from "./from-product";
const props = defineProps({
  attrContent: {
    type: Object,
    default: null,
  },
  attrItem: {
    type: Object,
    default: null,
  },
  defaultValue: {
    type: Object,
    default: null,
  },
});

const fromProductDefaultValue = computed(() => {
  return getTargetAttr(props.defaultValue, props.attrContent.attrCode, "own_attr")
    ?.select_product_list;
});

const fromAttrDefaultValue = computed(() => {
  return getTargetAttr(props.defaultValue, props.attrContent.attrCode, "own_attr")
    ?.select_attr_list;
});
</script>
