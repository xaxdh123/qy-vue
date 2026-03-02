<template>
  <div class="pr-1">
    <div
      v-show="attrs.others.length && props.displayAttr"
      :class="[
        'flex items-center attr-wrapper pc:flex-col pc:items-start',
        size === 'small' && 'flex-col space-y-1'
      ]"
    >
      <div
        class="text-[0.8rem] mt-1 mobile2XL:px-0 flex items-center mobile2XL:w-[1.5rem] mobile:w-[1.5rem] h-full text-gray-700 font-bold mobile2XL:mb-3 mobile2XL:text-sm mobile:flex-col mobile2XL:flex-col pc:mb-1"
      >
        <span class="icon-[gis--measure] mr-1" v-if="!isTablet"></span>
        <span class="w-3 pc:w-auto mobile2XL:text-xs mobile:text-xs">属性</span>
      </div>
      <div class="flex items-stretch basis-full w-full">
        <div class="w-full">
          <proprietary-attr-input
            v-if="!props.product[PARAMS_LABEL.PARENT]"
            ref="proprietaryAttrInputRef"
            :product="props.product"
            :attrs="propertyInputabledAttrs"
            @input-change="handleProprietaryAttrInputChange"
          />
          <div class="flex flex-wrap pc:w-[calc(100%+5px)]">
            <div
              v-for="(attr, index) in attrs.others"
              v-show="getRegularAttr(attr)?.isShow !== 0"
              :key="attr.attrCode"
              :class="[
                (!isRootWidget && isFromForm(attr.attrKeyType)) ||
                  (isFromForm(attr.attrKeyType) && expandList[index])
              ]"
            >
              <!-- from-form弹窗点确认后会替换当前attr-input
                  设置key使attr-input总是取最新值 -->
              <attr-input
                class="w-[155px] pc:mr-2 mb-1 mobile:w-[80px] mobile:mb-1 mobile2XL:w-[75px] mobile2XL:mb-1 mobile:mr-1.5 mobile2XL:mr-2"
                :ref="
                  (el) =>
                    inputAttrs(attr) &&
                    (attrInputRef[index] = {
                      ref: el,
                      attr
                    })
                "
                :attr-content="attr"
                :default-value="
                  getTargetAttr(props.defaultValue, attr.attrCode, 'own_attr')
                "
                :attr-item="
                  getTargetAttr(props.product, attr.attrCode, 'own_attr')
                "
                :collapse-tags="!isFromForm(attr.attrKeyType)"
                @input-change="handleInputChange"
              >
                <template #affix>
                  <div
                    class="absolute right-0 link z-50 -top-2 mobile2XL:right-[-24px] mobile:right-[-24px]"
                  >
                    <expand-button
                      v-if="isFromForm(attr.attrKeyType)"
                      :expand="expandList[index]"
                      @click="handleViewFromForm(attr, index)"
                    ></expand-button>
                  </div>
                </template>
              </attr-input>
              <from-form
                v-if="isFromForm(attr.attrKeyType)"
                v-show="!!(attr.curStatus + 1) && expandList[index]"
                :key="rerenderingKey"
                :size="size"
                :attr-content="attr"
                :attr-item="
                  getTargetAttr(props.product, attr.attrCode, 'own_attr')
                "
                :default-value="
                  getTargetAttr(props.defaultValue, attr.attrCode, 'own_attr')
                "
                inner-class="flex"
              />
            </div>
            <span v-if="props.product[PARAMS_LABEL.ATTR_DIFF]">
              <div
                v-for="attr in props.product[PARAMS_LABEL.ATTR_DIFF].own_attr
                  .removed"
                class="text-white inline-flex items-center py-[5px] px-2 bg-red-300 rounded w-[155px] pc:mr-2 mb-1 mobile:w-[80px] mobile:mb-1 mobile2XL:w-[75px] mobile2XL:mb-1 mobile:mr-1.5 mobile2XL:mr-2 text-xs"
              >
                <el-icon :size="14"><Delete /></el-icon>
                <span class="ml-0.5 text-[0.7rem]">
                  {{ attr.attr_name }}[已删除][回填:{{ attr.attr_value }}]
                </span>
              </div>
            </span>
          </div>
        </div>
        <div
          v-if="withImage"
          :class="[
            'ml-4 relative mobile2XL:hidden',
            props.product[PARAMS_LABEL.MODEL].linePdf &&
            props.product[PARAMS_LABEL.MODEL].displayImage
              ? 'w-4/12'
              : 'w-[20%]'
          ]"
        >
          <div
            :class="[
              'grid ',
              props.product[PARAMS_LABEL.MODEL].linePdf &&
              props.product[PARAMS_LABEL.MODEL].displayImage
                ? 'grid-cols-2 gap-x-1'
                : 'grid-cols-1'
            ]"
          >
            <div
              v-if="props.product[PARAMS_LABEL.MODEL].displayImage"
              class="relative h-[80px] cursor-pointer"
              @click="
                open(props.product[PARAMS_LABEL.MODEL].displayImage, 'image')
              "
            >
              <el-image
                class="h-full w-full"
                fit="cover"
                :src="props.product[PARAMS_LABEL.MODEL].displayImage"
              ></el-image>
            </div>

            <div
              class="relative h-[80px] cursor-pointer"
              v-if="props.product[PARAMS_LABEL.MODEL].linePdf"
              @click="open(props.product[PARAMS_LABEL.MODEL].linePdf, 'image')"
            >
              <el-image
                class="h-full w-full"
                fit="cover"
                :src="props.product[PARAMS_LABEL.MODEL].linePdf"
              ></el-image>
            </div>
          </div>
          <span
            v-if="props.product[PARAMS_LABEL.MODEL].linePdf"
            class="text-xs absolute top-0 z-50 right-0"
          >
            <el-button
              size="small"
              type="primary"
              link
              @click="
                open(props.product[PARAMS_LABEL.MODEL].combineVideo, 'video')
              "
            >
              <div class="bg-white bg-opacity-80 px-2 py-0.5 rounded-sm">
                <span
                  class="icon-[ph--video] text-xl"
                  role="img"
                  aria-hidden="true"
                ></span>
              </div>
            </el-button>
          </span>
        </div>
      </div>
    </div>
    <slot></slot>
    <div
      v-if="
        safeParse(props.product[PARAMS_LABEL.MODEL].materialAttrList).length
      "
      :class="[
        'flex items-center material-wrapper pc:mb-1 pc:flex-col pc:items-start',
        size === 'small' && 'space-y-1'
      ]"
    >
      <div
        class="text-[0.8rem] -mt-0.5 mobile2XL:px-0 flex items-center mobile2XL:w-[1.5rem] mobile:w-[1.5rem] h-full text-gray-700 font-bold mobile2XL:text-sm mobile2XL:flex-col mobile:flex-col mobile2XL:-ml-0.5 pc:mb-1"
      >
        <span class="icon-[lets-icons--materials] mr-1" v-if="!isTablet"></span>
        <span
          class="w-3 pc:w-auto mobile2XL:text-xs mobile:text-xs mobile2XL:ml-0.5 mobile:ml-0.5"
          >材质</span
        >
      </div>
      <div class="flex flex-wrap mobile2XL:-ml-0.5">
        <div
          v-for="(attr, index) in materialDisplay"
          :key="attr.attrCode"
          class="mr-2 mb-1 relative"
        >
          <div v-show="getRegularAttr(attr)?.isShow !== 0">
            <attr-input
              @input-change="handleInputChange2"
              :attr-content="attr"
              :default-value="
                getTargetAttr(props.defaultValue, attr.attrCode, 'mate_attr')
              "
              :attr-item="
                getTargetAttr(props.product, attr.attrCode, 'mate_attr')
              "
              :input-props="{
                remarkFlag: true,
                customCheckClass:
                  'pc:w-[150px] mobile2XL:w-[65px] mobile:w-[75px] pc:min-w-[150px] mobile2XL:min-w-[65px] mobile:min-w-[75px] overflow-hidden',
                customCheckBoxGroupClass:
                  'bg-white border-solid border-[1px] border-gray-200 rounded-md pc:pl-2 pc:w-[155px] mobile:w-[77px] h-[30px] mobile:pl-1 mobile2XL:w-[80px] mobile2XL:pl-2'
              }"
            />
          </div>
          <div
            v-show="getRegularAttr(attr)?.isShow === 0"
            class="flex items-center mt-1 ml-1"
          >
            <div
              class="icon-[clarity--eye-hide-line] text-gray-400 text-sm"
              role="img"
              aria-hidden="true"
            ></div>
          </div>
          <el-button
            class="absolute -top-3 -right-3 !text-xs"
            size="small"
            type="danger"
            title="删除"
            :icon="DeleteFilled"
            text
            circle
            @click="
              materialDisplay = materialDisplay.filter((item) => item !== attr)
            "
            v-if="index !== 0"
          ></el-button>
        </div>
        <el-button
          type="primary"
          class="w-20 !h-7 mt-1"
          :icon="CirclePlus"
          v-if="
            safeParse(props.product[PARAMS_LABEL.MODEL].materialAttrList)
              .length > 1 &&
            materialDisplay.length <
              safeParse(props.product[PARAMS_LABEL.MODEL].materialAttrList)
                .length
          "
          @click="
            materialDisplay.push(
              safeParse(
                props.product[PARAMS_LABEL.MODEL].materialAttrList
              ).filter(
                (item) =>
                  !materialDisplay.some((i) => i.attrCode === item.attrCode)
              )[0]
            )
          "
          >新增</el-button
        >
        <span v-if="props.product[PARAMS_LABEL.ATTR_DIFF]">
          <div
            v-for="attr in props.product[PARAMS_LABEL.ATTR_DIFF].mate_attr
              .removed"
            class="text-white inline-flex items-center ml-2 py-[10px] px-2 bg-red-300 rounded pc:mr-2 mb-1 mobile:w-[80px] mobile:mb-1 mobile2XL:w-[75px] mobile2XL:mb-1 mobile:mr-1.5 mobile2XL:mr-2 text-xs"
          >
            <el-icon :size="14"><Delete /></el-icon>
            <span class="ml-0.5 text-[0.7rem]">
              {{ attr.attr_name }}[{{ attr.attr_code }}][已删除][回填:{{
                attr.attr_value
              }}]
            </span>
          </div>
        </span>
      </div>
    </div>
    <div
      v-if="safeParse(props.product[PARAMS_LABEL.MODEL].craftAttrList).length"
      class="flex items-start craft-wrapper space-y-1"
      :class="[
        safeParse(props.product[PARAMS_LABEL.MODEL].craftAttrList).length < 4
          ? 'flex-row'
          : 'flex-col'
      ]"
    >
      <div
        class="w-full flex space-y-0.5 items-center pc:flex-col pc:items-start"
      >
        <div
          class="text-[0.8rem] mobile2XL:px-0 flex items-center h-full text-gray-700 font-bold mobile2XL:mb-1 mobile2XL:text-sm mb-1 mobile2XL:flex-col mobile:flex-col mobile:mx-1 mobile2XL:mx-1"
        >
          <span class="icon-[tdesign--tools] mr-1" v-if="!isTablet"></span>
          <span
            class="w-3 pc:w-auto mobile2XL:text-xs mobile:text-xs mobile2XL:-mt-2"
            >工艺</span
          >
        </div>
        <craft
          :product="props.product"
          :crafts="safeParse(props.product[PARAMS_LABEL.MODEL].craftAttrList)"
          :default-value="props.defaultValue"
        />
        <span v-if="props.product[PARAMS_LABEL.ATTR_DIFF]">
          <div
            v-for="attr in props.product[PARAMS_LABEL.ATTR_DIFF].craft_attr
              .removed"
            class="text-white inline-flex items-center py-[10px] px-2 bg-red-300 rounded pc:mr-2 mb-1 mobile:w-[80px] mobile:mb-1 mobile2XL:w-[75px] mobile2XL:mb-1 mobile:mr-1.5 mobile2XL:mr-2 text-xs"
          >
            <el-icon :size="14"><Delete /></el-icon>
            <span class="ml-0.5 text-[0.7rem]">
              {{ attr.attr_name }}[{{ attr.attr_code }}][已删除][回填:{{
                attr.attr_value
              }}]
            </span>
          </div>
        </span>
      </div>
    </div>
    <div
      v-if="attrs.fromProd.length"
      class="flex items-center pc:flex-col pc:items-start"
    >
      <div
        class="text-[0.8rem] mt-1 mobile2XL:px-0 flex items-center mx-1 ml-1.5 h-full text-gray-700 font-bold mobile2XL:mb-1 mobile2XL:text-sm mb-1"
      >
        <span
          class="icon-[streamline--interface-setting-menu-2-alternate-button-parallel-horizontal-lines-menu-navigation-staggered-thick] mr-1"
          role="img"
          aria-hidden="true"
          v-if="!isTablet"
        ></span>
        <span class="w-3 pc:w-auto mobile:text-xs mobile2XL:text-xs">配件</span>
      </div>
      <div class="flex flex-col w-full mt-1.5 space-y-1">
        <div
          v-for="(attr, index) in attrs.fromProd"
          v-show="getRegularAttr(attr)?.isShow !== 0"
          :key="attr.attrCode"
          class="basis-full"
        >
          <attr-input
            class="w-full"
            :attr-content="attr"
            :default-value="
              getTargetAttr(props.defaultValue, attr.attrCode, 'own_attr')
            "
            :attr-item="getTargetAttr(props.product, attr.attrCode, 'own_attr')"
            :collapse-tags="!isFromForm(attr.attrKeyType)"
            @input-change="handleInputChange"
          >
            <!-- 打开弹窗 -->
            <template
              #footer="{ blur }"
              v-if="
                SELECT_TYPES.multi.includes(attr.attrIsMulti) &&
                context.view === 'popover'
              "
            >
              <el-button
                plain
                class="w-32"
                type="primary"
                :icon="CopyDocument"
                @click="handleConfirmMultipleSelect(attr, blur)"
                >打开弹窗</el-button
              >
            </template>

            <!-- 查看 -->
            <template #affix>
              <div class="absolute right-0 link z-50 -top-2">
                <expand-button
                  v-if="isFromForm(attr.attrKeyType)"
                  :expand="expandList[index]"
                  @click="handleViewFromForm(attr, index)"
                ></expand-button>
              </div>
            </template>
            <!-- <template #popoverContainer>
              <from-form
                ref="fromformRef"
                popup
                :attr-content="fromformAttr"
                :attr-item="
                  getTargetAttr(
                    props.product,
                    fromformAttr.attrCode,
                    'own_attr'
                  )
                "
                :default-value="
                  getTargetAttr(
                    props.defaultValue,
                    fromformAttr.attrCode,
                    'own_attr'
                  )
                "
              />
            </template> -->
          </attr-input>
          <!-- 不能用v-if 因为要确保所有的属性选中后都要初始化 -->
          <from-form
            v-if="isFromForm(attr.attrKeyType)"
            v-show="!!(attr.curStatus + 1) && expandList[index]"
            :key="rerenderingKey"
            :size="size"
            :attr-content="attr"
            :attr-item="getTargetAttr(props.product, attr.attrCode, 'own_attr')"
            :default-value="
              getTargetAttr(props.defaultValue, attr.attrCode, 'own_attr')
            "
            inner-class="flex flex-wrap"
          />
        </div>
      </div>
    </div>
  </div>
  <qy-dialog
    v-if="fromformOpen"
    v-model="fromformOpen"
    class="md:!w-[95%] overflow-hidden"
    layout="confirm"
    :title="fromformAttr.attrName + '-弹窗预览'"
    @confirm="handleFromformConfirm"
  >
    <from-form
      ref="fromformRef"
      popup
      :attr-content="fromformAttr"
      :attr-item="
        getTargetAttr(props.product, fromformAttr.attrCode, 'own_attr')
      "
      :default-value="
        getTargetAttr(props.defaultValue, fromformAttr.attrCode, 'own_attr')
      "
    />
  </qy-dialog>
