import { cloneDeep } from 'lodash-es'
import { nextTick } from 'vue'

export const isObject = function (arg: unknown): boolean {
  return Object.prototype.toString.call(arg) === '[object Object]'
}

export const isString = function (str: unknown): boolean {
  return typeof str === 'string'
}

export const isNumber = function (num: unknown): boolean {
  return typeof num === 'number'
}

export const fromPairs = function (pairs: any[][]): Record<string, unknown> {
  let index = -1
  const // 循环索引
    length = pairs ? pairs.length : 0
  const // 键值对数组的长度
    result = {} // 结果对象

  while (++index < length) {
    // 循环并给结果对象加入属性
    const pair = pairs[index]
    result[pair[0]] = pair[1]
  }
  return result
}

/**
 * 从树状结构中删除指定节点
 * @param {Object} nodes 当前树节点
 * @param {Object} node 要删除的节点，必须包含 id 和 pid
 */
export const removeNode = function (nodes, node) {
  if (!nodes || !nodes.children || !Array.isArray(nodes.children)) return

  // 如果当前 nodes 的 id 与 node.pid 相同，说明 node 是它的子节点
  if (nodes.id === node.pid) {
    // 遍历 children，找到对应 id 的子节点，删除
    // console.log('执行了 删除', nodes, node)

    const index = nodes.children.findIndex((item) => item.id === node.id)
    if (index !== -1) {
      nodes.children.splice(index, 1)
      if (nodes.children.length == 0 && nodes.type == 'GC_FP_FORMULA') {
        // console.log(nodes, node)
        nodes.children.push({
          id: Date.now() + Math.floor(Math.random() * 1000),
          label: '暂无数据',
          value: '',
          pid: nodes.id,
          type: '',
          style: {
            color: '#606266',
            height: '25px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px 4px',
            border: '1px solid #E4E7ED',
            fontSize: '14px'
          }
        })
      }
      if (
        nodes.children.length == 0 &&
        (nodes.type != 'GC_FP_FORM' ||
          nodes.type != 'GC_FP_MODEL' ||
          nodes.type != 'GC_FP_RANGE' ||
          nodes.type != 'GC_FP_FUNCTION')
      ) {
        // console.log(nodes, node)
        nodes.children.push({
          id: Date.now() + Math.floor(Math.random() * 1000),
          label: '暂无实际入参',
          value: '',
          pid: nodes.id,
          type: '',
          style: {
            color: '#606266',
            height: '25px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px 4px',
            border: '1px solid #E4E7ED',
            fontSize: '14px'
          }
        })
      }
      return // 删除成功，结束递归
    }
  }

  // 否则递归子节点
  nodes.children.forEach((item) => {
    removeNode(item, node)
  })
}

/**
 * 向树状结构中添加子节点，支持指定插入位置
 * @param {Object} nodes 当前树节点
 * @param {Object} newNode 要添加的新节点，必须包含 id 和 pid
 * @param {number} [insertIndex] 插入位置（可选）
 * @returns {boolean} 是否添加成功
 */
export const addNode = function (nodes, newNode, insertIndex) {
  // console.log('插入前的结构：', nodes, newNode, insertIndex)
  if (!nodes) return false
  // 如果当前节点就是目标父节点
  if (nodes.id === newNode.pid) {
    if (!Array.isArray(nodes.children)) {
      nodes.children = []
    }
    updateChildrenPid(newNode)

    nodes.children.splice(insertIndex, 0, newNode)

    if (nodes.children.length === 2 && nodes.type == 'GC_FP_FORMULA') {
      nodes.children.forEach((child, index) => {
        if (child.label === '暂无数据') {
          nodes.children.splice(index, 1)
        }
      })
    }

    if (
      nodes.children.length === 2 &&
      (nodes.type != 'GC_FP_FORM' ||
        nodes.type != 'GC_FP_MODEL' ||
        nodes.type != 'GC_FP_RANGE' ||
        nodes.type != 'GC_FP_FUNCTION')
    ) {
      nodes.children.forEach((child, index) => {
        if (child.label === '暂无实际入参') {
          nodes.children.splice(index, 1)
        }
      })
    }

    return true
  }

  // 如果有子节点，递归查找
  if (Array.isArray(nodes.children) && nodes.children.length) {
    for (const item of nodes.children) {
      const result = addNode(item, newNode, insertIndex)
      if (result) return true // 找到就停止
    }
  }

  return false // 没找到
}

// 更新所有子节点的 pid
const updateChildrenPid = (node) => {
  if (!node.children || !Array.isArray(node.children)) return // 如果没有子节点，直接返回

  node.children.forEach((child) => {
    child.pid = node.id
    updateChildrenPid(child) // 递归更新子节点的 pid
  })
}

/**
 * 同一个父节点下调整顺序
 * @param {Object} nodes 当前树节点（带 children 数组）
 * @param {Object} node 要调整的子节点，必须包含 id 和 pid
 * @param {number} toIndex 目标位置索引
 * @returns {boolean} 是否调整成功
 */
