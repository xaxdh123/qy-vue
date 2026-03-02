<template>
  <div
    class="text-[length:var(--product-craft-font-size)] text-[color:var(--product-primary)] min-w-[50px] w-[50px] mobile:min-w-[15px] mobile:w-[15px] mobile2XL:min-w-[15px] mobile2XL:w-[15px] flex justify-center items-center"
    :class="props.craft?.attrName ? 'block' : 'hidden'"
  >
    <div class="flex justify-center items-center w-[50%] ml-1">
      <el-tooltip
        v-if="props?.craft?.attrName?.length > (isTablet ? 2 : 4)"
        effect="dark"
        :content="props.craft.attrName"
        placement="top"
      >
        {{
          props.craft.attrName?.length > (isTablet ? 2 : 4)
            ? props.craft.attrName.slice(0, isTablet ? 2 : 4)
            : props.craft.attrName
        }}
      </el-tooltip>
      <span v-else>{{ props.craft.attrName }}</span>
    </div>
  </div>
  <div class="inline-flex items-start flex-col">
    <!-- 左上角公式计算图标 -->
    <span
      class="rounded relative text-[length:var(--product-craft-font-size)] text-center sm:px-0 whitespace-nowrap cursor-point z-[9]"
      :class="[
        props.craft.curStatus === -1
          ? 'bg-gray-100 text-gray-500'
          : ` sm:bg-transparent sm:text-[14px] sm:font-bold`
      ]"
    >
      <el-tooltip placement="top" v-if="ruleCalcAttr">
        <template #default>
          <span class="flex absolute -right-3 -top-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 26 26"
            >
              <circle cx="4.9" cy="7.4" r="4.4" fill="var(--product-primary)" />
              <circle cx="18" cy="15.5" r="7.5" fill="var(--product-primary)" />
            </svg>
          </span>
        </template>
        <template #content>
          <div>
            <div>关联计算公式:{{ ruleCalcAttr.developValueFormat }}</div>
            <div v-if="ruleCalcErr">公式计算错误,{{ ruleCalcErr }}</div>
          </div>
        </template>
      </el-tooltip>
    </span>

    <!-- 横向选择 -->
    <div
      class="inline-flex flex-wrap px-1 gap-x-3 gap-y-1 mobile2XL:gap-x-1 mobile2XL:pl-0.5 mobile2XL:pr-0"
      v-if="SELECT_TYPES.horizontal.includes(props.craft.attrIsMulti)"
    >
      <UpdatedTooltip v-if="attrVersion !== ATTR_VERSION.NORMAL" />
      <craft-item
        v-for="(craft, index) in groupCraftItems"
        v-show="isMulti || expand || index < 3 ? true : false"
        :key="craft.effect_craft_code"
        :label="craft.effect_craft_code"
        :is-multi="isMulti"
        :product="props.product"
        :craft-limit="getSpecifiedCraftLimit(craft.effect_craft_code)"
        :group-select-crafts="groupSelectCrafts"
        :mutex-crafts="getMutexCrafts(craft.effect_craft_code)"
        :craft-vo="getCraftVo(craft.effect_craft_code)"
        :craft-item="getTargetCraftItem(craft.effect_craft_code)"
        :default-value="getDefaultValue(craft.effect_craft_code)"
        :disabled="
          props.craft.curStatus === -1 ||
          (isRegularCraftGroup && isCraftRequired(craft))
        "
        :regular-attrs="
          getCraftRegularAttrs(getCraftVo(craft.effect_craft_code))
        "
        @select-change="craftChange"
        @open-popover="getOpenedPopoverCraftVo"
        :opened="
          openedPopoverCraftVo?.effectCraftCode === craft.effect_craft_code
        "
      >
        {{ craft.effect_craft_name }}
      </craft-item>
      <!-- <el-button
        size="small"
        v-if="!expand && groupCraftItems.length > 3 && !isMulti"
        @click="expand = true"
        :icon="MoreFilled"
      >
      </el-button>
      <el-button
        size="small"
        v-if="expand && groupCraftItems.length > 3 && !isMulti"
        @click="expand = false"
        :icon="ArrowLeft"
      >
      </el-button> -->
    </div>

    <!-- 竖向选择 -->
    <div v-else class="inline-flex flex-wrap">
      <craft-item
        v-for="(craft, index) in craftItemsData"
        select-type="vertical"
        :key="craft.effect_craft_code"
        :label="craft.effect_craft_name"
        :product="props.product"
        :craft-item="getTargetCraftItem(craft.effect_craft_code)"
        :craft-limit="getSpecifiedCraftLimit(craft.effect_craft_code)"
        :group-select-crafts="groupSelectCrafts"
        :craft-vo="getCraftVo(craft.effect_craft_code)"
        :default-value="getDefaultValue(craft.effect_craft_code)"
        :disabled="
          props.craft.curStatus === -1 ||
          (isRegularCraftGroup && isCraftRequired(craft))
        "
        @select-change="craftChange"
        :opened="craft.isOpen"
        :class="[
          index == groupCraftItems.length - 1
            ? 'ml-[4px] mr-[4px] mb-1'
            : 'ml-[4px] mr-[8px] mb-1'
        ]"
      >
        {{ craft.effect_craft_name }}
      </craft-item>
      <inputSelectGroup
        :value="craftItemsData"
        :multiple="isMulti"
        :disabled="props.craft.curStatus === -1"
        :options="selectOptions"
        class="px-0.5 input-select-craftItem"
        always-show-label
        value-type="object"
        value-key="effect_craft_code"
        @clear="handleClear"
        @change="handleSelectCraft"
        @focus="handleSelectFocus"
        @blur="handleSelectBlur"
      >
        <template #label-suffix="{ option }">
          <div>
            <span
              v-if="getMutexCrafts(option.value.effect_craft_code).length"
              class="bg-sky-400 text-white rounded pl-1 pr-2 py-1 ml-2 text-[11px]"
            >
              <span>互斥</span>

              <span class="ml-1">
                {{
                  getMutexCrafts(option.value.effect_craft_code)
                    .map(
                      (craft) =>
                        `${craft.craftGroup.attr_name}:${craft.craft.craftItem.effect_craft_name}`
                    )
                    .join('、')
                }}
              </span>
            </span>
            <span
              v-if="getCraftVo(option.value.effect_craft_code)?.requiredAttrRel"
              class="bg-green-400 text-white rounded pl-1 pr-2 py-1 ml-2 text-[11px]"
            >
              必选
            </span>
            <span
              v-if="
                getCraftRegularAttrs(getCraftVo(option.value.effect_craft_code))
                  .length
              "
              class="bg-yellow-400 text-white rounded pl-1 pr-2 py-1 ml-2 text-[11px]"
            >
              固定属性
            </span>
          </div>
        </template>

        <template #prefix-icon v-if="!selectFocus">
          <span
            class="icon-[solar--round-alt-arrow-down-outline] text-[#cdced3]"
            role="img"
            aria-hidden="true"
          ></span>
        </template>

        <template #after-icon v-if="!selectFocus">
          <span
            class="icon-[solar--close-circle-outline] text-[#838486] cursor-pointer text-sm mr-[1px]"
            @click="handleClear"
            role="img"
            aria-hidden="true"
          ></span>
        </template>

        <template #tag>
          <div
            :class="selectFocus ? 'ml-2' : 'ml-6'"
            class="select-none text-[#606266]"
            v-if="craftItemsData.length"
          >
            {{
              selectFocus
                ? craftItemsData.length
                : `已选中 ${craftItemsData.length} 个`
            }}
          </div>
          <div
            v-if="!selectFocus && !craftItemsData.length"
            class="select-none text-[#606266] ml-[19px]"
          >
            多选
          </div>
        </template>
      </inputSelectGroup>
      <!-- <el-button
          v-if="craftItemsData.length"
          @click.stop="handleClear"
          :icon="Delete"
          link
          type="danger"
          size="small"
          >清除</el-button
        > -->
    </div>
  </div>
