import { cloneDeep, isEqual } from 'lodash-es'
import { craftSortNoSymbol, KEY_TYPE_ENUM, PARAMS_LABEL } from './constants'
import { nestedWidgets } from '@qiyin/utils'
import { toRaw } from 'vue'

export { KEY_TYPE_ENUM }

export const SYSTEM_FLAG = {
  MARKET: 0b00000100,
  ERP: 0b00000010,
  QUOTE: 0b00000001
}

export function hasPermission(status, system) {
  return status & SYSTEM_FLAG[system]
}

export function safeParse(list) {
  return Array.isArray(list) ? list : []
}

export function getForm(form, removeProperty) {
  const cloned = clone(form)
  removePrivateParams(cloned, removeProperty)
  return cloned
}

export function isFromForm(attrKeyType) {
  return [KEY_TYPE_ENUM.FROM_PRODUCT, KEY_TYPE_ENUM.FROM_ATTRS].includes(
    attrKeyType
  )
}

export function getAttrs(attr, regularAttrs) {
  // 1. 初始化默认值：处理原始默认值（保留原有resolveEmpty）
  let attrValueDefault = resolveEmpty(attr.attrValueDefault)
  const matchRegularAttr =
    Array.isArray(regularAttrs) && regularAttrs.length
      ? regularAttrs.find(
          (item) => item.attrCode === attr.attrCode && item.isDisable === 1
        )
      : null

  if (matchRegularAttr) {
    const { attrLimitDevelopValue } = matchRegularAttr
    // 有目标删除值 + 原默认值非空，才执行处理
    if (attrLimitDevelopValue && attrValueDefault) {
      // 先保存原始值，用于后续对比：判断是否真的删除了值
      const originalValue = attrValueDefault
      // 执行过滤移除逻辑（和原有一致）
      attrValueDefault = originalValue
        .split(',')
        .filter((item) => item.trim() !== attrLimitDevelopValue.trim())
        .join(',')
      // 关键判断：过滤后和原始值一致 → 没删掉任何值 → 直接置空
      if (attrValueDefault === originalValue) {
        attrValueDefault = ''
      }
    }
  }

  // console.log('getAttrs', attrValueDefault)
  return {
    attr_code: attr.attrCode,
    attr_is_multi: attr.attrIsMulti,
    attr_name: attr.attrName,
    attr_type: attr.attrKeyType,
    attr_value: attrValueDefault,
    attr_unit: attr.attrUnit,
    select_item_list: [],
    select_attr_list: [],
    select_craft_list: [],
    select_product_list: [],
    select_sku_list: [],
    [PARAMS_LABEL.ATTR_MODEL]: attr
  }
}

export function getParams(product) {
  return {
    craft_attr: safeParse(product.craftAttrList).map(getAttrs),
    mate_attr: safeParse(product.materialAttrList).map(getAttrs),
    own_attr: safeParse(product.proprietaryAttrList).map(getAttrs),
    prod_code: product.finishedProductCode,
    prod_name: product.finishedProductName,
    prod_type: product.productTypeCode,
    widget_list: []
  }
}

export function getCraftParams(craft, parent) {
  return {
    [PARAMS_LABEL.PARENT]: parent,
    effect_craft_code: craft.effectCraftCode,
    effect_craft_name: craft.effectCraftName,
    remark: '',
    craft_required: craft.craftRequired,
    required_attr: [],
    own_attr: [],
    mate_attr: []
  }
}

export function getCraftParamsByVo(craftVo, parent, regularAttrs) {
  const craftItem = {
    ...getCraftParams(craftVo, parent),
    required_attr: craftVo.requiredAttrRel
      ? [getAttrs(craftVo.requiredAttrRel, regularAttrs)]
      : [],
    own_attr: safeParse(craftVo.proprietaryCraftAttrRels).map((attr) => ({
      ...getAttrs(attr, regularAttrs)
    })),
    mate_attr: safeParse(craftVo.materialCraftAttrRels).map((attr) => ({
      ...getAttrs(attr, regularAttrs)
    })),
    [craftSortNoSymbol]: craftVo.sortNo
  }

  craftItem.mate_attr.forEach((attr) => addParentReference(attr, craftItem))
  craftItem.own_attr.forEach((attr) => addParentReference(attr, craftItem))
  craftItem.required_attr.forEach((attr) => addParentReference(attr, craftItem))

  return craftItem
}

