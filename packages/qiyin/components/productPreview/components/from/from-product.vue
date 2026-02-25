<template>
  <div :class="[props.innerClass]">
    <fieldset
      v-for="product in props.attrItem.select_product_list"
      :key="product.prod_code"
      class="from-product w-full"
    >
      <legend>{{ props.attrContent.attrName }}-{{ product.prod_name }}</legend>
      <sku-component
        size="small"
        :product="product"
        :default-value="getDefaultValue(product.prod_code)"
        @input-change="handleInputChange"
      />
    </fieldset>
    <div v-if="!productCodes.length" class="from-product mt-1 w-full">
      <el-empty
        :style="{
          '--el-empty-padding': '10px 0',
          '--el-empty-description-margin-top': '5px'
        }"
        :image-size="80"
        description="请先选择产品"
      />
    </div>
  </div>
</template>
<script setup name="FromProduct">
import { clone, cloneDeep } from 'lodash-es'
import skuComponent from '../../sku-component'

const props = defineProps({
  attrContent: {
    type: Object,
    default: () => ({})
  },
  attrItem: {
    type: Object,
    default: () => ({})
  },
  defaultValue: {
    type: Object,
    default: null
  },
  size: {
    type: String,
    default: 'default'
  },
  /**
   * 如果有来源属性的时候传入的class
   */
  innerClass: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['input-change'])
const productCodes = computed(() =>
  props.attrItem.attr_value.split(',').filter(Boolean)
)

function getDefaultValue(prodCode) {
  if (!props.defaultValue) return null
  return props.defaultValue.find((product) => product.prod_code === prodCode)
}

const handleInputChange = () => {
  emit('input-change')
}
</script>
<style lang="postcss" scoped>
.from-product {
  @apply border-solid border-violet-200 bg-[var(--product-from-product-bg)] text-sm leading-4 border-[1px] rounded-md;
}
legend {
  @apply text-[10px] text-violet-300;
}
</style>
