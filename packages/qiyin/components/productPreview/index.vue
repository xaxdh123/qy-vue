<template>
  <!-- 报价页入口 -->
  <div class="product-preview">
    <el-skeleton v-if="loading" animated :rows="15" />
    <div v-else>
      <sku-component
        v-for="product in form"
        :key="product.prod_code"
        :product="product"
        :saveable="props.saveable"
        :save-prefix="props.savePrefix"
        :default-value="defaultData"
      >
        <template #header-tools>
          <slot name="header-tools"></slot>
        </template>
      </sku-component>
    </div>
    <qy-dialog
      title="产品版本发生变更"
      v-model="productDiffDialog"
      @confirm="productDiffDialog = false"
      layout="cancel"
      v-if="productDiffDialog"
    >
      <template #footer-append>
        <el-button @click="handleDontRemind">不再提醒</el-button>
      </template>
      <product-diff-view
        :current-product="form[0]"
        :default-value-product="props.defaultData"
      />
    </qy-dialog>
  </div>
</template>

<script setup name="productPreview">
import { getConfig } from './api'
import skuComponent from './sku-component'
import { useProvideStore, useStore } from './context'
import {
  getParams,
  clone,
  formatParams,
  addParentReferenceIte,
  getForm,
  addModelReferenceIte,
  traverseProduct,
  formatAttrValueToString,
  parseRegularValue
} from './utils'
import {
  EMITTER_EVENTS,
  PARAMS_LABEL,
  PRODUCT_VIEW,
  sizeInjectSymbol
} from './constants'
import mitt from 'mitt'
import { getCurrentInstance, nextTick, toRaw } from 'vue'
import { getRuleContext } from './rule'
import { useBreakpoints, useLocalStorage } from '@vueuse/core'
import { cloneDeep } from 'lodash-es'
import createUseConfig from '@qiyin/hooks/useConfig'
import productDiffView from './product-diff'
import { useInitView } from './useView'

const props = defineProps({
  /**
   * 产品模型
   */
  productDetail: {
    type: Array,
    default: () => []
  },
  /**
   * 回显数据
   */
  defaultData: {
    type: Object,
    default: null
  },
  /**
   * 固定属性列表
   */
  regularAttr: {
    type: Array,
    default: () => []
  },
  /**
   * 主题样式
   * type Theme = {
   *  size: 'small' | 'default'
   * }
   */
  theme: {
    type: Object,
    default: () => ({
      size: 'small'
    })
  },
  /**
   * 是否显示专有属性汇总输入框
   */
  proprietaryAttrInput: {
    type: Boolean,
    default: false
  },
  /**
   * 是否可重置数据
   */
  resetabled: {
    type: Boolean,
    default: false
  },
  /**
   * 重置数据热键
   */
  resetHotkey: {
    type: String,
    default: 'F1'
  },
  /**
   * 是否可保存数据
   */
  saveable: {
    type: Boolean,
    default: false
  },
  /**
   * 保存数据时存在localStorage中的prefix
   */
  savePrefix: {
    type: String,
    default: ''
  },
  /**
   * 部件是否可折叠
   */
  expandable: {
    type: Boolean,
    default: true
  },
  /**
   * config的key-value类型值
   */
  unitMap: {
    type: Array,
    default: null
  },
  view: {
    type: String,
    default: PRODUCT_VIEW.POPOVER
  },
  /**
   * 是否只读
   */
  readonly: {
    type: Boolean,
    default: false
  },
  /**
   * 部件名能否更改
   */
  widgetNameEditable: {
    type: Boolean,
    default: false
  },
  breakpoints: {
    type: Object,
    default: () => ({
      tablet: 640,
      laptop: 1024,
      desktop: 1280
    })
  }
})

const useConfig = createUseConfig(getConfig)
useInitView(props.view)
const {
  getConfig: getConfigMethod,
  configs,
  mapping
} = useConfig(2, !!props.unitMap)
// provide(sizeInjectSymbol, props.theme.size)
const breakpoints = useBreakpoints(props.breakpoints)

const emitter = mitt()
const defaultData = ref(clone(props.defaultData))
const loading = ref(true)
const dontRemind = useLocalStorage('productVersionChangeDontRemind', false)
const productDiffDialog = ref(false)
const form = ref([])
const propertyAttrInputValue = ref()
const context = reactive({
  unitMap: null,
  rules: getRuleContext(props.productDetail),
  craftsDetail: {},
  productsDetail: {},
  hasDefaultValue: !!props.defaultData,
  productDiff: {},
  resetHotkey: props.resetHotkey,
  proprietaryAttrInput: props.proprietaryAttrInput,
  regularAttr: parseRegularValue(props.regularAttr),
  resetabled: props.resetabled,
  expandable: props.expandable,
  widgetNameEditable: props.widgetNameEditable,
  readonly: props.readonly,
  // 根部件手风琴展开
  accordion: false,
  emitter,
  isMobile: breakpoints.smaller('tablet')
})
const emit = defineEmits([
  /**
   * 专有属性汇总输入框按下回车事件
   */
  EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_CONFIRM,
  /**
   * 专有属性汇总输入框按下键事件
   */
  EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_KEYDOWN,
  /**
   * 专有属性值改变时事件
   */
  EMITTER_EVENTS.ATTRIBUTE_CHANGE,
  /**
   * 工艺选中 & 取消事件
   */
  EMITTER_EVENTS.CRAFT_CHANGE,
  /**
   * 备注修改事件
   */
  EMITTER_EVENTS.REMARK_CHANGE,
  /**
   * 触发重置数据时事件
   */
  EMITTER_EVENTS.RESET_ALL_WIDGET_VALUE,
  ,
  /**
   * 组件就绪事件
   */ EMITTER_EVENTS.READY
])

