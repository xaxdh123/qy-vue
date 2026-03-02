<template>
  <fieldset
    :class="['from-attr', props.innerClass]"
    v-if="fromOwnAttr.length || fromMateAttr.length || fromCraft.length"
  >
    <legend>来源属性-{{ props.attrContent.attrName }}</legend>
    <div class="w-full">
      <div
        :class="['flex sm:flex-col', size === 'small' && 'flex-col space-y-2']"
      >
        <div
          class="w-full grid gap-3 sm:grid-cols-2"
          :class="[size === 'small' ? 'grid-cols-2' : 'grid-cols-3']"
        >
          <div
            v-for="(attr, index) in fromOwnAttr"
            :key="attr.attrCode"
            :class="[
              isFromForm(attr.attrKeyType) && 'order-last sm:col-span-2',
              isFromForm(attr.attrKeyType)
                ? size === 'small'
                  ? 'col-span-2'
                  : 'col-span-3'
                : ''
            ]"
          >
            <attr-input
              :class="[
                'w-full',
                attr.attrKeyType === KEY_TYPE_ENUM.FROM_MK ? 'col-span-2' : ''
              ]"
              :size="size"
              :attr-content="attr"
              :default-value="getAttr(attr.attrCode)"
              :attr-item="
                getTargetAttr(props.attrItem, attr.attrCode, 'select_attr_list')
              "
              :input-props="{
                'collapse-tags': false
              }"
              @input-change="handleInputChange"
            >
              <template #affix>
                <expand-button
                  v-if="isFromForm(attr.attrKeyType) && !popup"
                  class="absolute right-0 link z-50 -top-2"
                  :expand="expandList[index]"
                  @click="expandList[index] = !expandList[index]"
                ></expand-button>
              </template>
            </attr-input>
            <from-form
              v-if="
                isFromForm(attr.attrKeyType) &&
                !!(attr.curStatus + 1) &&
                expandList[index]
              "
              :size="props.size"
              :attr-content="attr"
              :attr-item="
                props.attrItem.select_attr_list.find(
                  (fromAttr) => fromAttr.attr_code === attr.attrCode
                )
              "
              :default-value="getFromformDefaultValue(attr)"
              @input-change="handleInputChange"
            />
          </div>
        </div>
      </div>
      <div v-if="fromMateAttr.length" class="flex sm:flex-col">
        <div class="w-full grid grid-cols-6 gap-1 mt-1.5">
          <attr-input
            v-for="attr in fromMateAttr"
            :key="attr.attrCode"
            :class="[
              'w-full',
              attr.attrKeyType === KEY_TYPE_ENUM.FROM_MK ? 'col-span-3' : ''
            ]"
            :attr-item="
              getTargetAttr(props.craftItem, attr.attrCode, 'select_attr_list')
            "
            :input-props="{
              'collapse-tags': false
            }"
            :attr-content="attr"
            :default-value="getAttr(attr.attrCode)"
            :product="props.product"
            @input-change="handleInputChange"
            checked
          />
        </div>
      </div>
      <div v-if="fromCraft.length" class="mt-4 sm:flex-col">
        <div class="mt-2 space-y-2">
          <craft
            v-for="c in fromCraft"
            :key="c.attrCode"
            :craft="c"
            :default-value="getAttr(c.attrCode)"
          />
        </div>
      </div>
    </div>
  </fieldset>
</template>
<script setup name="FromAttr">
import attrInput from '../attr-input'
import { isFromForm, getTargetAttr } from '../../utils'
import {
  KEY_TYPE_ENUM,
  productInjectSymbol,
  sizeInjectSymbol,
  fromformPopupSymbol
} from '../../constants'
import craft from '../../craft'
import fromForm from './index'
import expandButton from '../expand-button'
import { watchEffect } from 'vue'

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

const product = inject(productInjectSymbol)
const size = inject(sizeInjectSymbol, props.size)
const popup = inject(fromformPopupSymbol)

const currentAttrs = computed(() => {
  const codes = props.attrItem.select_attr_list.map((attr) => attr.attr_code)
  return props.attrContent.attrList.filter((attr) =>
    codes.includes(attr.attrCode)
  )
})

const fromOwnAttr = computed(() => {
  return currentAttrs.value.filter(
    (i) =>
      i.attrKeyType !== KEY_TYPE_ENUM.FROM_CRAFT &&
      i.attrKeyType !== KEY_TYPE_ENUM.FROM_MK
  )
})

const fromCraft = computed(() => {
  return currentAttrs.value.filter(
    (i) => i.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT
  )
})

const fromMateAttr = computed(() => {
  return currentAttrs.value.filter(
    (i) => i.attrKeyType === KEY_TYPE_ENUM.FROM_MK
  )
})

const expandList = ref()

watchEffect(() => {
  expandList.value = new Array(fromOwnAttr.value.length).fill(true)
})

function getAttr(attrCode) {
  return props.defaultValue?.find((attr) => attr.attr_code === attrCode)
}

function getFromformDefaultValue(attr) {
  if (!props.defaultValue) return
  if (
    ![KEY_TYPE_ENUM.FROM_PRODUCT, KEY_TYPE_ENUM.FROM_ATTRS].includes(
      attr.attrKeyType
    )
  )
    return

  return props.defaultValue?.find((i) => i.attr_code === attr.attrCode)
}

const emit = defineEmits(['input-change'])
const handleInputChange = () => {
  emit('input-change')
}
</script>
<style lang="postcss" scoped>
.from-attr {
  @apply border-solid border-purple-100 bg-[var(--product-from-attr-bg)] text-sm border-[1px] rounded-md;
}
legend {
  @apply text-[10px] text-purple-300;
}
.from-detail-title {
  @apply mr-2 flex whitespace-nowrap font-bold items-center h-[30px] space-x-1;
}
</style>