export function formatParams(list, products, defaultData) {
  function mergeProduct(product, defaultValue, diff) {
    for (const list of ['own_attr', 'mate_attr', 'craft_attr']) {
      const allAttrsCodes = ['added', 'modified', 'removed']
        .map((key) => {
          return diff[list][key]
        })
        .flat(1)
        .map((attr) => attr.attr_code)

      for (const attrItem of product[list]) {
        if (!allAttrsCodes.includes(attrItem.attr_code)) {
          const index = product[list].findIndex((i) => i === attrItem)
          const defaultIndex = defaultValue[list].findIndex(
            (i) => i.attr_code === attrItem.attr_code
          )
          product[list].splice(
            index,
            1,
            toRaw(defaultValue[list][defaultIndex])
          )
        }
      }
    }
  }

  const ret = []
  for (const product of products) {
    let params, target
    if (!defaultData) {
      params = getParams(product)
      addModelReference(params, product)
    } else {
      target = defaultData.find(
        (prod) => prod.prod_code === product.finishedProductCode
      )
      if (target[PARAMS_LABEL.MODEL].updateVersion === product.updateVersion) {
        params = cloneDeep(target)
        params.widget_list = []
      } else {
        /**
         * 如果产品版本不一样，则要找出产品下一样版本的属性直接赋值
         * 不一样的则重新初始化
         */
        params = getParams(product)
        addModelReference(params, product)
        const diff = productDiff(target, params)
        params[PARAMS_LABEL.ATTR_DIFF] = diff
        mergeProduct(params, target, diff)
      }
    }

    if (product?.children?.length) {
      formatParams(
        params.widget_list,
        product.children,
        target?.widget_list ?? null
      )
    }

    ret.push(params)
  }
  list.push(...ret)
  return list
}

export function resolveEmpty(value) {
  return value === '$$_EMPTY' || value.includes('$$_CLEAR') ? '' : value
}

export function resetInitStatus(attrContent) {
  Reflect.deleteProperty(attrContent, PARAMS_LABEL.INITED)

  if (attrContent.attrList?.length) {
    attrContent.attrList.forEach((attr) => resetInitStatus(attr))
  }

  if (attrContent.productVoList?.length) {
    attrContent.productVoList.forEach((product) => {
      ;[
        ...safeParse(product.craftAttrList),
        ...safeParse(product.materialAttrList),
        ...safeParse(product.proprietaryAttrList)
      ].forEach((attr) => resetInitStatus(attr))
    })
  }
}

export function removePrivateParams(
  list,
  removeProperty = [PARAMS_LABEL.PARENT, PARAMS_LABEL.MODEL]
) {
  const r = (list) => removePrivateParams(list, removeProperty)
  for (const item of list) {
    removeProperty.forEach((prop) => Reflect.deleteProperty(item, prop))
    if (isProdItem(item)) {
      r(item.widget_list)
      r(item.own_attr)
      r(item.mate_attr)
      r(item.craft_attr)
    }

    if (isAttrItem(item)) {
      r(item.select_attr_list)
      r(item.select_craft_list)
      r(item.select_product_list)
    }

    if (isCraftItem(item)) {
      r(item.own_attr)
      r(item.mate_attr)
      r(item.required_attr)
    }
  }
}

export function getShortPath(item) {
  const path = getPath(item)
  const product = getShortestProduct(item)
  if (!product) return []
  return path.slice(path.findIndex((i) => i === product.prod_code))
}

export function getPath(item) {
  const path = [getItemCode(item)]
  let i = item
  while ((i = i[PARAMS_LABEL.PARENT])) {
    path.unshift(getItemCode(i))
  }
  return path
}

export function getShortestProduct(item) {
  if (isProdItem(item)) return item
  while ((item = item[PARAMS_LABEL.PARENT])) {
    if (isProdItem(item)) return item
  }

  return null
}

export function getShortestCraft(item) {
  if (isCraftItem(item)) return item
  while ((item = item[PARAMS_LABEL.PARENT])) {
    if (isCraftItem(item)) return item
  }

  return null
}

function getItemCode(item) {
  if (isProdItem(item)) return item.prod_code
  if (isAttrItem(item)) return item.attr_code
  if (isCraftItem(item)) return item.effect_craft_code
}