</template>

<script setup name="CraftGroup" lang="jsx">
import craftItem from './craft-item'
import { craftSortNoSymbol, PARAMS_LABEL, SELECT_TYPES } from '../constants'
import { useStore } from '../context'
import {
  clone,
  getCraftParamsByVo,
  getShortestCraft,
  getShortestProduct,
  getShortPath,
  safeParse
} from '../utils'
import {
  CirclePlusFilled,
  Delete,
  WarningFilled
} from '@element-plus/icons-vue'
import inputSelectGroup from '../components/controls/input-select-group'
import useTrigger from '../useTrigger'
import { EMITTER_EVENTS, KEY_TYPE_ENUM } from '../constants'
import { MoreFilled, ArrowLeft } from '@element-plus/icons-vue'
import useRule from '../useRule'
import * as Rule from '../rule'
import { nextTick, watchEffect } from 'vue'
import { difference, uniq } from 'lodash-es'
import { cloneDeep } from 'lodash-es'
import useAttrItem from '../useAttrItem'
import { ElIcon } from 'element-plus'

const props = defineProps({
  craft: {
    type: Object,
    default: () => ({})
  },
  craftAttrItem: {
    type: Object,
    default: null
  },
  defaultValue: {
    type: Object,
    default: null
  },
  product: {
    type: Object,
    default: () => ({})
  },
  multi: {
    type: Boolean,
    default: true
  },
  allSelectCrafts: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['change'])
const { context } = useStore()

const selectFocus = ref(false)

const expand = ref(true)

defineExpose({
  /**
   * 当前工艺的互斥工艺选中后移除当前工艺
   * @param {*} craftVo
   */
  removeMutexCrafts(craftVo) {
    if (!craftItemsData.value.length) return
    const mutexCrafts = []

    for (const craftItem of craftItemsData.value) {
      const mutex = getMutexCrafts(craftItem.effect_craft_code)

      if (!mutex.length) continue

      if (mutex[0].currentCraftVo.effectCraftCode === craftVo.effectCraftCode) {
        continue
      }

      mutexCrafts.push(...mutex)
    }
    if (!mutexCrafts.length) return
    craftItemsData.value = craftItemsData.value.filter((craftItem) => {
      return !mutexCrafts.some(
        (craft) =>
          craft.currentCraftVo.effectCraftCode === craftItem.effect_craft_code
      )
    })
  }
})

/**
 * 本质上craft-group也是一个attr-item
 */
const {
  attrVersion,
  ATTR_VERSION,
  rules: { isRuleTriggerAttr, ruleCalcAttr, ruleTriggerDeps }
} = useAttrItem(props.product, props.craftAttrItem, props.craft)

const isMulti = computed(() => {
  return props.craft.attrIsMulti > 0
})

/**
 * 规则计算错误
 */
const ruleCalcErr = ref()
/**
 * 全部工艺列表
 */
const allCraftItems = getAllCraftItems()
/**
 * 已选中的工艺列表
 */
const craftItemsData = ref(getSelectCrafts())
const checkList = computed(() =>
  craftItemsData.value.map((craft) => craft.effect_craft_code)
)
const groupSelectCrafts = computed(() => checkList.value.map(getCraftVo))

const groupCraftItems = computed(() =>
  props.craft.basicAttributeLimitList.map((limit) =>
    getCraftParamsByVo(
      getCraftVo(limit.attrLimitDevelopValue),
      props.craftAttrItem
    )
  )
)

const isRegularCraftGroup = computed(() => {
  // console.log(props.craft.attrCode, context, props)
  return context.regularAttr.some((attr) => {
    // console.log(attr)
    return (
      !attr.effectCraftCode &&
      attr.attrCode === props.craft.attrCode &&
      attr.finishedProductCode === product.prod_code
    )
  })
})

const isCraftRequired = (craft) => {
  return context.regularAttr.some((attr) => {
    return attr.attrLimitDevelopValue.includes(craft.effect_craft_code)
  })
}

const shortPath = getShortPath(props.craftAttrItem).join('.')
const product = getShortestProduct(props.craftAttrItem)
const craft = getShortestCraft(props.craftAttrItem)

useTrigger(() => {
  craftItemsData.value = getSelectCrafts(true)
})

const selectOptions = computed(() => {
  return groupCraftItems.value.map((craft) => ({
    label: craft.effect_craft_name,
    value: craft,
    disabled: checkDisabled(craft),
    image: getSpecifiedCraftLimit(craft.effect_craft_code)?.image ?? null
  }))
})

watchEffect(() => {
  craftItemsData.value.forEach((craft) => {
    // 筛选select_item_list
    // 1. 找到当前工艺匹配的规则属性，find找到即终止，无匹配则跳过
    const matchRegularAttr = context.regularAttr.find(
      (attr) =>
        craft.effect_craft_code === attr.effectCraftCode && attr.isDisable == 1
    )
    if (!matchRegularAttr || !matchRegularAttr.attrLimitDevelopValue) return

    // 2. 找到当前工艺中匹配的自有属性，无匹配则跳过
    const matchOwnAttr = craft.own_attr.find(
      (ownAttr) => ownAttr.attr_code === matchRegularAttr.attrCode
    )
    // 来源属性另外处理
    if (!matchOwnAttr || matchOwnAttr.attr_type == KEY_TYPE_ENUM.FROM_ATTRS)
      return

    const targetValue = matchRegularAttr.attrLimitDevelopValue

    // 【原有需求】过滤select_item_list，移除匹配值的项
    matchOwnAttr.select_item_list = matchOwnAttr.select_item_list.filter(
      (item) => item.attr_limit_develop_value !== targetValue
    )

    // 【新增需求】处理attr_value（逗号字符串），移除匹配值
    if (matchOwnAttr.attr_value) {
      // 转数组→过滤→转回逗号字符串，兼容空值/单值/多值
      matchOwnAttr.attr_value = matchOwnAttr.attr_value
        .split(',') // 转数组
        .filter((item) => item.trim() !== targetValue) // 过滤匹配值（trim兼容空格）
        .join(',') // 转回逗号字符串
    }
  })
  props.craftAttrItem.attr_value = craftItemsData.value
    .map((craft) => craft.effect_craft_code)
    .join(',')

  props.craftAttrItem.select_craft_list = craftItemsData.value

  // console.log(props.craftAttrItem.attr_name, {
  //   craftItemsData: craftItemsData.value,
  //   regularAttr: context.regularAttr,
  //   props: props
  // })
})

const isTablet = ref(false)

const checkIsTablet = () => {
  isTablet.value = window.innerWidth < 701
}

onMounted(() => {
  craftItemsData.value.forEach((craftItem) => {
    craftChangeEmitter(craftItem, true)
  })
  attachRuleAttrChangeEvent()
  checkIsTablet()
  window.addEventListener('resize', checkIsTablet)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkIsTablet)
})

