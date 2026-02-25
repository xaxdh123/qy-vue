<template>
  <div>
    <div
      v-if="safeParse(props.product.model.proprietaryAttrList).length"
      class="row attr-wrapper sm:flex-wrap"
    >
      <div class="detail-title">
        <span class="icon-[gis--measure]"></span>
        <span> 属 性 </span>
      </div>
      <div class="w-full grid grid-cols-3 gap-3">
        <div class="col-span-3" v-if="context.proprietaryAttrInput">
          <proprietary-attr-input
            :product="props.product"
            @input-change="handleProprietaryAttrInputChange"
            :disabled="disabled"
          />
        </div>
        <div
          v-for="attr in safeParse(props.product.model.proprietaryAttrList)"
          :key="attr.attrCode"
          :class="[
            attr.attrKeyType === KEY_TYPE_ENUM.FROM_PRODUCT ||
            attr.attrKeyType === KEY_TYPE_ENUM.FROM_ATTRS
              ? 'col-span-3 order-last'
              : '',
          ]"
        >
          <attr-input
            class="w-full"
            ref="proprietaryAttrInputRef"
            :attr-content="attr"
            :default-value="getTargetAttr(props.defaultValue, attr.attrCode, 'own_attr')"
            :collapse-tags="
              ![KEY_TYPE_ENUM.FROM_ATTRS, KEY_TYPE_ENUM.FROM_PRODUCT].includes(
                attr.attrKeyType
              )
            "
            @input-change="handleChange"
            :num="num"
            :disabled="disabled"
            :max="max"
            :min="min"
          />
          <from-form
            :attr-content="attr"
            :attr-item="getTargetAttr(props.product, attr.attrCode, 'own_attr')"
            :default-value="props.defaultValue"
            :disabled="disabled"
          />
        </div>
      </div>
    </div>
    <div
      v-if="safeParse(props.product.model.materialAttrList).length"
      class="row mt-4 material-wrapper sm:flex-wrap"
    >
      <div class="detail-title">
        <span class="icon-[lets-icons--materials]"></span>
        <span>材 质</span>
      </div>
      <div class="w-full grid grid-cols-2 gap-2 sm:grid-cols-1 sm:flex-wrap">
        <div
          v-for="attr in safeParse(props.product.model.materialAttrList)"
          :key="attr.attrCode"
          class="sm:w-full"
        >
          <attr-input
            class="w-full"
            :attr-content="attr"
            :default-value="getTargetAttr(props.defaultValue, attr.attrCode, 'mate_attr')"
            :product="props.product"
            @input-change="handleChange"
            :disabled="disabled"
          />
        </div>
      </div>
    </div>
    <div
      v-if="safeParse(props.product.model.craftAttrList).length"
      class="mt-4 craft-wrapper"
    >
      <div class="detail-title">
        <span class="icon-[tdesign--tools]"></span>
        <span>工 艺</span>
      </div>
      <div class="mt-2 space-y-2">
        <craft
          v-for="c in safeParse(props.product.model.craftAttrList)"
          :key="c.attrCode"
          :craft="c"
          :default-value="getDefaultCraft(c.attrCode)"
          @change="handleCraftChange"
          :disabled="disabled"
        />
      </div>
    </div>
  </div>
</template>

<script setup name="SkuDetail">
import attrInput from "./components/attr-input";
import craft from "./craft";
import {
  safeParse,
  getTargetAttr,
  getAttrs,
  KEY_TYPE_ENUM,
  EMITTER_EVENTS,
  ATTR_VALUE_CHANGE_TYPE,
} from "./utils";
import { useStore, emitter as eventBus } from "./context";
import useValueChangeHandler from "./useValueChangeHandler";
import fromForm from "./components/from";
import proprietaryAttrInput from "./proprietaryAttrInput";

const props = defineProps({
  product: {
    type: Object,
    default: () => ({}),
  },
  defaultValue: {
    type: Object,
    default: null,
  },
  num: {
    type: Number,
    default: 10,
  },
  disabled: {
    type: Boolean,
    default: false,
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

const emit = defineEmits();
const { context } = useStore();
const proprietaryAttrInputRef = ref();

const handleAttrValueChange = useValueChangeHandler();

function handleChange(attrContent, value) {
  if (attrContent.attrCode == "BA-SL") {
    emit("changeNum", value);
  }
  // 如果是材质的checkbox传来的change事件
  if (attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_MK && typeof value === "boolean") {
    if (value) {
      const material = { ...getAttrs(attrContent), select_sku_list: [] };
      props.product.mate_attr.push(material);
    } else {
      const index = props.product.mate_attr.findIndex(
        (i) => i.attrCode === attrContent.attrCode
      );
      props.product.mate_attr.splice(index, 1);
    }
  } else {
    const { attrCode, attrKeyType } = attrContent;
    const attrItem = getTargetAttr(
      props.product,
      attrCode,
      attrKeyType === KEY_TYPE_ENUM.FROM_MK ? "mate_attr" : "own_attr"
    );
    if (attrItem) {
      handleAttrValueChange(attrItem, attrContent, value);
    }
  }
}

function getDefaultCraft(attrCode) {
  if (!props.defaultValue) return null;
  return getTargetAttr(props.defaultValue, attrCode, "craft_attr");
}

function handleCraftChange({ attrCode }, value) {
  const attrItem = getTargetAttr(props.product, attrCode, "craft_attr");
  if (!attrItem) return;
  // 如果是单选的并且没有value (代表没选中) 则直接返回防止覆盖了已选中的值
  // if (!attrItem.attr_is_multi && !value.length) return
  attrItem.select_craft_list = value;
  attrItem.attr_value = value.map((craft) => craft.effect_craft_code).join(",");
}

function handleProprietaryAttrInputChange(val) {
  const vals = val.split("*").map((input) => input.trim());

  if (val.length > 4) {
    emit("changeNum", val[4]);
  }
  proprietaryAttrInputRef.value.forEach((inputRef, index) => {
    inputRef?.setValue(vals[index] ? vals[index] : "");
  });
}
</script>
<style lang="postcss" scoped>
.row {
  @apply flex items-start;
}
</style>
<style lang="postcss" scoped>
.detail-title {
  @apply mr-1 rounded border border-solid border-blue-400 px-2 flex items-center w-[85px] h-[38px] sm:mb-1.5 text-blue-400 text-sm;
  span:first-child {
    @apply mr-2 text-base;
  }
}
</style>
