
export function arrayToTree(arr, key) {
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

export function tobeinit(obj, keys, mode) {
  for (let i = 0; i < keys.length; i++) { // 遍历keys数组
    const key = keys[i]
    if (mode) {
      if (obj.hasOwnProperty(key)) { // 检查对象是否有该key
        obj[key] *= 100 // 将key对应的值乘以100
      }
    } else {
      if (obj.hasOwnProperty(key)) { // 检查对象是否有该key
        obj[key] /= 100 // 将key对应的值除以以100
      }
    }
  }
}

export function transformArray(arr, key) {
  const result = []
  const map = arr.reduce((res, item) => (res[item[key]] = item, res), {})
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

export function addPropertyToTree(tree, labelkey = 'limitModelCateName', valuekey = 'cateAttrCode') {
  if (tree && tree.length > 0) {
    for (let i = 0; i < tree.length; i++) {
      tree[i].label = tree[i][labelkey]
      tree[i].value = tree[i][valuekey]

      addPropertyToTree(tree[i].children, labelkey, valuekey)
    }
  }
}
//数组去重
export function uniqueByCode(arr, key) {
  const uniqueMap = {};
  const result = [];

  for (const item of arr) {
    if (!uniqueMap[item[key]]) {
      result.push(item);
      uniqueMap[item[key]] = true;
    }
  }

  return result;
}