function attachRuleAttrChangeEvent() {
  if (!context.rules || !ruleCalcAttr.value || isRegularCraftGroup.value) return
  if (!props.craftAttrItem[PARAMS_LABEL.INITED]) handleSetRuleValue()
  context.emitter.on(
    EMITTER_EVENTS.ATTRIBUTE_CHANGE,
    ({ attrContent, attrItem, oldValue, params }) => {
      /**
       * 如果传出来的是attr-input的初始化赋值事件
       * 并且工艺组已经初始化过了(来源表单弹窗点确认后再打开会触发这种条件)
       * 则不再设置规则值
       */

      if (params.triggerRule === false) return
      if (params.initEvent && props.craftAttrItem[PARAMS_LABEL.INITED]) return
      if (!attrContent) return
      const key = getShortPath(attrItem).join('.')

      if (
        (key in context.rules.store && ruleTriggerDeps.value.includes(key)) ||
        ['新增值', '取消值', '原始值'].some((i) =>
          ruleCalcAttr.value.developValueFormat.includes(i)
        )
      ) {
        handleSetRuleValue(oldValue)
      }
    }
  )
}

function handleSetRuleValue(oldValue) {
  try {
    const value = Rule.ruleParser(
      ruleCalcAttr.value.developValueFormat,
      context.rules.store,
      { oldValue, attrItem: props.craftAttrItem }
    )
    /**
     * type: a代表附加, b代表重新选中, c代表取消选中
     */
    if (!value) return

    let [type, codes] = value.split(':')
    const craftCodes = codes
      .split(',')
      .filter(Boolean)
      .map((i) => i?.trim())

    const craftItems = []
    for (const code of craftCodes) {
      const index = craftItemsData.value.findIndex(
        (craft) => craft.effect_craft_code === code
      )

      if (index <= -1) {
        const craftItem = allCraftItems.find(
          (craft) => craft.effect_craft_code === code
        )
        craftItems.push(craftItem)
      } else {
        craftItems.push(craftItemsData.value[index])
      }
    }

    if (type === 'a') {
      for (const item of craftItems) {
        const index = craftItemsData.value.findIndex(
          (craft) => craft.effect_craft_code === item.effect_craft_code
        )
        if (index <= -1) {
          craftItemsData.value.push(item)
        }
      }
    } else if (type === 'b') {
      craftItemsData.value = craftItems
    } else if (type === 'c') {
      craftItemsData.value = craftItemsData.value.filter((craftItem) => {
        return !craftCodes.includes(craftItem.effect_craft_code)
      })
    }

    ruleCalcErr.value = null
  } catch (e) {
    console.log(`公式计算错误: ${ruleCalcAttr.value.developValueFormat}`)
    console.trace(e.message)
    ruleCalcErr.value = e.message
    return
  }
}

