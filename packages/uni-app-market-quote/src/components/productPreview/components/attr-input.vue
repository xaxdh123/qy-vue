<template>
  <form-control />
</template>

<script setup>
import { h, useAttrs, reactive } from 'vue'
import { inputNumber, inputText, inputSelect, inputCompose } from './controls'
import { useStore } from '../context'
import { KEY_TYPE_ENUM } from '../utils'
const props = defineProps({
  attrContent: {
    type: Object,
    default: () => ({})
  },
  defaultValue: {
    type: Object,
    default: null
  }
})

const innerState = reactive({
  checked: false,
  linkSelectValue: [],
  value: '',
  /**
   * link-control是否可选
   */
  selectAble: false
})

const attrs = useAttrs()

const emit = defineEmits(['input-change'])

const getValue = () => {
  let value = props.attrContent.attrValueDefault
  if (props.defaultValue) {
    value = props.defaultValue.attr_value
  }
  return value
}

const getChecked = () => {
  if (props.defaultValue)
    return props.defaultValue.attr_code === props.attrContent.attrCode
  else return attrs.checked
}

const getLinkSelectValue = () => {
  if (!props.defaultValue) {
    const values = props.attrContent.attrValueDefault.split(',')

    const spu = props.attrContent.spuVoList?.find((spu) =>
      spu.selectSkus.map((sku) => sku.originMaterialSkuCode).includes(values[0])
    )
    if (!spu) return []
    return [
      spu.originMaterialSpuCode,
      spu.selectSkus
        .filter((sku) => values.includes(sku.originMaterialSkuCode))
        .map((sku) => sku.originMaterialSkuCode)
    ]
  }
  const selected = props.defaultValue?.select_sku_list.map((s) => ({
    spu: s.material_spu_code,
    sku: s.origin_material_sku_code
  }))
  if (!selected?.length) return []
  else return [selected[0].spu, ...selected.map((i) => i.sku)]
}

onBeforeMount(() => {
  innerState.value = getValue()
  innerState.checked = getChecked()
  innerState.linkSelectValue = getLinkSelectValue()
})

function formControl() {
  const selectControl = [
    KEY_TYPE_ENUM.SINGLE_LIST,
    KEY_TYPE_ENUM.FROM_ATTRS,
    KEY_TYPE_ENUM.FROM_MK,
    KEY_TYPE_ENUM.FROM_CRAFT,
    KEY_TYPE_ENUM.FROM_PRODUCT
  ]
  const setChange = (val) => emit('input-change', props.attrContent, val)
  const { attrKeyType, attrIsMulti, basicAttributeLimitList, attrUnit } =
    props.attrContent
  const isDisable = props.attrContent.curStatus === -1
  const control = (function (attrKeyType) {
    switch (attrKeyType) {
      case KEY_TYPE_ENUM.INTEGER:
        return inputNumber
      case KEY_TYPE_ENUM.TEXT:
        return inputText
      case KEY_TYPE_ENUM.FROM_MK:
        return inputCompose
      case KEY_TYPE_ENUM.SINGLE_LIST:
      case KEY_TYPE_ENUM.FROM_ATTRS:
      case KEY_TYPE_ENUM.FROM_PRODUCT:
      case KEY_TYPE_ENUM.FROM_CRAFT:
        return inputSelect
    }
  })(attrKeyType)

  // const suffix =
  //   attrUnit !== 'GC-NULL' ? context.unitMap[props.attrContent.attrUnit] : ''

  let inputProps = {
    disabled: isDisable,
    ...attrs,
    label: props.attrContent.attrName,
    value: innerState.value
  }

  if (attrIsMulti > 0) {
    inputProps = {
      'collapse-tags': true,
      'collapse-tags-tooltip': true,
      ...inputProps,
      multiple: attrIsMulti > 0
    }
  }

  if (selectControl.includes(attrKeyType)) {
    inputProps = {
      ...inputProps,
      options: basicAttributeLimitList.map((limit) => {
        return {
          value: limit.attrLimitDevelopValue,
          label: limit.attrLimitDisplayValue
        }
      })
    }
  }

  if (attrKeyType === KEY_TYPE_ENUM.FROM_MK) {
    // 默认选中材质
    inputProps = {
      ...inputProps,
      props: {
        class: `
                ${isDisable ? 'bg-gray-100' : 'bg-green-100'} flex items-center
                rounded-md
                ${attrs.size === 'small' ? 'pl-1 pr-2 py-1' : 'px-3 py-1'}
              `
      },
      controls: [
        {
          input: 'span',
          props: {
            class: 'text-xs whitespace-nowrap'
          },
          slots: props.attrContent.attrName
        },
        {
          input: 'inputLinkControl',
          props: {
            options: props.attrContent.spuVoList.map((spu) => {
              return {
                value: spu.originMaterialSpuCode,
                label: spu.materialSpuName,
                disabled: !!spu.curStatus,
                children: spu.selectSkus.map((sku) => {
                  return {
                    value: sku.originMaterialSkuCode,
                    label: sku.materialSkuName,
                    disabled: !!spu.curStatus
                  }
                })
              }
            }),
            multiple: attrIsMulti > 0,
            'collapse-tags': true,
            'collapse-tags-tooltip': true,
            class: 'ml-1 w-full',
            value: innerState.linkSelectValue,
            size: attrs.size || 'default',
            onChange(val) {
              setChange(val)
            }
          }
        }
      ]
    }
  }

  return h(control, {
    ...attrs,
    ...inputProps,
    onChange(val) {
      setChange(val)
    }
  })
}
</script>
