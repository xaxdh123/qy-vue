<template>
  <form-control />
</template>

<script setup lang="jsx">
import { useAttrs, reactive, onMounted, nextTick } from 'vue'
import {
  inputNumber,
  inputText,
  inputSelect,
  inputMaterial,
  inputCheckboxGroup
} from './controls'
import { useStore } from '../context'
import clsx from 'clsx'
import {
  getShortPath,
  getShortestProduct,
  getShortestCraft,
  resolveEmpty
} from '../utils'
import {
  EMITTER_EVENTS,
  KEY_TYPE_ENUM,
  PARAMS_LABEL,
  productInjectSymbol,
  SELECT_TYPES,
  sizeInjectSymbol
} from '../constants'
import useTrigger from '../useTrigger'
import MaterialRemark from './material-remark'
import * as Rule from '../rule'
import { ElIcon, ElInput, ElRadio, ElTooltip } from 'element-plus'
import useValueChangeHandler, {
  attrItemValueDeserializer,
  valueChangeEffects
} from '../useValueChangeHandler'
import useRule from '../useRule'
import { CirclePlusFilled, WarningFilled } from '@element-plus/icons-vue'
import useAttrItem from '../useAttrItem'

const props = defineProps({
  attrContent: {
    type: Object,
    default: () => ({})
  },
  defaultValue: {
    type: Object,
    default: null
  },
  attrItem: {
    type: Object,
    default: null
  },
  inputProps: {
    type: Object,
    default: () => ({})
  },
  remarkFlag: {
    type: Boolean,
    default: false
  },
  customClass: {
    type: String,
    default: ''
  }
})

const product = getShortestProduct(props.attrItem)
const craft = getShortestCraft(props.attrItem)
const handleAttrValueChange = useValueChangeHandler()
/**
 * 只包含距离最近父部件之后的路径
 */ 
const shortPath = getShortPath(props.attrItem).join('.')

const controlRef = ref()

/**
 * 规则计算错误
 */
const ruleCalcErr = ref()
const innerState = reactive({
  checked: false,
  linkSelectValue: [],
  value: '',
  /**
   * link-control是否可选
   */
  selectabled: false
})

const attrs = useAttrs()
const slots = useSlots()
const isHorizontalSelect = SELECT_TYPES.horizontal.includes(
  props.attrContent.attrIsMulti
)

const {
  context: { unitMap, regularAttr, rules, emitter, hasDefaultValue, readonly }
} = useStore()
const size = inject(sizeInjectSymbol, attrs.size ?? 'default')
const emit = defineEmits(['input-change', 'label-click', 'keydownEnter'])

const setFocus = () => {
  controlRef.value?.setFocus?.()
}

const setSelectAllText = () => {
  controlRef.value?.selectAllText?.()
}

const setBlur = () => {
  controlRef.value?.blur?.()
}

defineExpose({
  setValue,
  setChange,
  setDefaultValue,
  setFocus,
  setSelectAllText
})

const targetRegularAttr = computed(() => {
  return regularAttr.find((attr) => {
    /**
     * 如果一个工艺下有重复的属性，比如TJFW1.BA-C和TJFW2.BA-C
     * 则会有一个attrPath判断该属性来自哪个父属性
     */
    if (attr.attrPath) {
      const attrPathList = attr.attrPath.split('.')
      return (
        shortPath.includes(attr.attrPath) &&
        attrPathList[attrPathList.length - 1] === props.attrContent.attrCode &&
        attr.attrCode === props.attrContent.attrCode &&
        attr.finishedProductCode === product.prod_code
      )
    }
    return (
      attr.finishedProductCode === product.prod_code &&
      attr.attrCode === props.attrContent.attrCode &&
      (craft ? attr.effectCraftCode === craft.effect_craft_code : true)
    )
  })
})

const {
  attrVersion,
  ATTR_VERSION,
  rules: { isRuleTriggerAttr, ruleCalcAttr, ruleTriggerDeps }
} = useAttrItem(product, props.attrItem, props.attrContent)

const ATTR_VERSION_MAPPINGS = {
  [ATTR_VERSION.NEW]: { style: '!text-green-500', getTooltip: () => '[新增]' },
  [ATTR_VERSION.UPDATED]: {
    style: '!text-yellow-500',
    getTooltip: (attrItem) => `[已修改][回填:${props.defaultValue.attr_value}]`
  },
  [ATTR_VERSION.REMOVED]: {
    style: '!text-red-500',
    getTooltip: () => '[已删除]'
  },
  [ATTR_VERSION.NORMAL]: { style: '', tooltip: '' }
}