function handleSelectAllCrafts(val) {
  if (val) {
    handleSelectCraft(groupCraftItems.value)
  } else {
    handleSelectCraft([])
  }
}

function getCraftVo(code) {
  return props.craft.craftVoList.find((i) => i.effectCraftCode === code)
}

function handleSelectCraft(val) {
  /**
   * 如果是多选框选择工艺
   */
  if (val.length > craftItemsData.value.length) {
    const [diff] = difference(
      val.map((i) => i.effect_craft_code),
      craftItemsData.value.map((i) => i.effect_craft_code)
    )
    emit('change', true, getCraftVo(diff), props.craftAttrItem)
  }

  // 判断是否为新增项并添加isOpen属性
  const processedVal = val.map((item) => {
    const isNewItem = !craftItemsData.value.some(
      (existing) => existing.effect_craft_code === item.effect_craft_code
    )
    return {
      ...item,
      isOpen: isNewItem
    }
  })

  craftItemsData.value = processedVal.slice().sort((a, b) => {
    return a[craftSortNoSymbol] - b[craftSortNoSymbol]
  })

  // emit('change', value, craftVo, props.craftAttrItem)
}

/**
 * @param craftItem {选中的工艺}
 * @param value {选中或取消勾选}
 */
function craftChangeEmitter(craftItem, value, oldValue) {
  if (isRuleTriggerAttr.value)
    context.rules.store[shortPath] = props.craftAttrItem.attr_value

  context.emitter.emit(EMITTER_EVENTS.CRAFT_CHANGE, {
    craftAttrItem: props.craftAttrItem,
    craftItem,
    value,
    oldValue,
    craftGroup: craftItemsData.value
  })

  context.emitter.emit(EMITTER_EVENTS.ATTRIBUTE_CHANGE, {
    attrContent: props.craft,
    attrItem: props.craftAttrItem,
    path: shortPath,
    value: props.craftAttrItem.attr_value,
    oldValue,
    product,
    craft,
    params: {}
  })
}