export function isProdItem(item) {
  return Reflect.has(item, 'prod_code')
}

export function isAttrItem(item) {
  return Reflect.has(item, 'attr_code')
}

export function isCraftItem(item) {
  return Reflect.has(item, 'effect_craft_code')
}

export function addParentReferenceIte(form, parent = null) {
  for (const product of form) {
    addParentReference(product, parent)
    product.craft_attr.forEach((attr) =>
      addAttrItemParentReference(attr, product)
    )
    product.mate_attr.forEach((attr) =>
      addAttrItemParentReference(attr, product)
    )
    product.own_attr.forEach((attr) =>
      addAttrItemParentReference(attr, product)
    )
    addParentReferenceIte(product.widget_list, product)
  }
}

export function addAttrItemParentReference(attrItem, product) {
  addParentReference(attrItem, product)

  attrItem.select_attr_list.forEach((attr) =>
    addAttrItemParentReference(attr, attrItem)
  )
  attrItem.select_craft_list.forEach((attr) =>
    addCraftItemParentReference(attr, attrItem)
  )
  attrItem.select_product_list.forEach((attr) =>
    addParentReferenceIte([attr], attrItem)
  )
}

export function addCraftItemParentReference(craftItem, product) {
  addParentReference(craftItem, product)

  craftItem.own_attr.forEach((attr) =>
    addAttrItemParentReference(attr, craftItem)
  )
  craftItem.mate_attr.forEach((attr) =>
    addAttrItemParentReference(attr, craftItem)
  )
  craftItem.required_attr.forEach((attr) =>
    addAttrItemParentReference(attr, craftItem)
  )
}

export function addModelReferenceIte(widgets = [], productVoList) {
  for (const widget of widgets) {
    const vo = productVoList.find(
      (vo) => vo.finishedProductCode === widget.prod_code
    )
    addModelReference(widget, vo)

    addModelReferenceIte(widget.widget_list, vo.children)
  }
}

export function getAttrValue(attrItem) {
  const value = attrItem.attr_value?.split(',')
  if (!value) {
    return {
      itemList: [],
      value: []
    }
  }
  if (attrItem.attr_type === KEY_TYPE_ENUM.SINGLE_LIST) {
    const itemList = value
      .map((val) =>
        attrItem.select_item_list.find(
          (i) => i.attr_limit_develop_value === val
        )
      )
      .filter(Boolean)
    return {
      itemList,
      value: itemList.map((i) => i.attr_limit_display_value)
    }
  } else if (attrItem.attr_type === KEY_TYPE_ENUM.FROM_MK) {
    const itemList = value
      .map((val) =>
        attrItem.select_sku_list.find((i) => i.origin_material_sku_code === val)
      )
      .filter(Boolean)

    return {
      itemList,
      value: itemList.map(
        (i) => `${i.material_spu_name}-${i.material_sku_name}`
      )
    }
  } else if (attrItem.attr_type === KEY_TYPE_ENUM.FROM_CRAFT) {
    const itemList = value
      .map((val) =>
        attrItem.select_craft_list.find((i) => i.effect_craft_code === val)
      )
      .filter(Boolean)
    return {
      itemList,
      value: itemList.map((i) => i.effect_craft_name)
    }
  } else if (attrItem.attr_type === KEY_TYPE_ENUM.FROM_PRODUCT) {
    const itemList = value
      .map((val) =>
        attrItem.select_product_list.find((i) => i.prod_code === val)
      )
      .filter(Boolean)
    return {
      itemList,
      value: itemList.map((i) => i.prod_name)
    }
  } else if (attrItem.attr_type === KEY_TYPE_ENUM.FROM_ATTRS) {
    const itemList = value
      .map((val) => attrItem.select_attr_list.find((i) => i.attr_code === val))
      .filter(Boolean)
    return {
      itemList,
      value: itemList.map((i) => i.attr_name)
    }
  } else {
    return {
      itemList: value,
      value
    }
  }
}

export function addModelReference(product, productVo) {
  product[PARAMS_LABEL.MODEL] = productVo
}

export function addParentReference(attr, parent) {
  attr[PARAMS_LABEL.PARENT] = parent
}

export function getTargetAttr(product, code, key) {
  return product?.[key]?.find((attr) => attr.attr_code === code) ?? null
}