watch(
  () => props.attrItem.attr_value,
  () => {
    const value = attrItemValueDeserializer(
      props.attrItem.attr_value,
      props.attrContent
    )
    valueChangeEffects(props.attrItem, props.attrContent, value)
    /**
     * 如果props.attrItem.attr_value值发生改变也会触发该侦听器
     * 所以要setValue同步内部的值达到响应式的效果
     */
    // setValue(value)
  },
  {
    immediate:
      /**
       * 若immediate为true，如果有一个来源产品中还有一个来源产品,
       * 最外层的来源产品弹窗关闭后再打开，里层的来源产品会重新触发watch
       * 导致重新初始化值从而触发bug
       * 所以要判断该属性有无初始化过，如果没初始化过则直接触发watch设置初始值，
       * 否则就用初始化过的属性里面的值
       */
      !props.attrItem[PARAMS_LABEL.INITED]
  }
)

function setRegularAttrValue() {
  if (!targetRegularAttr.value) return

  const value = attrItemValueDeserializer(
    targetRegularAttr.value.attrLimitDevelopValue,
    props.attrContent
  )

  if (!value) return
  setValue(value)
}

function setRuleValue(val) {
  const value = attrItemValueDeserializer(val, props.attrContent)
  if (!value) return
  setRuleStoreVal(value)
  const inputRef =
    props.attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_MK
      ? controlRef.value?.forwardRefs?.[
          isHorizontalSelect ? 'inputCheckboxGroup' : 'inputLinkControl'
        ]
      : controlRef.value

  inputRef?.setAnimate()

  setValue(value)
}

function setValue(val, params = {}) {
  if (props.attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_MK) {
    innerState.linkSelectValue = val
    if (isHorizontalSelect) {
      controlRef.value?.forwardRefs?.['inputCheckboxGroup'].setValue(
        val[1],
        params
      )
    } else {
      controlRef.value?.forwardRefs?.['inputLinkControl'].setValue(val, params)
    }
  } else {
    innerState.value = val
    controlRef.value?.setValue?.(val, params)
  }
}

function setRuleStoreVal(val) {
  if (isRuleTriggerAttr.value) rules.store[shortPath] = val
}

function setChange(val, params = {}) {
  setRuleStoreVal(val)
  const newValue = handleAttrValueChange(props.attrItem, props.attrContent, val)
  const oldValue = props.attrItem.attr_value
  props.attrItem.attr_value = newValue
  emit('input-change', props.attrContent, val, {
    ...params,
    oldValue,
    newValue
  })

  nextTick(() => {
    emitter.emit(EMITTER_EVENTS.ATTRIBUTE_CHANGE, {
      attrContent: props.attrContent,
      attrItem: props.attrItem,
      path: shortPath,
      value: val,
      product,
      craft,
      params
    })
  })
}

function getValue(reset) {
  /**
   * 如果是重置数据
   */
  if (reset) {
    return resolveEmpty(props.attrContent.attrValueDefault)
  }

  if (props.attrItem.attr_value) return props.attrItem.attr_value

  if (props.defaultValue) {
    return props.defaultValue.attr_value
  }

  return void 0
}

/**
 * 暂时无checked类型值 reset逻辑待添加
 * @param {*} reset
 */
function getChecked(reset) {
  if (props.defaultValue)
    return props.defaultValue.attr_code === props.attrContent.attrCode
  else return attrs.checked
}

function getLinkSelectValue(reset) {
  function getDefaultSpu() {
    const values = resolveEmpty(props.attrContent.attrValueDefault).split(',')
    const spu = props.attrContent.spuVoList?.find((spu) =>
      spu.selectSkus.map((sku) => sku.originMaterialSkuCode).includes(values[0])
    )
    if (!spu) {
      if (!props.attrContent?.spuVoList?.length) return []
      return [
        props.attrContent.spuVoList[0].originMaterialSpuCode,
        props.attrContent.spuVoList[0].selectSkus[0].originMaterialSkuCode
      ]
    }

    return [
      spu.originMaterialSpuCode,
      ...spu.selectSkus
        .filter((sku) => values.includes(sku.originMaterialSkuCode))
        .map((sku) => sku.originMaterialSkuCode)
    ]
  }

  if (reset) {
    return getDefaultSpu()
  }

  if (props.attrItem.attr_value) {
    const [spu] = props.attrItem.select_sku_list
    if (!spu) return getDefaultSpu()
    return [spu.material_spu_code, spu.origin_material_sku_code]
  }

  if (props.defaultValue) {
    return attrItemValueDeserializer(
      props.defaultValue.attr_value,
      props.attrContent
    )
  }
}