function getAllCraftItems() {
  return (
    props.craft?.craftVoList?.map((craftVo) => {
      // 1. 精简所有前置条件为一个判断式，消除多层嵌套
      // 2. 增加craftVo空值保护，避免读取effectCraftCode报错
      const needPassRegularAttr =
        context.regularAttr.length > 0 &&
        craftVo?.effectCraftCode &&
        context.regularAttr.some(
          (item) => item.effectCraftCode === craftVo.effectCraftCode
        )

      // 3. 三元表达式简化分支调用，逻辑更直观
      return needPassRegularAttr
        ? getCraftParamsByVo(craftVo, props.craftAttrItem, context.regularAttr)
        : getCraftParamsByVo(craftVo, props.craftAttrItem, context.regularAttr)
    }) || []
  ) // 4. 空值兜底，避免craftVoList为undefined时返回null
}

function getSelectCrafts(reset = false) {
  function _getRegularCrafts() {
    const codes = []
    for (const craftVo of props.craft.craftVoList) {
      const regularAttrs = getCraftRegularAttrs(craftVo)
      if (
        regularAttrs.some(
          (i) =>
            (i.effectCraftCode == craftVo.effectCraftCode &&
              i.isDisable != 1) ||
            (i.attrLimitDevelopValue == craftVo.effectCraftCode &&
              i.isDisable != 1)
        )
      )
        codes.push(craftVo.effectCraftCode)
    }
    return codes
  }
  function _getCodes() {
    /**
     * 如果已经初始化过并且不是重置数据（展开或弹窗操作重新渲染组件）
     * 则直接取已有的数据，否则进行初始化操作
     */
    if (props.craftAttrItem[PARAMS_LABEL.INITED] && !reset) {
      return props.craftAttrItem.attr_value
        ? props.craftAttrItem.attr_value.split(',')
        : []
    }

    /**
     * 可能回填值下面的select_craft_list其中某个工艺已经没了而导致bug
     * 必须是最新的attr-item才能赋回填值
     */
    if (
      !reset &&
      props.defaultValue &&
      attrVersion.value === ATTR_VERSION.NORMAL
    ) {
      return props.defaultValue.select_craft_list.map(
        (craft) => craft.effect_craft_code
      )
    }

    const regularCraftCodes = _getRegularCrafts()
    if (regularCraftCodes.length) return regularCraftCodes

    let codes = []

    codes = props.craft.attrValueDefault
      ? props.craft.attrValueDefault.split(',')
      : []
    codes.push(...getRequiredCraftCodes())

    codes = codes.filter((code) => getCraftVo(code))

    return uniq(codes)
  }

  const codes = _getCodes()

  props.craftAttrItem[PARAMS_LABEL.INITED] = true
  const craftItems = codes.map((code) => {
    return getCraftItem(code)
  })
  craftItems.sort((a, b) => a[craftSortNoSymbol] - b[craftSortNoSymbol])
  return craftItems
}