const timer = new Map()
export function setAnimate(ref) {
  const wrapper = ref.value.querySelector('.el-input__wrapper')
  if (!wrapper) return
  wrapper.classList.add('!bg-teal-50', 'transition-all')
  wrapper
    .querySelector('.el-input__inner')
    .classList.add('!text-teal-500', 'font-bold')
  clearTimeout(timer.get(ref))
  timer.set(
    ref,
    setTimeout(() => {
      wrapper.classList.remove('!bg-teal-50')
      wrapper
        .querySelector('.el-input__inner')
        .classList.remove('!text-teal-500', 'font-bold')
    }, 2000)
  )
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
    for (const [k, v] of Object.entries(src)) {
      /**
       * 防止model parent等引用被替换
       */
      if (Object.values(PARAMS_LABEL).includes(k)) {
        copy[k] = v
      } else copy[k] = clone(v, seen)
    }
  } else {
    throw Error(`Unable to clone ${src}`)
  }

  return copy
}

/**
 * 从 craftItem 对象中获取当前选中的值。
 *
 * 该方法根据传入的工艺信息对象（craftItem）提取其中需要展示或使用的当前选中值，
 * 例如可能包括选中项的属性、编号、状态等信息。
 *
 * @param {Object} craftItem - 单个工艺信息对象或材质对象或工艺组对象。
 * @returns {Array} arr - 当前选中的值数组，格式如下：
 * [
 *   {
 *     label: '',  // 标签
 *     value: '',  // 值
 *     type: '',   // 类型
 *     children: [] // 子项
 *   }
 * ]
 */
export function getCraftItemValue(craftItem) {
  let arr = []

  if (!craftItem) return

  if (craftItem?.own_attr?.length) {
    // 属性从单个工艺属性中获取

    craftItem.own_attr.map((li) => {
      switch (li?.attr_type) {
        case KEY_TYPE_ENUM.SINGLE_LIST:
          if (!li.select_item_list?.length) break
          li.select_item_list.forEach((li2) => {
            arr.push({
              label: li2.attr_limit_display_value,
              value: li2.attr_limit_develop_value,
              type: !isNaN(Number(li2.attr_limit_develop_value))
                ? 'value'
                : 'text'
            })
          })
          break
        case KEY_TYPE_ENUM.FROM_ATTRS:
          if (!li.select_attr_list?.length) break
          li.select_attr_list.forEach((li2) => {
            let obj = {}
            obj.label = li2.attr_name
            obj.value = li2.attr_value
            obj.type = !isNaN(Number(li2.attr_value)) ? 'value' : 'text'
            if (li2.select_attr_list && li2.select_attr_list.length > 0) {
              obj.children = li2.select_attr_list.map((item) => ({
                label: item.attr_name,
                value: item.attr_value,
                type: !isNaN(Number(item.attr_value)) ? 'value' : 'text'
              }))
            }
            arr.push(obj)
          })
          break
        case KEY_TYPE_ENUM.INTEGER:
          arr.push({
            label: li.attr_name,
            value: li.attr_value,
            type: !isNaN(Number(li.attr_value)) ? 'value' : 'text'
          })
          break
        case KEY_TYPE_ENUM.FROM_PRODUCT:
          if (!li.select_product_list?.length) break
          li.select_product_list.forEach((li2) => {
            if (li2.mate_attr && li2.mate_attr.length > 0) {
              li2.mate_attr.forEach((li3) => {
                if (li3.select_sku_list && li3.select_sku_list.length > 0) {
                  li3.select_sku_list.forEach((li4) => {
                    arr.push({
                      label: li4.material_sku_name,
                      value: li4.origin_material_sku_code,
                      type: !isNaN(Number(li4.material_sku_name))
                        ? 'value'
                        : 'text'
                    })
                  })
                }
              })
            }
          })
          break
        default:
          break
      }
    })
  } else {
    // 属性从工艺组或材质组中获取

    switch (craftItem?.attr_type) {
      case KEY_TYPE_ENUM.FROM_MK:
        if (!craftItem.select_sku_list?.length) break
        craftItem.select_sku_list.map((li) => {
          arr.push({
            label: li.material_spu_name,
            value: li.material_spu_code,
            type: !isNaN(Number(li.material_spu_name)) ? 'value' : 'text'
          })
          if (li.material_sku_name) {
            arr.children = []
            arr.children.push({
              label: li.material_sku_name,
              value: li.origin_material_sku_code,
              type: !isNaN(Number(li.material_sku_name)) ? 'value' : 'text'
            })
          }
        })
        break
      case KEY_TYPE_ENUM.FROM_CRAFT:
        if (!craftItem.select_craft_list?.length) break
        craftItem.select_craft_list.map((li) => {
          arr.push({
            label: li.effect_craft_name,
            value: li.effect_craft_code,
            type: !isNaN(Number(li.effect_craft_name)) ? 'value' : 'text'
          })
          if (li?.own_attr?.length) {
            arr.children = []
            const result = getSelectValue(li)
            if (result?.length) {
              arr.children.push(result)
            }
          }
        })
        break
      default:
        break
    }
  }

  return arr
}