emitter.on(EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_CONFIRM, (input) => {
  emit(EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_CONFIRM, getForm(form.value))
})

emitter.on(EMITTER_EVENTS._PROPRIETARY_ATTR_INPUT_VALUE_CHANGE, (value) => {
  propertyAttrInputValue.value = value
})

emitter.on(EMITTER_EVENTS.REMARK_CHANGE, (input) => {
  emit(EMITTER_EVENTS.REMARK_CHANGE, input)
})

emitter.on(
  EMITTER_EVENTS.CRAFT_CHANGE,
  ({ craftAttrItem, craftItem, value, craftGroup }) => {
    emit(
      EMITTER_EVENTS.CRAFT_CHANGE,
      craftAttrItem,
      craftItem,
      value,
      craftGroup
    )
  }
)

emitter.on(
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

emitter.on(EMITTER_EVENTS.RESET_ALL_WIDGET_VALUE, (product) => {
  emit(EMITTER_EVENTS.RESET_ALL_WIDGET_VALUE, product)
})

emitter.on(EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_KEYDOWN, (ev, params) => {
  emit(EMITTER_EVENTS.PROPRIETARY_ATTR_INPUT_KEYDOWN, ev, params)
})

emitter.on(EMITTER_EVENTS._SET_DATA, (data) => {
  defaultData.value = data
  init()
})

defineExpose({
  get form() {
    throw new Error('[productPreview]请使用getForm()方法获取参数')
  },
  /**
   * 属性输入框内容
   */
  getPropertyAttrInputValue() {
    return propertyAttrInputValue.value
  },
  setPropertyAttrInputValue(value) {
    emitter.emit(EMITTER_EVENTS._SET_PROPRIETARY_ATTR_INPUT_VALUE, value)
  },
  clearPropertyAttrInputValue() {
    emitter.emit(EMITTER_EVENTS._CLEAR_PROPRIETARY_ATTR_INPUT_VALUE)
  },
  getForm(opts = {}) {
    let { removeProperty } = opts
    return getForm(form.value, removeProperty)
  },
  getRawForm() {
    return form.value
  },
  resetValue() {
    emitter.emit(EMITTER_EVENTS._RESET_ALL_WIDGET_VALUE)
  },
  /**
   * 设置数据
   * @param {string} attrPath 如FP-TDGLH.BA-C
   * @param {*} value
   */
  setValue(attrPath, value) {
    emitter.emit(EMITTER_EVENTS._SET_VALUE, { attrPath, value })
  },
  /**
   * 设置备注数据
   * @param {string} attrPath 如FP-TDGLH.BA-C
   * @param {*} value
   */
  setValueRemark(attrPath, value) {
    emitter.emit(EMITTER_EVENTS._SET_VALUE_REMARK, { attrPath, value })
  },
  /**
   * 属性输入框聚焦
   */
  propertyAttrInputFocus() {
    emitter.emit(EMITTER_EVENTS._PROPRIETARY_ATTR_INPUT_FOCUS)
  }
})

useProvideStore(context)

async function init() {
  form.value = []
  loading.value = true
  const productDetail = clone(props.productDetail)
  context.unitMap = await getUnitConfig()
  context.rules = getRuleContext(productDetail)
  context.regularAttr = parseRegularValue(props.regularAttr)
  formatParams(
    form.value,
    productDetail,
    defaultData.value ? [defaultData.value] : null
  )
  addParentReferenceIte(form.value)

  if (props.saveable && !props.savePrefix) {
    throw new Error('当可保存数据时必须指定savePrefix')
  }

  // console.log('原始数据', JSON.parse(JSON.stringify(form.value)))
  checkVersion()
  loading.value = false
  await nextTick()
  emit(EMITTER_EVENTS.READY)
}

function checkVersion() {
  const isSameVersion = props.defaultData
    ? props.defaultData[PARAMS_LABEL.MODEL].updateVersion ===
      form.value[0][PARAMS_LABEL.MODEL].updateVersion
    : true

  if (!isSameVersion && !dontRemind.value) {
    productDiffDialog.value = true
  }
}

function handleDontRemind() {
  dontRemind.value = true
  productDiffDialog.value = false
}

async function getUnitConfig() {
  if (props.unitMap) return props.unitMap

  await getConfigMethod()

  return mapping
}

watch(
  () => props.productDetail,
  () => {
    if (props.productDetail.length) init()
  }
)

init()
</script>
<style>
.product-preview {
  --product-primary: var(--el-color-primary);
  --product-primary-light-2: var(--el-color-primary-light-3);
  --product-primary-light-3: var(--el-color-primary-light-6);
  --product-primary-light-4: var(--el-color-primary-light-8);
  --product-primary-light-5: var(--el-color-primary-light-9);
  --product-material: #f8f8f8;
  --product-craft-bg: #eef2ff;
  --product-craft-group-title: var(--el-color-primary);
  --product-from-product-bg: white;
  --product-from-attr-bg: white;
  /** 工艺选择项的高度 */
  --product-select-component-height: 20px;
  /** 工艺选择项字体大小 */
  --product-craft-font-size: 0.75rem;
}
.product-preview .el-select {
  min-width: 80px;
}
</style>
