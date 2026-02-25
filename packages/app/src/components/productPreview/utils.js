export const KEY_TYPE_ENUM = {
  INTEGER: 'GC-INTEGER',
  TEXT: 'GC-TEXT',
  SINGLE_LIST: 'GC-SINGLE-LIST',
  FROM_ATTRS: 'GC-FROM-ATTRS',
  FROM_MK: 'GC-FROM-MK',
  FROM_PRODUCT: 'GC-FROM-PRODUCT',
  FROM_CRAFT: 'GC-FROM-CRAFT'
}

export const EMITTER_EVENTS = {
  PROPRIETARY_ATTR_INPUT_CONFIRM: 'proprietaryAttrInputConfirm',
  ATTRIBUTE_CHANGE: 'attributeChange'
}

export const ATTR_VALUE_CHANGE_TYPE = {
  PROPRIETARY_ATTR_CHANGE: 'proprietaryAttrChange',
  MATERIAL_ATTR_CHANGE: 'materialAttrChange',
}

export function safeParse(list) {
  return Array.isArray(list) ? list : []
}

export function getAttrs(attr) {
  return {
    attr_code: attr.attrCode,
    attr_is_multi: attr.attrIsMulti,
    attr_name: attr.attrName,
    attr_type: attr.attrKeyType,
    attr_value: attr.attrValueDefault,
    attr_unit: attr.attrUnit,
    select_attr_list: [],
    select_craft_list: [],
    select_product_list: [],
    select_sku_list: []
  }
}

export function getParams(product) {
  return {
    model: product,
    craft_attr: safeParse(product.craftAttrList).map(getAttrs),
    mate_attr: safeParse(product.materialAttrList).map(getAttrs),
    // safeParse(product.materialAttrList).map(mate => ({
    //   ...getAttrs(mate),
    //   select_sku_list: []
    // }))
    own_attr: safeParse(product.proprietaryAttrList).map(getAttrs),
    prod_code: product.finishedProductCode,
    prod_name: product.finishedProductName,
    prod_type: product.productTypeCode,
    widget_list: []
  }
}

export function getCraftParams(craft) {
  return {
    effect_craft_code: craft.effectCraftCode,
    effect_craft_name: craft.effectCraftName,
    remark: '',
    craft_required: craft.craftRequired,
    required_attr: [],
    own_attr: [],
    mate_attr: []
  }
}

export function getTargetAttr(product, code, key) {
  return product?.[key]?.find((attr) => attr.attr_code === code)
}

export function clone(src, seen = new Map()) {
  if (!src || typeof src !== 'object') return src

  if (seen.has(src)) return seen.get(src)
  let copy
  if (src.nodeType && 'cloneNode' in src) {
    // DOM Node
    copy = src.cloneNode(true)
    seen.set(src, copy)
  } else if (src instanceof Date) {
    // Date
    copy = new Date(src.getTime())
    seen.set(src, copy)
  } else if (src instanceof RegExp) {
    // RegExp
    copy = new RegExp(src)
    seen.set(src, copy)
  } else if (Array.isArray(src)) {
    // Array
    copy = new Array(src.length)
    seen.set(src, copy)
    for (let i = 0; i < src.length; i++) copy[i] = clone(src[i], seen)
  } else if (src instanceof Map) {
    // Map
    copy = new Map()
    seen.set(src, copy)
    for (const [k, v] of src.entries()) copy.set(k, clone(v, seen))
  } else if (src instanceof Set) {
    // Set
    copy = new Set()
    seen.set(src, copy)
    for (const v of src) copy.add(clone(v, seen))
  } else if (src instanceof Object) {
    // Object
    copy = {}
    seen.set(src, copy)
    for (const [k, v] of Object.entries(src)) copy[k] = clone(v, seen)
  } else {
    throw Error(`Unable to clone ${src}`)
  }

  return copy
}