/**
 * 遍历产品结构树，对每个节点执行回调函数
 *
 * @description
 * 这是一个深度优先遍历函数，用于遍历产品、工艺、属性等复杂嵌套结构。
 * 支持通过 options 参数控制遍历的范围，可以只遍历特定类型的节点。
 *
 * @param {Object} item - 要遍历的根节点，可以是产品、工艺或属性对象
 * @param {Function} callback - 回调函数，接收当前节点和父节点作为参数
 * @param {Object} options - 遍历选项配置
 * @param {boolean} options.includeProps - 是否包含专有属性，默认 true
 * @param {boolean} options.includeMaterials - 是否包含材质属性，默认 true
 * @param {boolean} options.includeCrafts - 是否包含工艺属性，默认 true
 * @param {boolean} options.includeChildren - 是否包含子部件，默认 true
 * @param {Object} parent - 父节点，用于递归调用时传递上下文
 *
 * @example
 * // 遍历产品所有节点
 * traverseProduct(product, (node, parent) => {
 *   console.log('当前节点:', node.attr_name || node.prod_name)
 *   console.log('父节点:', parent?.attr_name || parent?.prod_name)
 * })
 *
 * // 只遍历产品的专有属性
 * traverseProduct(product, callback, {
 *   includeMaterials: false,
 *   includeCrafts: false,
 *   includeChildren: false
 * })
 */
export function traverseProduct(item, callback, options = {}, parent = null) {
  if (!item) return

  // 解构遍历选项，设置默认值
  const {
    includeProps = true, // 是否遍历专有属性
    includeMaterials = true, // 是否遍历材质属性
    includeCrafts = true, // 是否遍历工艺属性
    includeChildren = true // 是否遍历子部件
  } = options

  /**
   * 递归遍历属性节点
   * @param {Object} attr - 属性对象
   * @param {Object} parent - 父节点
   */
  function _traverseAttr(attr, parent) {
    // 对当前属性执行回调
    callback(attr, parent)

    // 处理关联属性列表（属性嵌套属性）
    if (attr.select_attr_list?.length) {
      attr.select_attr_list.forEach((selectedAttr) => {
        _traverseAttr(selectedAttr, attr)
      })
    }

    // 处理关联产品列表（属性关联产品）
    if (attr.select_product_list?.length) {
      attr.select_product_list.forEach((selectedProduct) => {
        _traverseProduct(selectedProduct, attr)
      })
    }

    // 处理关联工艺列表（属性关联工艺）
    if (attr.select_craft_list?.length) {
      attr.select_craft_list.forEach((craftItem) => {
        _traverseCraft(craftItem, attr)
      })
    }
  }

  /**
   * 递归遍历工艺节点
   * @param {Object} attr - 工艺对象
   * @param {Object} parent - 父节点
   */
  function _traverseCraft(attr, parent) {
    // 对当前工艺项执行回调
    callback(attr, parent)

    // 处理工艺项的专有属性（工艺自身的属性）
    if (attr.own_attr?.length) {
      attr.own_attr.forEach((propAttr) => {
        _traverseAttr(propAttr, attr)
      })
    }

    // 处理工艺项的材质属性（工艺关联的材质）
    if (attr.mate_attr?.length) {
      attr.mate_attr.forEach((mateAttr) => {
        _traverseAttr(mateAttr, attr)
      })
    }

    // 处理工艺项的必选属性（工艺必需的属性）
    if (attr.required_attr?.length) {
      attr.required_attr.forEach((reqAttr) => {
        _traverseAttr(reqAttr, attr)
      })
    }
  }

  /**
   * 递归遍历产品节点
   * @param {Object} product - 产品对象
   * @param {Object} parent - 父节点
   */
  function _traverseProduct(product, parent) {
    // 对产品本身执行回调
    callback(product, parent)

    // 处理产品的专有属性（产品自身的属性）
    if (includeProps && product.own_attr?.length) {
      product.own_attr.forEach((attr) => {
        _traverseAttr(attr, product)
      })
    }

    // 处理产品的材质属性（产品关联的材质）
    if (includeMaterials && product.mate_attr?.length) {
      product.mate_attr.forEach((attr) => {
        _traverseAttr(attr, product)
      })
    }

    // 处理产品的工艺属性（产品关联的工艺）
    if (includeCrafts && product.craft_attr?.length) {
      product.craft_attr.forEach((attr) => {
        _traverseAttr(attr, product)
      })
    }

    // 处理产品的子部件（递归遍历子产品）
    if (includeChildren && product.widget_list?.length) {
      product.widget_list.forEach((widget) => {
        _traverseProduct(widget, product)
      })
    }
  }

  // 根据节点类型选择相应的遍历策略
  if (isProdItem(item)) {
    // 如果是产品节点，使用产品遍历策略
    _traverseProduct(item, parent)
  } else if (isCraftItem(item)) {
    // 如果是工艺节点，使用工艺遍历策略
    _traverseCraft(item, parent)
  } else {
    // 如果是属性节点，使用属性遍历策略
    _traverseAttr(item, parent)
  }
}

