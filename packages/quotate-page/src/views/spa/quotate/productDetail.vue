<template>
  <div class="relative" v-loading="loading">
    <preview
      :key="key"
      @proprietary-attr-input-keydown="handleAttrInputKeydown"
      @attribute-change="handleAttributeChange"
      @reset-all-widget-value="handleResetValue"
      @craft-change="handleCraftChange"
      @ready="handleFillQuoteContent"
      :ref="(el) => (productRef = el)"
      proprietary-attr-input
      resetabled
      saveable
      save-prefix="quote-spa"
      :reset-hotkey="props.hotkey"
      :default-data="defaultValue"
      :product-detail="productDetail"
      :regular-attr="props.ware?.wareAttrRelList"
      :breakpoints="{
        tablet: 750,
        laptop: 1024,
        desktop: 1280
      }"
    >
      <template #header-tools>
        <el-button text type="success" size="small" @click="saveAsImg">
          保存为图片
        </el-button>
        <el-switch
          v-model="split"
          class="[&_.is-text]:!text-[10px] [&_.is-text]:!mx-0.5 mr-2"
          style="
            --el-switch-on-color: var(--product-primary);
            --el-switch-off-color: #13ce66;
          "
          inline-prompt
          active-text="拆拼"
          inactive-text="单拼"
        />
      </template>
    </preview>
  </div>
</template>

<script setup>
import preview from '@qiyin/components/productPreview'
import { ElMessage } from 'element-plus'
import { nextTick, onMounted, watch } from 'vue'
import html2canvas from 'html2canvas'
import { cloneDeep } from 'lodash-es'
import { QuoteAPI } from '@api/index'
import qyDialog from '@qiyin/components/qyDialog/index.vue'
import to from 'await-to-js'
import useKey from '@qiyin/hooks/useKey'

const props = defineProps({
  ware: {
    type: Object,
    default: null
  },
  prodData: {
    type: Object,
    default: null
  },
  hotkey: {
    type: String,
    default: 'F1'
  },
  fillPropertaryContent: {
    type: String,
    default: ''
  }
})

const router = useRouter()

const split = ref(true)
const productDetail = ref([])
const productRef = ref(null)
const loading = ref(false)
const dialogVisible = ref(false)
const defaultValue = ref(null)

const [key, updateKey] = useKey()

defineExpose({
  /**
   * 包含__parent和__model等私有属性的表单
   */
  getForm() {
    const form = productRef.value.getRawForm()
    form[0].split = split.value
    return form
  },
  getRealForm(opts) {
    return productRef.value.getForm(opts)
  },
  setValue(opts, val) {
    return productRef.value.setValue(opts, val)
  },
  getProductRef() {
    return productRef.value
  },
  resetValue() {
    productRef.value.resetValue()
  },
  getProductRef() {
    return productRef.value
  },
  fillQuoteOrder() {
    return (dialogVisible.value = true)
  }
})

const emit = defineEmits([
  'productCache',
  'clearCache',
  'systemProductQuotes',
  'fillPropertaryContent',
  'consumed',
  'craftChange'
])

watch(
  () => props.ware,
  () => {
    if (props.ware) {
      loading.value = true
      init()

      /**
       * 如果报价产品选择了默认数据
       * 不使用nextTick会导致切换产品无法重新渲染组件
       */
      nextTick(() => {
        loading.value = false
      })
    }
  },
  {
    immediate: true
  }
)
watch(
  () => props.prodData,
  () => {
    if (props.prodData) {
      loading.value = true
      globalFillOrder(props.prodData)

      /**
       * 如果报价产品选择了默认数据
       * 不使用nextTick会导致切换产品无法重新渲染组件
       */
      nextTick(() => {
        loading.value = false
      })
    }
  },
  {
    immediate: true
  }
)

watch(() => props.fillPropertaryContent, handleFillQuoteContent)

function handleFillQuoteContent() {
  setTimeout(() => {
    if (props.fillPropertaryContent) {
      productRef.value.setPropertyAttrInputValue(props.fillPropertaryContent)
      emit('consumed')
    }
  }, 100)
}

function init() {
  const nestWidgets = nestedWidgets(
    props.ware?.productDetailsVo?.widgetList || [],
    props.ware?.productDetailsVo?.finishedProductCode
  )
  productDetail.value = [
    {
      ...props.ware.productDetailsVo,
      children: nestWidgets
    }
  ]
}

function handleAttrInputKeydown({ key, rows, value }) {
  if (key === 'Enter' || key === 'NumpadEnter') {
    emit('systemProductQuotes', value)
  }
  if (rows === 1 && (key === 'ArrowDown' || key === 'F9')) {
    emit('systemProductBatchQuotes')
  }
}

function handleAttributeChange([form], attrContent, attrItem, value) {
  const index = form.own_attr.findIndex((attr) => attr === attrItem)
  if (index <= -1) {
    emit('clearCache')
  }
}

function handleCraftChange(val) {
  emit('craftChange', val)
  emit('clearCache')
}

function nestedWidgets(list, productCode) {
  const ret = []
  for (const widget of list) {
    widget.children = widget.children || []
    if (!widget.parentProductCode) {
      continue
    }
    if (widget.parentProductCode === productCode) {
      ret.push(widget)
    } else {
      const parent = list.find(
        (i) => i.finishedProductCode === widget.parentProductCode
      )
      if (!parent) continue
      if (!parent.children) parent.children = []
      parent.children.push(widget)
    }
  }
  return ret
}

function saveAsImg() {
  html2canvas(document.querySelector('.product-preview')).then(
    function (canvas) {
      var link = document.createElement('a')
      link.download = 'screenshot.png'
      link.href = canvas.toDataURL('image/png')
      link.click()
    }
  )
}

function handleResetValue(product) {
  emit('clearCache')
  nextTick(() => {
    productRef.value.propertyAttrInputFocus()
  })
}

function globalFillOrder(val) {
  defaultValue.value = val
  nextTick(() => {
    updateKey()
  })
}
</script>