/**
 * @param {boolean} reset 是否是重置数据
 */

function innerStateInit(reset) {
  innerState.value = getValue(reset)
  innerState.checked = getChecked(reset)
  innerState.linkSelectValue = getLinkSelectValue(reset)
}

/**
 * @param {boolean} reset 是否是重置数据
 */
function setDefaultValue(reset) {
  innerStateInit(reset)
  if (targetRegularAttr.value) {
    setRegularAttrValue()
  } else {
    const setValueParams = {
      triggerRule: reset ? true : !props.defaultValue
    }
    if (props.attrContent.attrKeyType === KEY_TYPE_ENUM.FROM_MK) {
      setValue(innerState.linkSelectValue, setValueParams)
    } else {
      setValue(innerState.value, setValueParams)
    }
  }
}

function attachRuleAttrChangeEvent() {
  setRuleStoreVal(innerState.value)
  if (!rules || !ruleCalcAttr.value || targetRegularAttr.value) return
  if (!props.attrItem[PARAMS_LABEL.INITED] && !props.defaultValue) {
    /**
     * 如果该属性初始化过了，不再设置关联值
     * 防止设置了关联公式的来源产品/来源属性的属性在弹窗确认后重新渲染
     * 重复触发设置关联值而导致bug
     */
    handleSetRuleValue()
  }

  emitter.on(
    EMITTER_EVENTS.ATTRIBUTE_CHANGE,
    ({ attrContent, attrItem, value, path, params }) => {
      if (!attrContent) return
      const { triggerRule } = params
      if (
        path in rules.store &&
        ruleTriggerDeps.value.includes(path) &&
        triggerRule !== false
      ) {
        handleSetRuleValue()
      }
    }
  )
}

function handleSetRuleValue() {
  try {
    const value = Rule.ruleParser(
      ruleCalcAttr.value.developValueFormat,
      rules.store
    )
    setRuleValue(value)
    ruleCalcErr.value = null
  } catch (e) {
    console.log(`公式计算错误: ${ruleCalcAttr.value.developValueFormat}`)
    console.log(e.message)
    ruleCalcErr.value = e.message
    return
  }
}

function attachSetValueEvent() {
  emitter.on(EMITTER_EVENTS._SET_VALUE, ({ attrPath, value }) => {
    if (shortPath !== attrPath) return
    setValue(value + '')
  })
}

function getSpecifiedLimit(developValue) {
  return props.attrContent.basicAttributeLimitList.find(
    (limit) => limit.attrLimitDevelopValue === developValue
  )
}

onMounted(() => {
  setDefaultValue(false)
  attachSetValueEvent()
  attachRuleAttrChangeEvent()

  setTimeout(() => {
    props.attrItem[PARAMS_LABEL.INITED] = true
  })
})

