<template>
  <div
    :class="[
      'bg-white',
      props.attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_ATTRS &&
        'pl-2 border border-solid border-slate-200 rounded p-1'
    ]"
  >
    <attr-input
      :size="props.size"
      :attr-content="props.attrContent"
      :attr-item="props.attrItem"
      :default-value="props.defaultValue"
      :input-props="{
        customCheckBoxGroupClass: ''
      }"
      @input-change="handleControlInputChange"
      @label-click="
        (item) => handleFromAttrLabelClick(props.attrContent, item.value)
      "
      ref="attrInputRef"
    >
      <template
        #append="{ item: { value }, checked }"
        v-if="props.attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_ATTRS"
      >
        <span
          class="icon-[entypo--popup] text-xs px-1 py-0 rounded ml-1"
          :class="[checked ? 'text-blue-500' : 'text-gray-600']"
          role="img"
          aria-hidden="true"
          v-if="isAttrFromAttrSlide(getTargetAttrContent(value))"
        ></span>
        <div
          v-if="checked"
          class="pc:mx-1 pc:my-0.5 mobile2XL:mx-1 mobile2XL:my-0.5 mobile:mx-1 mobile:my-0.5"
        >
          <attr-input
            v-if="!isFromForm(getTargetAttrContent(value).attrKeyType)"
            class="inline-block ml-1"
            :size="props.size"
            :attr-content="getTargetAttrContent(value)"
            :default-value="
              getTargetAttr(props.defaultValue, value, 'select_attr_list')
            "
            :attr-item="getTargetAttrItem(value)"
            :input-props="{
              label: null
            }"
            @input-change="handleInputChange"
          >
          </attr-input>
          <template v-else>
            <from-attr-item
              v-if="!isAttrFromAttrSlide(getTargetAttrContent(value))"
              :level="props.level"
              :size="props.size"
              :attr-content="getTargetAttrContent(value)"
              :attr-item="getTargetAttrItem(value)"
              :default-value="
                getTargetAttr(
                  props.defaultValue,
                  getTargetAttrContent(value).attrCode,
                  'select_attr_list'
                )
              "
              @input-change="handleInputChange"
            ></from-attr-item>
            <from-attr-slide
              v-else
              :ref="(el) => (fromformRef[value] = el)"
              :level="props.level + 1"
              :size="props.size"
              :attr-content="props.attrContent"
              :attr-item="props.attrItem"
              :default-value="
                getTargetAttr(
                  props.defaultValue,
                  getTargetAttrContent(value).attrCode,
                  'select_attr_list'
                )
              "
              @input-change="handleInputChange"
            >
            </from-attr-slide>
          </template>
        </div>
        <!-- <div v-else></div> -->
      </template>
    </attr-input>
    <from-product
      v-if="props.attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_PRODUCT"
      :size="props.size"
      :attr-content="props.attrContent"
      :attr-item="props.attrItem"
      :default-value="props.defaultValue?.select_product_list ?? null"
      @input-change="handleInputChange"
    />
  </div>
</template>
<script setup lang="jsx" name="FromAttrItem">
import fromAttrSlide from './from-attr-slide'
import fromProduct from '../from-product'
import attrInput from '../../attr-input'
import { getTargetAttr, isFromForm, KEY_TYPE_ENUM } from '../../../utils'
import { difference } from 'lodash-es'
import { nextTick } from 'vue'

const emit = defineEmits(['input-change'])

const props = defineProps({
  level: {
    type: Number,
    default: 1
  },
  size: {
    type: String,
    default: 'default'
  },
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

const fromformRef = ref({})
const attrInputRef = ref(null)

const setFocus = () => {
  attrInputRef.value?.setFocus?.()
}

const setSelectAllText = () => {
  attrInputRef.value?.setSelectAllText?.()
}

const handleInputChange = (val, params, vv) => {
  emit('input-change')
}

const handleControlInputChange = (attr, value, params) => {
  emit('input-change')
  if (!isFromForm(attr.attrKeyType)) return
  const newValue = params.newValue.split(',')
  const oldValue = params.oldValue.split(',')
  const append = difference(newValue, oldValue)?.[0]
  if (!append) return

  const attrContent = getTargetAttrContent(append)
  nextTick(() => {
    handleFromAttrLabelClick(props.attrContent, attrContent.attrCode)
  })
}
const isAttrFromAttrSlide = (attrContent) => {
  if (!attrContent?.attrList) return false
  return attrContent.attrList.some((attr) => {
    return attr.attrList && isFromForm(attr.attrKeyType)
  })
}

function handleFromAttrLabelClick(attr, attrCode) {
  const targetAttrContent = attr.attrList.find(
    (formAttr) => formAttr.attrCode === attrCode
  )
  if (!isAttrFromAttrSlide(targetAttrContent)) return

  fromformRef.value[attrCode]?.setShow(targetAttrContent)
}

function getTargetAttrContent(attrCode) {
  return props.attrContent.attrList.find(
    (attrContent) => attrContent.attrCode === attrCode
  )
}

function getTargetAttrItem(attrCode) {
  return props.attrItem.select_attr_list.find(
    (attrItem) => attrItem.attr_code === attrCode
  )
}

defineExpose({
  setFocus,
  setSelectAllText
})
</script>
