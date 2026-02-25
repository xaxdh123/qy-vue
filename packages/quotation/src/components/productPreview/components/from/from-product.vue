<template>
  <div class="space-y-2 mt-1">
    <fieldset
      v-for="p in props.attrItem.select_product_list"
      :key="p.prod_code"
      class="from-product"
    >
      <legend>{{ props.attrContent.attrName }}-{{ p.prod_name }}</legend>
      <sku-detail :product="p" :default-value="getDefaultValue(p.prod_code)" />
    </fieldset>
    <div v-if="!productCodes.length" class="from-product">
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
<script setup>
import skuDetail from '../../sku-detail'
import { getParams, clone, getTargetAttr } from '../../utils'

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
  }
})

const productCodes = computed(() =>
  props.attrItem.attr_value.split(',').filter((i) => i !== '')
)

watch(productCodes, () => {
  props.attrItem.select_product_list =
    props.attrItem.select_product_list.filter((product) =>
      productCodes.value.includes(product.prod_code)
    )

  productCodes.value.forEach((code) => {
    setSelectProducts(getProductDetail(code), true)
  })
})

function getDefaultValue(prodCode) {
  if (!props.defaultValue) return null
  return props.defaultValue.find((product) => product.prod_code === prodCode)
}

function getProductDetail(code) {
  console.log(code)
  console.log(props.attrContent)
  return props.attrContent.basicAttributeLimitList.find(
    (prod) => prod.finishedProductCode === code || ''
  )
}

// 如果有默认值 则raw为false 不用getParams格式化值
function setSelectProducts(item, raw) {
  const index = props.attrItem.select_product_list.findIndex(
    (product) =>
      product.prod_code === item[raw ? 'finishedProductCode' : 'prod_code']
  )

  if (index > -1) {
    props.attrItem.select_product_list.splice(index, 1)
  }
  props.attrItem.select_product_list.push(raw ? getParams(item) : item)
}

function init() {
  productCodes.value.forEach((code) => {
    const target = getDefaultValue(code)
    if (target) setSelectProducts(target, false)
    else setSelectProducts(getProductDetail(code), true)
  })
}

init()
</script>
<style lang="postcss" scoped>
.from-product {
  @apply border-solid border-violet-200 bg-violet-50 text-sm border-[1px] rounded-md;
}
legend {
  @apply text-[10px] text-violet-300;
}
</style>