/**
 * 将 attrItem 对象转换成嵌套的字符串结构
 * @param {*} attrItem - 根属性对象
 * @returns {Object} 嵌套的属性名→值（或子对象）映射
 */
export function formatAttrValueToString(attrItem) {
  // 用数组替代 Map 存储 [path, { value, itemList, attrName }] 对
  const entries = []

  // 用于给 "未命名" 类型生成自增编号
  const undefinedNameIndex = {
    craft: 1,
    product: 1,
    attr: 1
  }

  // 遍历所有产品/工艺属性，收集 path、值、名称
  traverseProduct(attrItem, (attr, parent) => {
    // getPath(attr) 假设返回一个数组，表示在树中的索引路径
    const path = getPath(attr)

    // getAttrValue(attr) 返回 { value: [...], itemList: [...] }
    const { value, itemList } = getAttrValue(attr)

    // 根据类型决定 attrName，若无名称则加上"未命名" + 编号
    let attrName
    if (isCraftItem(attr)) {
      attrName =
        attr.effect_craft_name || `未命名工艺${undefinedNameIndex.craft++}`
    } else if (isProdItem(attr)) {
      attrName = attr.prod_name || `未命名产品${undefinedNameIndex.product++}`
    } else {
      attrName = attr.attr_name || `未命名属性${undefinedNameIndex.attr++}`
    }

    // 推入数组，后续通过路径查找
    entries.push({ path, value, itemList, attrName })
  })

  /**
   * 递归构建目标对象
   * @param {Object} obj - 当前层级结果对象
   * @param {Array} keyPath - 当前节点的路径数组
   * @param {Array} entries - 上面构造的所有条目数组
   */
  function trans(obj = {}, keyPath, entries) {
    // 在 entries 里找到当前节点对应的数据
    const currentEntry = entries.find((e) => isEqual(e.path, keyPath))
    if (!currentEntry) {
      return
    }

    // 判断是否有子节点：查找 entries 中是否存在 path === keyPath + 1 个元素
    const hasChildren = entries.some(
      (e) =>
        e.path.length === keyPath.length + 1 &&
        isEqual(e.path.slice(0, keyPath.length), keyPath)
    )

    // 如果有子节点，就先挂一个空对象，否则直接把 value 拼成字符串
    obj[currentEntry.attrName] = hasChildren ? {} : currentEntry.value.join(',')

    // 找出所有直接子节点，递归下去
    const childEntries = entries.filter(
      (e) =>
        e.path.length === keyPath.length + 1 &&
        isEqual(e.path.slice(0, keyPath.length), keyPath)
    )
    for (const child of childEntries) {
      trans(obj[currentEntry.attrName], child.path, entries)
    }
  }

  // 找到最顶层的起始 path（最短长度）
  let tree = {}
  if (entries.length > 0) {
    // 先计算最小 path 长度
    const minLen = Math.min(...entries.map((e) => e.path.length))
    // 找到第一个最小长度的 entry
    const startEntry = entries.find((e) => e.path.length === minLen)
    // 从这里开始递归构建
    trans(tree, startEntry.path, entries)
  }

  return tree
}

