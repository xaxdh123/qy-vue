import { getAttrs, KEY_TYPE_ENUM, clone, EMITTER_EVENTS } from './utils'
import { emitter as eventBus } from './context'

export default function useValueChangeHandler() {
  function handleSingleListValueChange(attrItem, attrContent, value) {
    const val = value
      .map((i) =>
        attrContent.basicAttributeLimitList.find(
          (limit) => limit.attrLimitDevelopValue === i
        )
      )
      .map((attr) => ({
        attr_limit_display_value: attr.attrLimitDisplayValue,
        attr_limit_develop_value: attr.attrLimitDevelopValue
      }))

    attrItem.attr_value = value.join(',')
    attrItem.select_item_list = val
  }

  function handleFromAttrListValueChange(attrItem, attrContent, value) {
    const list = []
    for (const code of value) {
      const attr = attrContent.attrList.find((attr) => attr.attrCode === code)
      const index = attrItem.select_attr_list.findIndex(
        (attr) => attr.attr_code === code
      )
      // 如果已经有值了(编辑模式)，直接取值，否则初始化一个attr
      if (!attr) continue
      const item =
        index > -1 ? clone(attrItem.select_attr_list[index]) : getAttrs(attr)
      list.push(item)
    }

    attrItem.attr_value = value.join(',')
    attrItem.select_attr_list = list
  }

  function handleFromMaterialValueChange(attrItem, attrContent, value) {
    const [spuCode, ...skuCodes] = value
    const spu = attrContent.spuVoList.find(
      (spu) => spu.originMaterialSpuCode === spuCode
    )
    const skus = spu.selectSkus.filter((i) =>
      skuCodes.includes(i.originMaterialSkuCode)
    )

    attrItem.select_sku_list = skus.map((sku) => ({
      origin_material_sku_code: sku.originMaterialSkuCode,
      material_sku_name: sku.materialSkuName,
      material_spu_code: sku.materialSpuCode
    }))
    attrItem.attr_value = skuCodes.join(',')
  }

  function handleInputValueChange(attrItem, attrContent, value) {
    attrItem.attr_value = value
  }

  function handleFromProductValueChange(attrItem, attrContent, value) {
    attrItem.attr_value = value.join(',')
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
    eventBus.emit(EMITTER_EVENTS.ATTRIBUTE_CHANGE, {
      attrContent,
      attrItem,
      value
    })
    return handlerMappings[attrContent.attrKeyType]?.call(
      null,
      attrItem,
      attrContent,
      value
    )
  }

  return handleAttrValueChange
}