export const orderNode = async (nodes, node, toIndex) => {
  if (!nodes || !Array.isArray(nodes.children)) return false

  if (nodes.id === node.pid) {
    // console.log('执行了 顺序调整', nodes, node, toIndex)
    const nodeIndex = nodes.children.findIndex((child) => child.id === node.id)
    if (nodeIndex === -1) return false

    // 删除旧节点
    const [movedNode] = nodes.children.splice(nodeIndex, 1)
    movedNode.id = Date.now() + Math.floor(Math.random() * 1000)

    // 如果超过了插入节点的索引长度
    // 则把插入位置设置为插入节点的最后一个索引
    if (toIndex > nodes.children.length) {
      toIndex = nodes.children.length
    }
    await nextTick()
    // updateChildrenPid(node)

    // 插入新节点
    nodes.children.splice(toIndex, 0, node)
    return true
  }

  // 递归子节点继续找
  for (const child of nodes.children) {
    const result = await orderNode(child, node, toIndex)
    if (result) return true
  }

  return false
}

/**
 * 根据 id 查找树中的节点
 * @param {Object} nodes - 当前树节点（根节点）
 * @param {string|number} id - 要查找的节点 id
 * @returns {Object|null} 返回找到的节点对象，没找到返回 null
 */
export const findNodeById = function (nodes, id) {
  if (!nodes) return null

  // 如果当前节点就是目标节点
  if (nodes.id === id) {
    return nodes
  }

  // 如果有子节点，递归查找
  if (Array.isArray(nodes.children) && nodes.children.length) {
    for (const item of nodes.children) {
      const result = findNodeById(item, id)
      if (result) return result // 找到就直接返回
    }
  }

  return null // 没找到
}

/**
 * 根据 node 查找树中的节点index
 * @param {Object} nodes - 当前树节点（根节点）
 * @param {Object} node 要调整的子节点，必须包含 id 和 pid
 * @returns {Object|null} 返回找到的节点对象，没找到返回 null
 */
export const findIndexByNode = function (nodes, node) {
  if (!nodes) return null

  if (nodes.id == node.pid) {
    return nodes.children.findIndex((item) => item.id === node.id)
  }

  if (Array.isArray(nodes.children) && nodes.children.length) {
    for (const item of nodes.children) {
      const result = findIndexByNode(item, node)
      if (result) return result // 找到就直接返回
    }
  }

  return null // 没找到
}

/**
 * 递归拷贝节点，重置 id 和 pid
 * @param {Object} node - 要复制的节点对象
 * @param {string|number|null} newPid - 父节点 id,必传,告诉节点插入到哪个节点下
 * @returns {Object} 返回复制后的新节点
 */
export function cloneNode(node, newPid = null) {
  // 深拷贝节点，避免影响原始数据
  const newNode = cloneDeep(node)

  // 生成新 id
  const newId = Date.now() + Math.floor(Math.random() * 1000)

  // 更新自身 id 和 pid
  newNode.id = newId
  newNode.pid = newPid

  // 如果有子节点，递归处理
  if (Array.isArray(newNode.children) && newNode.children.length) {
    newNode.children = newNode.children.map((child) =>
      cloneNode(child, newNode.id)
    )
  }
  console.log('newNode', newNode)
  return newNode
}

/**
 * 递归拷贝节点，找到nodes里面 value 和 newNode.value 相同的节点，把节点替换成newNode
 */
export function replaceNode(nodes, newNode) {
  if (!nodes) return

  // 如果 nodes 是数组，遍历每个节点
  if (Array.isArray(nodes)) {
    for (let i = 0; i < nodes.length; i++) {
      replaceNode(nodes[i], newNode)
    }
    return
  }

  // 如果根节点就相同 则直接替换
  if (nodes.value === newNode.value) {
    const originalPid = nodes.pid
    updateChildrenPid(newNode)
    // console.log('replaceNode', nodes, newNode)
    Object.assign(nodes, newNode)
    nodes.pid = originalPid
  }

  // 没找到就找children
  if (nodes.children) {
    for (const node of nodes.children) {
      // // 只替换公式
      // if (node.type === 'formulaCombinationVOList') {
      //   replaceNode(node, newNode) // 继续递归替换
      // }

      replaceNode(node, newNode) // 继续递归替换
    }
  }
}

/**
 * 找到树结构中的最后一个节点，并返回节点及其在父节点 children 中的 index
 * @param {Object} nodes - 当前树节点（根节点）
 * @param {boolean} hasChild - 是否只搜索包含 children 的节点
 * @returns {Object|null} 返回找到的节点对象及其 index，没找到返回 null
 */
export const findLastNodeInData = function (nodes, hasChild = false) {
  if (!nodes) return null

  // 使用广度优先搜索（BFS）遍历树结构
  const queue = [{ node: nodes, parent: null, index: -1 }]
  let lastNode = null
  let lastNodeIndex = -1

  while (queue.length) {
    const { node, parent, index } = queue.shift()

    // 如果节点 label 包含 "暂无"，则跳过
    if (node.label && node.label.includes('暂无')) {
      continue
    }

    // 如果 hasChild 为 true，且当前节点没有 children，则跳过
    if (hasChild && (!node.children || !node.children.length)) {
      continue
    }

    // 更新最后一个节点及其 index
    lastNode = node
    lastNodeIndex = index

    // 将子节点加入队列
    if (Array.isArray(node.children) && node.children.length) {
      node.children.forEach((child, i) => {
        queue.push({ node: child, parent: node, index: i })
      })
    }
  }

  // 返回最后一个节点及其在父节点 children 中的 index
  return lastNode ? { node: lastNode, index: lastNodeIndex } : null
}
