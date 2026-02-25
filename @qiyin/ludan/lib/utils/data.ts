import { KEY_TYPE_ENUM } from '@lib/ludan/components/productPreview'
import { cloneDeep, get } from 'lodash-es'
import { pinyin } from 'pinyin-pro'
import { ref, toRefs, isRef } from 'vue'

export function getFirstLetter(str: any) {
  const list = pinyin(str, { type: 'array', toneType: 'none' })
  return list?.map((i) => i.charAt(0).toUpperCase()).join('')
}
export function arrayToTree(arr: any, key: any) {
  const map = new Map()
  const roots = []
  // First pass - create nodes and index them by their IDs
  for (const node of arr) {
    const id = node[key]
    map.set(id, { ...node, children: [] })
  }
  // Second pass - link parent and child nodes
  for (const node of map.values()) {
    const parentId = node.parentCateCode
    if (parentId) {
      const parent = map.get(parentId)
      if (parent) {
        parent.children.push(node)
      }
    } else {
      roots.push(node)
    }
  }
  return roots
}

export function transformArray(arr: any, key: any) {
  const result = []
  const map = arr.reduce(
    (res: any, item: any) => ((res[item[key]] = item), res),
    {}
  )
  for (const item of arr) {
    if (item.parentCateCode === null || !map[item.parentCateCode]) {
      result.push(item)
      continue
    }
    const parent = map[item.parentCateCode]
    parent.children = parent.children || []
    parent.children.push(item)
  }
  return result
}

export function addPropertyToTree(
  tree: any,
  labelkey = 'limitModelCateName',
  valuekey = 'cateAttrCode'
) {
  if (tree && tree.length > 0) {
    for (let i = 0; i < tree.length; i++) {
      tree[i].label = tree[i][labelkey]
      tree[i].value = tree[i][valuekey]
      addPropertyToTree(tree[i].children, labelkey, valuekey)
    }
  }
}

export function noPrefixCode(prefix: any, code: any) {
  return code.split(`${prefix}-`)?.[1] ?? ''
}

export function getValueByPath(
  obj: Record<string, any>,
  path: string
): any | undefined {
  return get(obj, path)
}

export function resolveInfinity(val) {
  return val === '∞' ? 2147483647 : val
}

export function deserializeInfinity(val) {
  return val === 2147483647 ? '∞' : val
}

export function formatInfinity(val) {
  return val === 2147483647 ? '∞' : val === '∞' ? 2147483647 : val
}

export function nestedWidgets(list, productCode) {
  const ret = []
  const cloned = cloneDeep(list)
  for (const widget of cloned) {
    widget.children = widget.children || []
    if (!widget.parentProductCode) {
      continue
    }
    if (widget.parentProductCode === productCode) {
      ret.push(widget)
    } else {
      const parent = cloned.find(
        (i) => i.finishedProductCode === widget.parentProductCode
      )
      if (!parent) continue
      if (!parent.children) parent.children = []
      parent.children.push(widget)
    }
  }
  return ret
}

export function unwrapperObjectRefs(obj: Record<string, any>) {
  const ret = {}
  for (const prop in obj) {
    if (isRef(obj[prop])) ret[prop] = obj[prop].value
    else ret[prop] = obj[prop]
  }
  return ret
}

export function getAttrValue(attr, recursion = true) {
  const tip = ['[', ']']
  if (!attr) return ''
  const parsedValue = JSON.parse(attr.flowProductSelectedAttrValue)
  let result = ''
  if (attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_CRAFT) {
    const targets = parsedValue.map(
      (value) =>
        attr.erpCraftList.find((i) => i.flowProdCraftId === value).craftAttrName
    )
    result = targets.join(',')
  } else if (attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_MK) {
    result = parsedValue.map((i) => i.material_sku_name).join(',')
  } else if (attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.SINGLE_LIST) {
    result = parsedValue.map((i) => i.attr_limit_display_value).join(',')
  } else if (attr.flowProductAttrTypeFrom === KEY_TYPE_ENUM.FROM_ATTRS) {
    result = parsedValue
      .map((value) => {
        //@ts-ignore
        let attr1 = attr.erpAttrsList.find((i) => +i.productAttrId === +value)
        if (!attr1) return
        if (recursion) {
          return attr1.flowProductAttrName + ':' + getAttrValue(attr1, true)
        } else {
          return attr1.flowProductAttrName
        }
      })
      .join(tip[1] + ',' + tip[0])
  } else {
    result = parsedValue[0]
  }
  result = result ? result : '未选择'
  return tip[0] + result + tip[1]
}
