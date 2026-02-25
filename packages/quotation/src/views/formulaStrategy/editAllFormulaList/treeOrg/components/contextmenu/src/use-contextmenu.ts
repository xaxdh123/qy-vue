import log from '../../../utils/log'
import { ref, nextTick, computed, onMounted, onUnmounted } from 'vue'
import { UPDATE_MODEL_EVENT } from '../../../utils/constants'
import type { SetupContext } from 'vue'
import type { ContextmenuEmits, ContextmenuProps } from './contextmenus'
import type { IRefs, IKeysObject, INodeData } from '../../../utils/types'
export const useContextmenu = (
  defaultProps: ContextmenuProps,
  { emit }: SetupContext<ContextmenuEmits>,
  refs: IRefs
) => {
  const copyText = ref('')
  // 递归遍历实现
  function getNodeById(
    data: INodeData,
    props: IKeysObject,
    value: any
  ): INodeData | undefined {
    if (data[props.id] === value) {
      return data
    } else if (Array.isArray(data[props.children])) {
      const list = data[props.children]
      for (let i = 0, len = list.length; i < len; i++) {
        const row = list[i]
        const pNode = getNodeById(row, props, value)
        if (pNode) {
          return pNode
        }
      }
    }
  }
  // 移除节点
  function handleDelete() {
    const { props, data, node } = defaultProps
    if (defaultProps.nodeDelete) {
      defaultProps.nodeDelete(node.$$data)
      return
    }
    if (node.$$root) {
      log.pretty('[提示] ', '根节点不允许删除', 'danger')
      return
    }
    const { id, children } = props as IKeysObject
    const oldPaNode = getNodeById(data, props as IKeysObject, node.pid)
    if (oldPaNode) {
      const list = oldPaNode[children]
      for (let i = 0, len = list.length; i < len; i++) {
        if (list[i][id] === node.id) {
          list.splice(i, 1)
          emit('onNodeDelete', node.$$data, node)
          break
        }
      }
    }
  }
  function handleMenu(e: MouseEvent) {
    // const { node } = defaultProps
    // if (node.label.contains('暂无')) return
    const el = e.target as HTMLElement
    if (el.className === 'zm-tree-menu-item') {
      const command = el.getAttribute('action')
      switch (command) {
        case 'copy':
          handleCopy()
          break
        case 'add':
          handleAdd()
          break
        case 'edit':
          handleEdit()
          break
        case 'delete':
          handleDelete()
          break
      }
      emit('contextmenu', {
        command,
        node: defaultProps.node,
        data: defaultProps.node.$$data
      })
      emit(UPDATE_MODEL_EVENT, false)
    }
  }
  function handleCopy() {
    if (defaultProps.nodeCopy) {
      defaultProps.nodeCopy(defaultProps.node.$$data)
      return
    }
    copyText.value = defaultProps.node.label
    nextTick(() => {
      if (refs.inputRef && refs.inputRef.value) {
        // 先找到父节点 然后在父节点中node的位置插入一条新的节点
        // 假设 defaultProps.node 是要操作的节点，defaultProps.data 是整棵树或子树当前遍历到的节点
        insertNodeToTree(defaultProps.node, defaultProps.data)
        emit('onNodeCopy', defaultProps.node)
      }
    })
  }

  /**
   * 插入节点并为其子节点重新生成 id
   * 使用广度优先遍历，避免递归栈溢出
   * @param {Object} node 要插入的节点（包含 pid, id, $$data）
   * @param {Object} data 当前递归到的树节点
   */
  function insertNodeToTree(node, data) {
    const queue = [data] // 用队列来替代递归
    let inserted = false

    // 广度优先遍历树
    while (queue.length > 0) {
      const currentNode = queue.shift()

      // 如果找到父节点
      if (node.pid == currentNode.id) {
        currentNode.children = currentNode.children || [] // 确保有 children 属性

        // 生成新的节点 id，避免与现有 id 冲突
        const newNode = { ...node.$$data, id: generateUniqueId() }

        // 递归地生成子节点的 id（如果有 children）
        if (newNode.children && newNode.children.length > 0) {
          newNode.children = newNode.children.map((child) => ({
            ...child,
            id: generateUniqueId() // 给每个子节点生成新的 id
          }))
        }

        // 插入到指定位置，确保不会和现有的 id 重复
        const index = currentNode.children.findIndex(
          (child) => child.id === node.id
        )
        if (index !== -1) {
          // 插入到指定位置
          currentNode.children.splice(index + 1, 0, newNode)
        } else {
          currentNode.children.push(newNode)
        }

        inserted = true
        break // 找到并插入后可以退出
      }

      // 如果当前节点有子节点，加入队列继续遍历
      if (currentNode.children && currentNode.children.length > 0) {
        queue.push(...currentNode.children)
      }
    }

    return inserted
  }

  function generateUniqueId() {
    return Date.now() + Math.floor(Math.random() * 1000)
  }

  function handleAdd() {
    if (defaultProps.nodeAdd) {
      defaultProps.nodeAdd(defaultProps.node.$$data)
      return
    }
    emit('onNodeAdd', defaultProps.node.$$data)
  }
  function handleEdit() {
    const { nodeEdit, node } = defaultProps
    // if (nodeEdit) {
    //   nodeEdit(node.$$data)
    //   return
    // }
    // node.$$focused = true
    emit('onNodeEdit', node.$$data)
  }
  function handleClose(e: MouseEvent) {
    if (defaultProps.modelValue) {
      if (refs.eleRef.value && refs.eleRef.value.contains(e.target as Node)) {
        return false
      }
      emit('update:modelValue', false)
    }
  }
  function afterEnter() {
    emit('opened')
  }
  function afterLeave() {
    emit('closed')
  }
  const position = computed(() => {
    return {
      left: `${defaultProps.x}px`,
      top: `${defaultProps.y}px`
    }
  })
  const editable = computed(() => {
    return !defaultProps.disabled && !defaultProps.node.disabled
  })
  // mounted
  onMounted(() => {
    document.addEventListener('mousedown', handleClose)
  })
  onUnmounted(() => {
    document.removeEventListener('mousedown', handleClose)
  })

  return {
    position,
    editable,
    handleMenu,
    handleEdit,
    handleClose,
    afterEnter,
    afterLeave
  }
}