useTrigger(() => {
  setDefaultValue(true)
})
function formControl() {
  const SelectControls = [
    KEY_TYPE_ENUM.SINGLE_LIST,
    KEY_TYPE_ENUM.FROM_ATTRS,
    KEY_TYPE_ENUM.FROM_MK,
    KEY_TYPE_ENUM.FROM_CRAFT,
    KEY_TYPE_ENUM.FROM_PRODUCT
  ]

  const { attrKeyType, attrIsMulti, basicAttributeLimitList, attrUnit } =
    props.attrContent
  const isDisable = props.attrContent.curStatus === -1
  /**
   * 工艺中的来源属性
   */
  const isFromformSlide = attrKeyType === KEY_TYPE_ENUM.FROM_ATTRS && craft

  const Control = (function (attrKeyType, attrIsMulti) {
    switch (attrKeyType) {
      case KEY_TYPE_ENUM.INTEGER:
        return inputNumber
      case KEY_TYPE_ENUM.TEXT:
        return inputText
      case KEY_TYPE_ENUM.FROM_MK:
        return inputMaterial
      case KEY_TYPE_ENUM.SINGLE_LIST:
      case KEY_TYPE_ENUM.FROM_PRODUCT:
        return isHorizontalSelect ? inputCheckboxGroup : inputSelect
      case KEY_TYPE_ENUM.FROM_CRAFT:
        return inputSelect
      case KEY_TYPE_ENUM.FROM_ATTRS:
        return isFromformSlide ? inputCheckboxGroup : inputSelect
    }
  })(attrKeyType, attrIsMulti)

  const suffix =
    attrUnit !== 'GC-NULL' ? unitMap[props.attrContent.attrUnit] : ''

  let inputProps = {
    suffix,
    disabled: !!targetRegularAttr.value || isDisable,
    size,
    readonly,
    label:
      props.attrContent.attrName +
      (attrVersion.value === ATTR_VERSION.NORMAL
        ? ''
        : `${ATTR_VERSION_MAPPINGS[attrVersion.value].getTooltip(
            props.attrITem
          )}`),
    value: innerState.value,
    onKeydownEnter: () => {
      setBlur()
      emitter.emit(EMITTER_EVENTS._PROPRIETARY_ATTR_INPUT_FOCUS)
      emit('keydownEnter')
    },
    ...props.inputProps
  }

  if (attrIsMulti > 0) {
    inputProps = {
      'collapse-tags': true,
      'collapse-tags-tooltip': true,
      ...inputProps,
      multiple: attrIsMulti > 0
    }
  }

  function UpdatedTooltip() {
    return (
      <ElTooltip
        class="box-item"
        effect="dark"
        content={
          attrVersion.value === ATTR_VERSION.UPDATED
            ? '已修改的材质属性，不赋默认值'
            : attrVersion.value === ATTR_VERSION.NEW
              ? '新增的材质属性，没有默认值'
              : ''
        }
        placement="top"
      >
        {{
          default() {
            return (
              <div class="ml-2">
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

  const SpanComponent = {
    input: props.attrContent.attrName.length > 2 ? ElTooltip : 'div',
    props:
      props.attrContent.attrName.length > 2
        ? {
            effect: 'dark',
            content: props.attrContent.attrName,
            placement: 'top'
          }
        : {
            class: clsx(
              'text-xs text-[var(--product-primary)] pc:w-[50px] pc:min-w-[50px] mobile:w-[11px] mobile:min-w-[11px] mobile2XL:w-[13px] mobile2XL:min-w-[13px] mr-1 flex justify-center items-center'
            )
          },
    slots:
      props.attrContent.attrName.length > 2
        ? {
            default: () =>
              h(
                'span',
                {
                  class: clsx(
                    'text-xs text-[var(--product-primary)] min-w-[50px] w-[50px] mobile2XL:w-[13px] mobile2XL:min-w-[13px] mobile:w-[11px] mobile:min-w-[11px] flex justify-center items-center mr-1 '
                  )
                },
                [
                  h(
                    'span',
                    { class: 'w-[50%] pc:ml-1' },
                    props.attrContent.attrName.slice(0, 2)
                  )
                ]
              )
          }
        : h(
            'span',
            {
              class: clsx('w-[50%] text-[var(--product-craft-group-title)]')
            },
            props.attrContent.attrName
          )
  }

  if (SelectControls.includes(attrKeyType)) {
    inputProps = {
      ...inputProps,
      options: basicAttributeLimitList.map((limit) => {
        return {
          value: limit.attrLimitDevelopValue,
          label: limit.attrLimitDisplayValue,
          image: limit.image
        }
      })
    }
  }

  if (attrKeyType === KEY_TYPE_ENUM.FROM_MK) {
    let SelectComponent
    if (isHorizontalSelect) {
      const options = props.attrContent.spuVoList
        .map((spu) => {
          return spu.selectSkus
        })
        .flat(1)
      // 材质------全部铺开选择
      SelectComponent = {
        input: 'inputCheckboxGroup',
        props: {
          ...inputProps,
          class: clsx(
            `flex flex-wrap pc:gap-x-3 pc:gap-y-1 mobile2XL:gap-y-0.5 mobile2XL:gap-x-1 mobile:px-0.5`
          ),
          multiple: SELECT_TYPES.multi.includes(attrIsMulti),
          options: options.map((sku) => {
            return {
              label: sku.materialSkuName,
              value: sku.originMaterialSkuCode,
              attrItem: props.attrItem
            }
          }),
          value: innerState.linkSelectValue?.[1],
          onChange: ([val], params) => {
            const target = options.find((i) => i.originMaterialSkuCode === val)
            const value = [target.materialSpuCode, val]
            setChange(value, params)
            innerState.linkSelectValue = value
          },
          readonly
        }
      }
    } else {
      // 材质------下拉框选择
      SelectComponent = {
        input: 'inputLinkControl',
        props: {
          readonly,
          label: props.attrContent.attrName,
          disabled: !!targetRegularAttr.value,
          options: props.attrContent.spuVoList.map((spu) => {
            return {
              value: spu.originMaterialSpuCode,
              label: spu.materialSpuName,
              disabled: !!spu.curStatus,
              children: spu.selectSkus.map((sku) => {
                return {
                  value: sku.originMaterialSkuCode,
                  label: sku.materialSkuName,
                  image: getSpecifiedLimit(sku.originMaterialSkuCode)?.image,
                  disabled: !!spu.curStatus
                }
              })
            }
          }),
          multiple: attrIsMulti > 0,
          'collapse-tags': true,
          'collapse-tags-tooltip': true,
          class: clsx([
            'sm:ml-0 pc:min-w-[155px] mobile2XL:min-w-[100px] mobile:min-w-[100px] ',
            craft
              ? 'flex-col pc:min-w-[210px] mt-[1px] mobile2XL:min-w-[140px] mobile:min-w-[140px]'
              : 'gap-x-3 gap-y-1 mobile2XL:gap-x-1 mobile:gap-x-1'
          ]),
          value: innerState.linkSelectValue,
          size: size || 'default',
          childProps: {
            disabled: !!targetRegularAttr.value
          },
          onChange(val, params) {
            setChange(val, params)
            innerState.linkSelectValue = val
          }
        }
      }
    }

    // 默认选中材质
    inputProps = {
      ...inputProps,
      props: {
        class: clsx(
          'flex items-center rounded py-1 ',
          isDisable ? 'bg-gray-100' : 'bg-[var(--product-material)]',
          craft ? 'flex ml-0.5 ' : ''
        )
      },
      controls: [
        {
          input:
            attrVersion.value !== ATTR_VERSION.NORMAL ? UpdatedTooltip : null
        },
        !craft && SpanComponent,
        SelectComponent,
        !isHorizontalSelect && {
          input: MaterialRemark,
          props: {
            size: 'small',
            attrItem: props.attrItem,
            readonly,
            class: clsx(
              'sm:mt-1 sm:ml-0 sm:mb-1 sm:!mx-0',
              size === 'small' ? 'ml-0' : 'ml-2'
            ),
            onChange(val) {
              if (props.attrItem.select_sku_list.length > 0) {
                props.attrItem.select_sku_list[0].remark = val
              }
            }
          }
        }
      ]
    }
  }

  if (isFromformSlide) {
    inputProps = {
      ...inputProps,
      onHandleLabelClick(item) {
        emit('label-click', item)
      }
    }
  }

  function RestComponents() {
    if (ruleCalcAttr.value) {
      return (
        <ElTooltip placement="top">
          {{
            default() {
              return (
                <span class="flex absolute -right-1 -top-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 26 26"
                  >
                    <circle
                      cx="4.9"
                      cy="7.4"
                      r="4.4"
                      fill="var(--product-primary)"
                    />
                    <circle
                      cx="18"
                      cy="15.5"
                      r="7.5"
                      fill="var(--product-primary)"
                    />
                  </svg>
                </span>
              )
            },
            content() {
              return (
                <div>
                  <div>
                    关联计算公式:{ruleCalcAttr.value.developValueFormat}
                  </div>
                  {ruleCalcErr.value ? (
                    <div>公式计算错误,{ruleCalcErr.value}</div>
                  ) : null}
                </div>
              )
            }
          }}
        </ElTooltip>
      )
    }
    return null
  }

  return (
    <div class="relative" data-attr-code={props.attrItem.attr_code}>
      <Control
        {...attrs}
        {...inputProps}
        wrapper-class={ATTR_VERSION_MAPPINGS[attrVersion.value].style}
        ref={(el) => (controlRef.value = el)}
        onChange={(val, params) => {
          /**
           * 所有input的change事件都会向上冒泡
           * 例如: 修改材质的remark也会收到onChange事件
           * 过滤原生change事件
           */
          if (val instanceof Event) return
          setChange(val, params)
          innerState.value = val
        }}
      >
        {{
          ...(slots.append
            ? {
                append({ item, checked }) {
                  return slots.append?.({ ...item, checked })
                }
              }
            : {}),
          ...slots
        }}
      </Control>
      {RestComponents()}
      {slots.affix?.()}
    </div>
  )
}
</script>