</template>

<script setup name="SkuDetail" lang="jsx">
import attrInput from './components/attr-input'
import craft from './craft'
import { safeParse, getTargetAttr, getAttrs, resetInitStatus } from './utils'
import { useStore } from './context'
import fromForm from './components/from'
import proprietaryAttrInput from './proprietary-attr-input'
import {
  productInjectSymbol,
  sizeInjectSymbol,
  KEY_TYPE_ENUM,
  isFromformSymbol,
  SELECT_TYPES,
  PARAMS_LABEL
} from './constants'
import { isFromForm } from './utils'
import qyDialog from '@qiyin/components/qyDialog'
import { useCreateInstance } from '@lib/hooks'
import expandButton from './components/expand-button'
import { inject, nextTick, watch, watchEffect } from 'vue'
import {
  CirclePlus,
  CopyDocument,
  DeleteFilled,
  Plus,
  Select
} from '@element-plus/icons-vue'
import { difference } from 'lodash-es'
import { cloneDeep } from 'lodash-es'
import clsx from 'clsx'

const createInstance = useCreateInstance()

const props = defineProps({
  product: {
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
  displayAttr: {
    type: Boolean,
    default: true
  },
  isRootWidget: {
    type: Boolean,
    default: false
  }
})

provide(productInjectSymbol, readonly(props.product))
const size = inject(sizeInjectSymbol, props.size)
const isFromformFlag = inject(isFromformSymbol, false)

const emit = defineEmits(['craftChange'])
const { context } = useStore()
const attrInputRef = ref([])
const proprietaryAttrInputRef = ref()
const fromformRef = ref()
/**
 * 弹窗模式下选择的来源属性
 */
const fromformAttr = ref()
const fromformOpen = ref(false)
const expandList = ref(getExpandList(true))
const rerenderingKey = ref(1)
const materialDisplay = ref(
  safeParse(props.product[PARAMS_LABEL.MODEL].materialAttrList)[0]
    ? [safeParse(props.product[PARAMS_LABEL.MODEL].materialAttrList)[0]]
    : []
)
const inputAttrs = (attr) =>
  attr.attrKeyType === KEY_TYPE_ENUM.INTEGER ||
  attr.attrKeyType === KEY_TYPE_ENUM.TEXT

const withImage = computed(() => {
  return (
    (props.product[PARAMS_LABEL.MODEL].linePdf ||
      props.product[PARAMS_LABEL.MODEL].displayImage) &&
    !isFromformFlag
  )
})

const isTablet = ref(false)

const checkIsTablet = () => {
  isTablet.value = window.innerWidth < 701
}

onMounted(() => {
  // 页面加载时手动执行一次
  checkIsTablet()
  // 监听 resize
  window.addEventListener('resize', checkIsTablet)
})

onUnmounted(() => {
  // 卸载时移除监听，防止内存泄露
  window.removeEventListener('resize', checkIsTablet)
})

const propertyInputabledAttrs = computed(() => {
  if (!props.product[PARAMS_LABEL.MODEL].proprietaryAttrList) return []
  return safeParse(props.product[PARAMS_LABEL.MODEL].proprietaryAttrList).sort(
    (a, b) => {
      if (inputAttrs(a) && !inputAttrs(b)) return -1
      else if (!inputAttrs(a) && inputAttrs(b)) return 1
      else return 0
    }
  )
})

const attrs = computed(() => {
  return {
    fromProd: safeParse(
      props.product[PARAMS_LABEL.MODEL].proprietaryAttrList
    ).filter((attrVo) => attrVo.attrKeyType === KEY_TYPE_ENUM.FROM_PRODUCT),
    others: safeParse(
      props.product[PARAMS_LABEL.MODEL].proprietaryAttrList
    ).filter((attrVo) => attrVo.attrKeyType !== KEY_TYPE_ENUM.FROM_PRODUCT)
  }
})

watchEffect(() => {
  if (context.view === 'flat') {
    expandList.value = getExpandList(true)
  } else {
    expandList.value = getExpandList(false)
  }
})

function handleViewFromForm(attr, index) {
  if (context.view === 'flat') {
    expandList.value[index] = !expandList.value[index]
    return
  }

  fromformAttr.value = attr
  fromformOpen.value = true
}

watch(
  () => context.view,
  () => {
    fromformOpen.value = false
  }
)

function getExpandList(status) {
  return new Array(
    safeParse(props.product[PARAMS_LABEL.MODEL].proprietaryAttrList).length
  ).fill(status)
}

function open(url, type) {
  if (type === 'image') {
    const { destroy } = createInstance(
      <qyDialog
        size="small"
        class="md:!w-[95%]"
        onCancel={() => destroy()}
        layout={false}
      >
        <img class="w-full" src={url} />
      </qyDialog>
    )
  } else {
    const { destroy } = createInstance(
      <qyDialog
        size="small"
        class="md:!w-[95%]"
        onCancel={() => destroy()}
        layout={false}
      >
        <video autoplay controls class="w-full">
          <source src={url}></source>
        </video>
      </qyDialog>
    )
  }
}

function handleInputChange(attrContent, val, params) {
  if (!isFromForm(attrContent.attrKeyType)) return

  const { oldValue, newValue } = params
  const diff = difference(
    ...[oldValue, newValue].map((value) => value.split(',').filter(Boolean))
  )
  if (attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_ATTRS) {
    diff.forEach((code) =>
      resetInitStatus(
        attrContent.attrList.find((attr) => attr.attrCode === code)
      )
    )
  } else {
    diff.forEach((code) => {
      const prod = attrContent.productVoList.find(
        (prod) => prod.finishedProductCode === code
      )
      ;[
        ...safeParse(prod.craftAttrList),
        ...safeParse(prod.materialAttrList),
        ...safeParse(prod.proprietaryAttrList)
      ].forEach((attr) => resetInitStatus(attr))
    })
  }

  /**
   * 只有是手动切换值才会自动触发弹窗
   */
  if (!params.mouseEvent) return
  if (context.view !== 'popover' || !val.length) return

  if (SELECT_TYPES.single.includes(attrContent.attrIsMulti)) {
    fromformOpen.value = true
    fromformAttr.value = attrContent
  }
}

// 工艺属性 内 材质变化更新 emit一下 给父组件更新tooltip的提示内容
const handleInputChange2 = () => {
  emit('craftChange')
}

function getRegularAttr(attr) {
  const { regularAttr } = context
  return regularAttr.find(
    (i) =>
      i.finishedProductCode === props.product.prod_code &&
      i.attrCode === attr.attrCode
  )
}

function handleConfirmMultipleSelect(attrContent, blur) {
  fromformOpen.value = true
  fromformAttr.value = attrContent
  blur()
}

function handleFromformConfirm() {
  setTimeout(() => {
    fromformOpen.value = false
    fromformAttr.value = null
    rerenderingKey.value++
  })
}

function handleProprietaryAttrInputChange(val, inputabledAttrs) {
  if (val.split('\n').length > 1) {
    attrInputRef.value.forEach(({ ref }) => ref.setDefaultValue(true))
    return
  }
  const length = attrInputRef.value.length
  const vals = val
    ? val
        .split('*')
        .map((input) => input.trim())
        .concat(
          new Array(Math.max(length - val.split('*').length, 0)).fill(void 0)
        )
    : new Array(length).fill(void 0)

  vals.forEach((val, index) => {
    if (!inputabledAttrs[index]) return
    const currentRef = attrInputRef.value.find(
      (ref) => ref.attr.attrCode === inputabledAttrs[index].attrCode
    )
    if (currentRef && val) currentRef.ref.setValue(val)
    else currentRef.ref.setDefaultValue(true)
  })
}
</script>
<style lang="scss" scoped>
.attr__wrapper {
  div:nth-child(5n) {
    margin-right: 0px;
  }
}
</style>