function getCraftItem(craftCode) {
  /**
   * 如果已经有这个工艺了，直接返回
   * 否则新建一个craftItem实例
   */
  const { select_craft_list } = props.craftAttrItem
  const index = select_craft_list.findIndex(
    (craftItem) => craftItem.effect_craft_code === craftCode
  )
  if (index > -1) return select_craft_list[index]

  const craftItem = allCraftItems.find(
    (craft) => craft.effect_craft_code === craftCode
  )
  return craftItem
}

function getRequiredCraftCodes() {
  const required = props.craft.craftVoList.filter(
    (craftVo) => craftVo.requiredAttrRel
  )
  return required.map((craft) => craft.effectCraftCode)
}

function getCraftRegularAttrs(craftVo) {
  return [
    // ...context.regularAttr.filter((attr) =>
    //   [
    //     craftVo.requiredAttrRel,
    //     ...safeParse(craftVo.materialCraftAttrRels),
    //     ...safeParse(craftVo.proprietaryCraftAttrRels)
    //   ]
    //     .filter(Boolean)
    //     .map((craftAttr) => craftAttr.attrCode)
    //     .includes(attr.attrCode)
    // ),
    ...context.regularAttr.filter((attr) => {
      if (attr.finishedProductCode !== props.product.prod_code) return false
      /**
       * 如果effectCraftCode为null，则说明固定的是工艺组，否则是固定工艺组下的工艺
       */
      if (!attr.effectCraftCode) {
        const codes = attr.attrLimitDevelopValue.split(',')
        return codes.includes(craftVo.effectCraftCode)
      }

      return attr.effectCraftCode === craftVo.effectCraftCode
    })
  ]
}

const ATTR_VERSION_MAPPINGS = {
  [ATTR_VERSION.NEW]: { style: '!text-green-500', getTooltip: () => '新增' },
  [ATTR_VERSION.UPDATED]: {
    style: '!text-yellow-500',
    getTooltip: (attrItem) => `[已修改][默认:${props.defaultValue.attr_value}]`
  },
  [ATTR_VERSION.REMOVED]: {
    style: '!text-red-500',
    getTooltip: () => '已删除'
  },
  [ATTR_VERSION.NORMAL]: { style: '', tooltip: '' }
}