export function productDiff(source, target) {
  if (!source || !target) return
  function diffByKey(
    srcList,
    tgtList,
    sourceAttrContentList,
    targetAttrContentList
  ) {
    const srcCodes = (srcList || []).map((item) => item['attr_code'])
    const tgtCodes = (tgtList || []).map((item) => item['attr_code'])
    return {
      added: (tgtList || []).filter(
        (item) => !srcCodes.includes(item['attr_code'])
      ),
      removed: (srcList || []).filter(
        (item) => !tgtCodes.includes(item['attr_code'])
      ),
      modified: (tgtList || []).filter((item) => {
        const attrItem = srcList.find(
          (attr) => attr['attr_code'] === item['attr_code']
        )
        if (!attrItem) return false
        return (
          getAttrContent(sourceAttrContentList, attrItem.attr_code)
            .updateVersion !==
          getAttrContent(targetAttrContentList, item.attr_code).updateVersion
        )
      })
    }
  }

  function getAttrContent(contentList, attrCode) {
    return contentList.find((attrContent) => attrContent.attrCode === attrCode)
  }

  return {
    own_attr: diffByKey(
      source.own_attr,
      target.own_attr,
      source[PARAMS_LABEL.MODEL].proprietaryAttrList,
      target[PARAMS_LABEL.MODEL].proprietaryAttrList
    ),
    mate_attr: diffByKey(
      source.mate_attr,
      target.mate_attr,
      source[PARAMS_LABEL.MODEL].materialAttrList,
      target[PARAMS_LABEL.MODEL].materialAttrList
    ),
    craft_attr: diffByKey(
      source.craft_attr,
      target.craft_attr,
      source[PARAMS_LABEL.MODEL].craftAttrList,
      target[PARAMS_LABEL.MODEL].craftAttrList
    )
  }
}

export function parseRegularValue(regularAttrs, parent) {
  function _splitByOuterComma(str) {
    const result = []
    let currentSegment = ''
    let bracketLevel = 0 // 方括号嵌套层级计数器

    for (let i = 0; i < str.length; i++) {
      const char = str[i]

      if (char === '[') {
        // 遇到左方括号，层级加一
        bracketLevel++
      } else if (char === ']') {
        // 遇到右方括号，层级减一
        bracketLevel--
      } else if (char === ',') {
        // 遇到逗号时，检查是否在最外层
        if (bracketLevel === 0) {
          // 如果层级为 0，说明是外层逗号，执行分割
          if (currentSegment.length > 0) {
            result.push(currentSegment.trim()) // trim() 移除可能有的空格
          }
          currentSegment = '' // 重置当前片段
          continue // 跳过逗号本身
        }
      }

      // 收集字符到当前片段
      currentSegment += char
    }

    // 循环结束后，将最后一个片段添加到结果中
    if (currentSegment.length > 0) {
      result.push(currentSegment.trim())
    }

    return result
  }
  const attrs = []
  const regex = /^\[(.*)\]$/
  for (const attr of regularAttrs) {
    if (!regex.test(attr.attrLimitDevelopValue)) {
      attrs.push({ ...attr })
    } else {
      const values = _splitByOuterComma(
        attr.attrLimitDevelopValue.match(regex)[1]
      )
      const currentAttr = {
        ...attr,
        attrLimitDevelopValue: values
          .map((value) => value.split('[')[0])
          .join(','),
        attrPath:
          (parent?.attrPath ? parent.attrPath + '.' : '') + `${attr.attrCode}`
      }
      attrs.push(currentAttr)
      attrs.push(
        ...parseRegularValue(
          values
            .filter((value) => value.match(/\[/))
            .map((value) => {
              return {
                ...attr,
                attrCode: value.match(/^[^[]+/)[0],
                attrLimitDevelopValue: value.match(/\[/)
                  ? value.match(/^[^[]+(.*)/)[1]
                  : value
              }
            }),
          currentAttr
        )
      )
    }
  }
  return attrs
}
