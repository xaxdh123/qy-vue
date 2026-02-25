<template>
  <div class="product-preview">
    <el-skeleton v-if="loading" animated :rows="15" />
    <div v-else>
      <sku-component
        v-for="product in form"
        :key="product.prod_code"
        :product="product"
        :default-value="props.defaultData"
        @changeNum="changeNum"
        :num="num"
        :disabled="disabled"
        :max="max"
        :min="min"
      />
    </div>
  </div>
</template>

<script setup name="productPreview">
import { getConfig } from './api'
import skuComponent from './sku-component'
import { useProvideStore, emitter as eventBus } from './context'
import { getParams, clone, EMITTER_EVENTS } from './utils'
import { nextTick } from 'vue'

const props = defineProps({
  productDetail: {
    type: Array,
    default: () => []
  },
  defaultData: {
    type: Object,
    default: null
  },
  proprietaryAttrInput: {
    type: Boolean,
    default: false
  },
  num: {
    type: Number,
    default: 10
  },
  flag: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  max: {
    type: Number,
    default: 0
  },
  min: {
    type: Number,
    default: 0
  }
})
console.log(props)
const loading = ref(true)
const form = ref([])
const context = reactive({
  unitMap: null,
  craftsDetail: {},
  productsDetail: {},
  proprietaryAttrInput: props.proprietaryAttrInput
})

const emit = defineEmits([
  /**
   * 专有属性输入框按下回车事件
   */
  EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_CONFIRM,
  EMITTER_EVENTS.ATTRIBUTE_CHANGE
])

eventBus.on(EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_CONFIRM, (input) => {
  emit(EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_CONFIRM, form.value)
})

eventBus.on(
  EMITTER_EVENTS.ATTRIBUTE_CHANGE,
  ({ attrContent, attrItem, value }) => {
    emit(
      EMITTER_EVENTS.ATTRIBUTE_CHANGE,
      form.value,
      attrContent,
      attrItem,
      value
    )
  }
)

defineExpose({
  form,
  getForm() {
    return form.value
  }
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
const changeNum = (val) => {
  emit('changeNum', val)
}
</script>