function UpdatedTooltip() {
  return (
    <ElTooltip
      class="box-item"
      effect="dark"
      content={
        attrVersion.value === ATTR_VERSION.UPDATED
          ? '已修改的工艺属性，不赋默认值，回填：' +
            props.defaultValue.attr_value
          : attrVersion.value === ATTR_VERSION.NEW
          ? '新增的工艺属性，没有默认值'
          : ''
      }
      placement="top"
    >
      {{
        default() {
          return (
            <div class="ml-2 mt-4">
              {attrVersion.value === ATTR_VERSION.UPDATED ? (
                <ElIcon
                  class={ATTR_VERSION_MAPPINGS[ATTR_VERSION.UPDATED].style}
                >
                  <WarningFilled />
                </ElIcon>
              ) : attrVersion.value === ATTR_VERSION.NEW ? (
                <ElIcon class={ATTR_VERSION_MAPPINGS[ATTR_VERSION.NEW].style}>
                  <CirclePlusFilled />
                </ElIcon>
              ) : null}
            </div>
          )
        }
      }}
    </ElTooltip>
  )
}

function getTargetCraftItem(craftCode) {
  return craftItemsData.value.find(
    (craft) => craft.effect_craft_code === craftCode
  )
}

function craftChange(value, craftVo) {
  if (context.readonly) return
  const oldValue = props.craftAttrItem.attr_value
  const index = craftItemsData.value.findIndex(
    (i) => i.effect_craft_code === craftVo.effectCraftCode
  )
  const craft = getCraftItem(craftVo.effectCraftCode)
  if (value) {
    if (index > -1) return
    if (isMulti.value) {
      const sortIndex =
        craftItemsData.value.findIndex(
          (i) => i[craftSortNoSymbol] > craft[craftSortNoSymbol]
        ) ?? 0
      craftItemsData.value.splice(
        sortIndex === -1 ? craftItemsData.value.length : sortIndex,
        0,
        craft
      )
    } else {
      craftItemsData.value = [craft]
    }
  } else {
    if (index <= -1) return
    craftItemsData.value.splice(index, 1)
  }
  emit('change', value, craftVo, props.craftAttrItem)

  setTimeout(() => {
    craftChangeEmitter(craft, value, oldValue)
  })
}

function getSpecifiedCraftLimit(craftCode) {
  return props.craft.basicAttributeLimitList.find(
    (limit) => limit.attrLimitDevelopValue === craftCode
  )
}

function handleClear() {
  craftItemsData.value = getRequiredCraftCodes().map((code) => {
    return getCraftParamsByVo(getCraftVo(code), props.craftAttrItem)
  })
}

function getDefaultValue(attrLimitDevelopValue) {
  if (!props.defaultValue) return
  return props.defaultValue.select_craft_list.find(
    (craft) => craft.effect_craft_code === attrLimitDevelopValue
  )
}

function checkDisabled(craft) {
  const craftVo = getCraftVo(craft.effect_craft_code)

  if (getCraftRegularAttrs(craftVo).length) return true
  if (props.craft.curStatus === -1 || craftVo.curStatus === -1) return true
  if (craftVo.requiredAttrRel) return true

  return false
}

function getMutexCrafts(craftCode) {
  const mutexCrafts = []
  const currentCraftVo = getCraftVo(craftCode)

  if (!currentCraftVo?.effectCraftMutexRels.length) return mutexCrafts
  for (const craftGroup of props.allSelectCrafts) {
    for (const craft of craftGroup.selectCrafts) {
      const { craftItem, craftVo } = craft
      if (
        currentCraftVo.effectCraftMutexRels
          .map((i) => i.mutexCraftCode)
          .includes(craftVo.effectCraftCode)
      ) {
        mutexCrafts.push({
          currentCraftVo,
          craft,
          craftGroup: craftGroup.craftGroup
        })
      }
    }
  }
  return mutexCrafts
}

const handleSelectFocus = () => {
  selectFocus.value = true
}

const handleSelectBlur = () => {
  selectFocus.value = false
}

const openedPopoverCraftVo = ref(null)
const getOpenedPopoverCraftVo = (craftVo) => {
  openedPopoverCraftVo.value = craftVo
}

// const sortedCraftItems = computed(() => {
//   return craftItemsData.value.slice().sort((a, b) => {
//     return a[craftSortNoSymbol] - b[craftSortNoSymbol]
//   })
// })
</script>
<style lang="scss" scoped>
:deep(.el-select__wrapper) {
  width: 160px;
  height: 30px;
  font-size: 12px;
  border-radius: 6px;
}
</style>
