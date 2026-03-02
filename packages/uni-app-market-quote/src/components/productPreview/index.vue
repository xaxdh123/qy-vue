<template>
  <div class="product-preview">
    <el-skeleton v-if="loading" animated :rows="15" />
    <div v-else>
      <sku-component
        v-for="product in form"
        :key="product.prod_code"
        :product="product"
        :default-value="props.defaultData"
      />
    </div>
  </div>
</template>

<script setup name="productPreview">
import { getConfig } from './api'
import skuComponent from './sku-component'
import { useProvideStore } from './context'
import { getParams, clone } from './utils'

const loading = ref(true)
const form = ref([])
const context = reactive({
  unitMap: null,
  craftsDetail: {},
  productsDetail: {}
})

const props = defineProps({
  productDetail: {
    type: Array,
    default: () => []
  },
  defaultData: {
    type: Object,
    default: null
  }
})

defineExpose({
  form
})

useProvideStore(context)

async function init() {
  form.value = []
  loading.value = true
  context.unitMap = await getUnitConfig()
  if (props.defaultData) form.value = [clone(props.defaultData)]
  else formatParams(form.value, props.productDetail)
  loading.value = false
}

async function getUnitConfig() {
  const ret = {}
  const { data } = await getConfig(2)

  for (const item of data) {
    ret[item.globalKey] = item.globalValue
  }
  return ret
}

function formatParams(list, products) {
  const ret = []
  for (const product of products) {
    const params = getParams(product)
    if (product?.children?.length)
      formatParams(params.widget_list, product.children)
    ret.push(params)
  }
  list.push(...ret)
}

watch(
  () => props.productDetail,
  () => {
    if (props.productDetail.length) init()
  }
)

init()
</script>
