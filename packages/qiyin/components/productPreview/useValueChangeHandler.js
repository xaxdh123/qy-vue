import {
  getAttrs,
  clone,
  addParentReference,
  addParentReferenceIte,
  addModelReferenceIte,
  formatParams
} from './utils'
import { useStore } from './context'
import { EMITTER_EVENTS, KEY_TYPE_ENUM, PARAMS_LABEL } from './constants'
import { nestedWidgets } from '@qiyin/utils'

export default function useValueChangeHandler() {
  function handleSingleListValueChange(attrItem, attrContent, value) {
    return value.join(',')
  }

  function handleFromAttrListValueChange(attrItem, attrContent, value) {
    return value.join(',')
  }

  function handleFromMaterialValueChange(attrItem, attrContent, value) {
    const [spuCode, ...skuCodes] = value
    return skuCodes.join(',')
  }

  function handleInputValueChange(attrItem, attrContent, value) {
    return value
  }

  function handleFromProductValueChange(attrItem, attrContent, value) {
    return value.join(',')
  }

  function handleAttrValueChange(attrItem, attrContent, value) {
    // 待解决：有时候input-checkbox会传来type为change的Event
    if (value instanceof Event) return
    const handlerMappings = {
      [KEY_TYPE_ENUM.SINGLE_LIST]: handleSingleListValueChange,
      [KEY_TYPE_ENUM.FROM_ATTRS]: handleFromAttrListValueChange,
      [KEY_TYPE_ENUM.FROM_MK]: handleFromMaterialValueChange,
      [KEY_TYPE_ENUM.FROM_PRODUCT]: handleFromProductValueChange,
      [KEY_TYPE_ENUM.INTEGER]: handleInputValueChange,
      [KEY_TYPE_ENUM.TEXT]: handleInputValueChange
    }

    return handlerMappings[attrContent.attrKeyType]?.call(
      null,
      attrItem,
      attrContent,
      value
    )
  }

  return handleAttrValueChange
}

/**
 * @param {*} attrItem
 * @param {*} attrContent
 * @param {*} value
 * @returns
 */
export function valueChangeEffects(attrItem, attrContent, value) {
  function handleSingleListValueChange(attrItem, attrContent, value) {
    const val = value
      .map((i) =>
        attrContent.basicAttributeLimitList.find(
          (limit) => limit.attrLimitDevelopValue === i
        )
      )
      .filter(Boolean) // 可能在limitList内找不到默认值
      .map((attr) => ({
        attr_limit_display_value: attr.attrLimitDisplayValue,
        attr_limit_develop_value: attr.attrLimitDevelopValue
      }))
    attrItem.select_item_list = val
  }

  function handleFromAttrListValueChange(attrItem, attrContent, value) {
    const list = []
    for (const code of value) {
      const attr = attrContent.attrList.find((attr) => attr.attrCode === code)
      const index = attrItem.select_attr_list.findIndex(
        (attr) => attr.attr_code === code
      )
      if (!attr) continue

      const item =
        index > -1 ? attrItem.select_attr_list[index] : getAttrs(attr)
      addParentReference(item, attrItem)
      list.push(item)
    }
    attrItem.select_attr_list = list
  }

  function handleFromMaterialValueChange(attrItem, attrContent, value) {
    if (!value) return
    const [spuCode, ...skuCodes] = value
    const spu = attrContent.spuVoList.find(
      (spu) => spu.originMaterialSpuCode === spuCode
    )
    const skus = spu.selectSkus.filter((i) =>
      skuCodes.includes(i.originMaterialSkuCode)
    )

    attrItem.select_sku_list = skus.map((sku) => ({
      remark: attrItem.select_sku_list.length
        ? attrItem.select_sku_list[0].remark
        : '',
      origin_material_sku_code: sku.originMaterialSkuCode,
      material_sku_name: sku.materialSkuName,
      material_spu_code: sku.materialSpuCode,
      // 显示材质名称spu
      material_spu_name: spu.materialSpuName
    }))
  }

  function handleFromProductValueChange(attrItem, attrContent, value) {
    if (!value) return
    const list = []
    for (const code of value) {
      const index = attrItem.select_product_list.findIndex(
        (prod) => prod.prod_code === code
      )

      const productVo = attrContent.productVoList.find(
        (prod) => prod.finishedProductCode === code
      )
      if (!productVo) continue

      const formattedProduct = []
      const nestWidgets = nestedWidgets(
        productVo?.widgetList ?? [],
        productVo.finishedProductCode
      )
      const productDetail = {
        ...productVo,
        children: nestWidgets
      }

      formatParams(formattedProduct, [productDetail])

      const item =
        index > -1
          ? clone(attrItem.select_product_list[index])
          : formattedProduct[0]

      addModelReferenceIte([item], [productDetail])
      addParentReferenceIte([item], attrItem)
      list.push(item)
    }
    attrItem.select_product_list = list
  }

  function noop() {}

  function handleAttrValueChange(attrItem, attrContent, value) {
    const handlerMappings = {
      [KEY_TYPE_ENUM.SINGLE_LIST]: handleSingleListValueChange,
      [KEY_TYPE_ENUM.FROM_ATTRS]: handleFromAttrListValueChange,
      [KEY_TYPE_ENUM.FROM_MK]: handleFromMaterialValueChange,
      [KEY_TYPE_ENUM.FROM_PRODUCT]: handleFromProductValueChange,
      [KEY_TYPE_ENUM.INTEGER]: noop,
      [KEY_TYPE_ENUM.TEXT]: noop
    }
    return handlerMappings[attrContent.attrKeyType]?.call(
      null,
      attrItem,
      attrContent,
      value
    )
  }

  return handleAttrValueChange(attrItem, attrContent, value)
}

/**
 * 将格式化后的值转换为原始值
 * 例: 来源材质值 "MK-1-ZZM" -> ['MP-ZZM', 'MK-1-ZZM']
 * @param {*} value
 * @param {*} attrContent
 */
export function attrItemValueDeserializer(value, attrContent) {
  switch (attrContent.attrKeyType) {
    case KEY_TYPE_ENUM.FROM_MK: {
      const spu = attrContent.spuVoList.find((spu) =>
        spu.selectSkus.map((sku) => sku.originMaterialSkuCode).includes(value)
      )
      if (!spu) return null

      return [spu.originMaterialSpuCode, value]
    }
    case KEY_TYPE_ENUM.FROM_ATTRS:
    case KEY_TYPE_ENUM.SINGLE_LIST:
    case KEY_TYPE_ENUM.FROM_PRODUCT:
      return value.split(',')
    case KEY_TYPE_ENUM.INTEGER:
    case KEY_TYPE_ENUM.TEXT:
      return value
  }
}
