<template>
  <Transition name="slide-fade">
    <div
      v-show="selectedAttr && isShow"
      class="absolute transition-all top-0 h-full p-2 bg-[#FAFAFA] overflow-auto overflow-x-hidden"
      :style="{
        left: isShow ? '5%' : '100%',
        boxShadow: isShow ? '-1px 0 10px rgba(0, 0, 0, 0.3)' : 'none',
        width: '95%',
        zIndex: props.level + 100
      }"
    >
      <span
        @click="isShow = false"
        class="inline-flex items-center hover:text-[var(--product-primary)] hover:[&_from-attr-slide--title]:ml-3 cursor-pointer transition-all font-bold"
      >
        <div
          class="icon-[icon-park-outline--return] text-base"
          role="img"
          aria-hidden="true"
        ></div>
        <span class="ml-2 transition-all text-sm from-attr-slide--title"
          >来源属性 - {{ props.attrContent.attrName }} -
          {{ selectedAttr?.attrName }}
        </span>
      </span>
      <fieldset
        :class="['from-attr mt-1', props.innerClass]"
        v-if="selectedAttr"
      >
        <div class="w-full">
          <div
            :class="[
              'flex sm:flex-col',
              size === 'small' && 'flex-col space-y-2'
            ]"
          >
            <div class="w-full">
              <div
                v-if="
                  selectedAttr.attrKeyType !== KEY_TYPE_ENUM.FROM_CRAFT &&
                  selectedAttr.attrKeyType !== KEY_TYPE_ENUM.FROM_MK
                "
                :key="selectedAttr.attrCode"
              >
                <from-attr-item
                  :size="size"
                  :attr-content="selectedAttr"
                  :default-value="props.defaultValue"
                  :attr-item="
                    getTargetAttr(
                      props.attrItem,
                      selectedAttr.attrCode,
                      'select_attr_list'
                    )
                  "
                  @input-change="handleInputChange"
                >
                </from-attr-item>
              </div>
            </div>
          </div>
          <div
            v-if="selectedAttr.attrKeyType === KEY_TYPE_ENUM.FROM_MK"
            class="flex sm:flex-col"
          >
            <div class="w-full grid grid-cols-6 gap-1 mt-1.5">
              <attr-input
                :key="selectedAttr.attrCode"
                :class="[
                  'w-full',
                  selectedAttr.attrKeyType === KEY_TYPE_ENUM.FROM_MK
                    ? 'col-span-3'
                    : ''
                ]"
                :attr-item="
                  getTargetAttr(
                    props.craftItem,
                    selectedAttr.attrCode,
                    'select_attr_list'
                  )
                "
                :input-props="{
                  'collapse-tags': false
                }"
                :attr-content="selectedAttr"
                :default-value="getAttr(selectedAttr.attrCode)"
                :product="props.product"
                @input-change="handleInputChange"
                checked
              />
            </div>
          </div>
          <div
            v-if="selectedAttr.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT"
            class="mt-4 sm:flex-col"
          >
            <div class="mt-2 space-y-2">
              <craft
                :craft="selectedAttr"
                :default-value="getAttr(selectedAttr.attrCode)"
              />
            </div>
          </div>
        </div>
      </fieldset>
    </div>
  </Transition>
</template>
<script setup name="FromAttrSlide" lang="jsx">
import attrInput from '../../attr-input'
import { isFromForm, getTargetAttr } from '../../../utils'
import { KEY_TYPE_ENUM, sizeInjectSymbol } from '../../../constants'
import craft from '../../../craft'
import { difference } from 'lodash-es'
import fromAttrItem from './from-attr-item'

const props = defineProps({
  level: {
    type: Number,
    default: 1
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

defineExpose({
  setShow(attrContent) {
    selectedAttr.value = attrContent
    isShow.value = true
  }
})
const size = inject(sizeInjectSymbol, props.size)

/** 当前弹窗显示的父级选中的属性 */
const selectedAttr = ref(null)
const isShow = ref(false)

const isAttrFromAttrSlide = (attrContent) => {
  if (!attrContent.attrList) return false
  return attrContent.attrList.some((attr) => {
    return attr.attrList && isFromForm(attr.attrKeyType)
  })
}

/** 父级选中的属性 */
const currentAttrs = computed(() => {
  const codes = props.attrItem.select_attr_list.map((attr) => attr.attr_code)
  return props.attrContent.attrList.filter((attr) =>
    codes.includes(attr.attrCode)
  )
})

watch(currentAttrs, (newValue, oldValue) => {
  const appendValue = difference(newValue, oldValue)?.[0]

  if (appendValue) {
    if (!isAttrFromAttrSlide(appendValue)) return
    selectedAttr.value = appendValue
  } else {
    selectedAttr.value = null
  }
})

function getAttr(attrCode) {
  return props.defaultValue?.select_attr_list?.find(
    (attr) => attr.attr_code === attrCode
  )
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
<style scoped>
.slide-fade-enter-active {
  transition: all 0.2s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.2s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}
</style>
