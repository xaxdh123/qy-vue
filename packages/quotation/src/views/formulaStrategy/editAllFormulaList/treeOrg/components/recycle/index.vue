<template>
  <div
    @contextmenu.prevent
    class="recycle-container border-t border-solid border-gray-200 border-x-0 border-b-0 w-full flex items-center select-none flex-col"
  >
    <div
      class="w-full h-[40px] flex items-center py-2"
      style="border-bottom: 1px solid #e5e7eb"
      data-group="tree-node-container"
      v-draggable="{
        options: {
          group: {
            name: 'tree-node',
            pull: 'clone',
            put: false
          },
          animation: 150,
          sort: false,
          ghostClass: 'opacity-0',
          dragClass: '',
          filter: '.unMoving',
          onEnd: (evt) => symBolToTree(evt)
        }
      }"
    >
      <div
        class="border-[1px] border-solid border-gray-300 rounded-md mx-2 select-none text-gray-400 h-[25px] text-center px-2 unMoving"
      >
        符号
      </div>
      <div
        v-for="item in symbolList"
        :key="item.symbolName"
        class="border-[1px] border-solid border-gray-300 rounded-md mx-2 select-none text-gray-400 h-[25px] px-3 flex items-center justify-center"
        @click="handleAddSymbolToLast(item)"
        :data-list="
          JSON.stringify({
            originData: { ...item },
            type: { name: 'symbol' }
          })
        "
      >
        {{ item.symbolValue }}
      </div>
    </div>

    <div class="flex w-full h-[80px]">
      <div class="flex h-full items-center w-[calc(100%-80px)]">
        <div
          class="border-[1px] border-solid border-gray-300 rounded-md p-1 pr-1.5 mx-2 select-none text-gray-400 text-center h-[90%]"
          style="writing-mode: vertical-lr"
        >
          暂存区
        </div>
        <div
          id="recycle-container-main"
          class="flex flex-wrap content-start h-[90%] recycle-container-main overflow-y-auto hide-scrollbar w-full"
          data-group="tree-node-container"
          v-draggable="{
            options: {
              ...draggableOptions,
              onEnd: (evt) => recycleToTree(evt)
            }
          }"
        >
          <div
            v-for="(item, index) in modelValue"
            :key="item['_uid']"
            :data-list="JSON.stringify(item)"
            class="mr-1 mb-1 text-sm text-gray-500 border-[1px] border-solid border-gray-200 p-0.5 px-1 rounded-md text-nowrap max-h-[25px] flex items-center"
            :style="item.style"
            @click="handleAddToLast(item, index, $event)"
          >
            {{
              item['label'] +
              (item.formAttrValue ? '(' + item.formAttrName + ')' : '')
            }}

            <span
              class="ml-2 icon-[icon-park-outline--close-one] cursor-pointer hover:text-red-400"
              role="img"
              aria-hidden="true"
              @click.stop="deleteRecycleItem(index)"
            ></span>
          </div>
        </div>
      </div>

      <div
        class="w-[80px] h-[80px] flex justify-center items-center right-0 absolute"
      >
        <div
          @click="handleClearRecycle"
          id="delete-container"
          data-group="tree-node-container"
          v-draggable="{
            options: {
              group: {
                name: 'tree-node',
                pull: false,
                put: false
              },
              animation: 150,
              ghostClass: 'opacity-0',
              dragClass: '',
              filter: '.unMoving'
            }
          }"
          class="delete-container cursor-pointer bg-red-400 text-white rounded-md px-3.5 py-6"
        >
          清空
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import vDraggable from '../../directives/v-draggable'
import { findNodeById } from '../../utils/utils'

const emit = defineEmits(['update:modelValue'])
const props = defineProps({
  draggableOptions: {
    type: Object,
    default: () => ({
      group: 'tree-node',
      animation: 150
    })
  },
  modelValue: {
    type: Array,
    default: () => []
  },
  checkType: {
    type: Function,
    default: () => true
  },
  startLoading: {
    type: Function,
    default: () => true
  },
  stopLoading: {
    type: Function,
    default: () => true
  },
  expandedKeys: {
    type: Map,
    default: () => new Map()
  },
  treeData: {
    type: Object,
    default: () => ({})
  },
  deleteItem: {
    type: Function,
    default: () => true
  },
  addItem: {
    type: Function,
    default: () => true
  },
  saveLocalData: {
    type: Function,
    default: () => true
  },
  freshExpandedKeys: {
    type: Function,
    default: () => true
  }
})

const symbolList = ref([
  {
    symbolName: '+',
    symbolCode: 'add',
    symbolValue: '+'
  },
  {
    symbolName: '-',
    symbolCode: 'sub',
    symbolValue: '-'
  },
  {
    symbolName: '*',
    symbolCode: 'mul',
    symbolValue: '*'
  },
  {
    symbolName: '/',
    symbolCode: 'div',
    symbolValue: '/'
  },
  {
    symbolName: '(',
    symbolCode: 'left',
    symbolValue: '('
  },
  {
    symbolName: ')',
    symbolCode: 'right',
    symbolValue: ')'
  }
])

// 添加到最后一个展开的元素下面
const handleAddToLast = async (item, index, event) => {
  try {
    // 如果点击的是子元素，则不执行逻辑
    if (event.target.tagName === 'SPAN') {
      props.freshExpandedKeys()
      return
    }

    let maxValue = null
    let maxKey = -Infinity

    // console.log(props.expandedKeys, props.treeData)
    props.expandedKeys.forEach((value, key) => {
      if (key > maxKey) {
        maxKey = key
        maxValue = Math.max(...Array.from(value))
      }
    })
    // debugger
    const toNode = findNodeById(props.treeData, maxValue).$$data
    const toIndex = toNode?.children?.length ?? 1

    if (!props.checkType(item, toNode)) {
      props.freshExpandedKeys()
      return
    }

    // console.log('出错了')
    await props.addItem({
      nodeData: {
        ...item,
        pid: toNode.id,
        isCopy: item?.isCopy ?? false,
        id: Date.now() + Math.floor(Math.random() * 1000)
      },
      insertIndex: toIndex,
      recycle: true
    })
    // console.log('执行了')
    await nextTick()
    const newValue = [...props.modelValue]
    newValue.splice(index, 1)
    emit('update:modelValue', newValue)
    props.freshExpandedKeys()
    props.saveLocalData()
  } catch (error) {
    console.log(213232112, error)
    props.freshExpandedKeys()
    ElMessage.error('添加出错')
  }
}

const handleAddSymbolToLast = async (item) => {
  try {
    let maxValue = null
    let maxKey = -Infinity

    // console.log(props.expandedKeys, props.treeData)
    props.expandedKeys.forEach((value, key) => {
      if (key > maxKey) {
        maxKey = key
        maxValue = Math.max(...Array.from(value))
      }
    })
    // debugger
    const toNode = findNodeById(props.treeData, maxValue).$$data
    const toIndex = toNode?.children?.length ?? 1

    const nodeData = {
      label: item.symbolName,
      value: item.symbolValue,
      type: 'symbol',
      tagName: '符号',
      typeName: '符号',
      pid: toNode.id,
      isCopy: item?.isCopy ?? false,
      id: Date.now() + Math.floor(Math.random() * 1000)
    }

    if (!props.checkType(nodeData, toNode)) {
      props.freshExpandedKeys()
      return
    }
    await props.addItem({
      nodeData: nodeData,
      insertIndex: toIndex
    })
    await nextTick()
    props.saveLocalData()
    props.freshExpandedKeys()
  } catch (error) {
    props.freshExpandedKeys()
    ElMessage.error('添加出错', error)
  }
}

// 符号区移动
const symBolToTree = async (evt) => {
  if (evt.to.closest('.recycle-container-main')) {
    evt.item.remove()
    return
  }

  if (evt.to.closest('.delete-container')) {
    evt.item.remove()
    return
  }

  const { originData: nodeData, type } = JSON.parse(
    evt.item.getAttribute('data-list')
  )

  const toNodeData = JSON.parse(evt.to.getAttribute('data-list'))[0]
  const toNodeDataId = toNodeData.pid

  if (evt.to.closest('.tree-org-node__children')) {
    console.log('移动到树结构中', nodeData, type)
    // 移动到树结构中
    await props.addItem({
      nodeData: {
        label: nodeData.symbolName,
        value: nodeData.symbolValue,
        formAttrValue: nodeData.formAttrValue ?? null,
        formAttrName: nodeData.formAttrName ?? null,
        type: type.name,
        pid: toNodeDataId,
        isCopy: nodeData.isCopy ?? false,
        id: Date.now() + Math.floor(Math.random() * 1000)
      },
      insertIndex: evt.newIndex
    })

    await nextTick()
    evt.item.remove()
    props.freshExpandedKeys()
  }
}

// 暂存区移动
const recycleToTree = async (evt) => {
  props.startLoading()

  if (evt.to.closest('.tree-org-node__children')) {
    const nodeData = JSON.parse(evt.item.getAttribute('data-list'))
    const toNodeData = JSON.parse(evt.to.getAttribute('data-list'))[0]
    const toNodeDataId = toNodeData.pid

    // console.log('nodeData', nodeData, 'toNodeData', toNodeData)

    const toNodeParentData = findNodeById(props.treeData, toNodeData.pid)[
      '$$data'
    ]
    // console.log(nodeData, toNodeData, toNodeParentData)

    // 插入前节点对应检查,false就是节点对应错误 回滚数据
    if (!props.checkType(nodeData, toNodeParentData)) {
      console.log('回收站TO树,回滚')
      const newValue = [...props.modelValue]
      const movedItem = newValue.splice(evt.oldIndex, 1)[0]
      emit('update:modelValue', [...newValue])
      newValue.splice(evt.oldIndex, 0, movedItem)
      await nextTick()
      emit('update:modelValue', [...newValue])
      await nextTick()
      evt.item.remove()
      props.stopLoading()
      props.freshExpandedKeys()
    } else {
      console.log('回收站TO树,添加')
      await props
        .addItem({
          nodeData: {
            ...nodeData,
            pid: toNodeDataId,
            id: Date.now() + Math.floor(Math.random() * 1000)
          },
          insertIndex: evt.newIndex,
          recycle: true
        })
        .then(() => {
          // 成功移动到树结构 移除暂存区的数据
          const newValue = [...props.modelValue]
          newValue.splice(evt.oldIndex, 1)
          emit('update:modelValue', newValue)
        })
      await nextTick()
      evt.item.remove()
      props.stopLoading()
      props.freshExpandedKeys()
    }
  } else if (evt.originalEvent.srcElement.id == 'delete-container') {
    // 删除目标
    const newValue = [...props.modelValue]
    newValue.splice(evt.oldIndex, 1)
    emit('update:modelValue', newValue)
    props.stopLoading()
  } else if (evt.to.id == 'recycle-container-main') {
    // 从暂存区移动到暂存区中 或 更换数据的顺序
    // 前提是新位置和旧位置不一致
    if (evt.oldIndex !== evt.newIndex) {
      // 存储要移动的元素
      // 在新位置插入该元素
      const newValue = [...props.modelValue]
      const movedItem = newValue.splice(evt.oldIndex, 1)[0]
      newValue.splice(evt.newIndex, 0, movedItem)
      emit('update:modelValue', newValue)
    }
    props.stopLoading()
  }
  props.freshExpandedKeys()
  props.saveLocalData()
}

const deleteRecycleItem = (index) => {
  const newValue = [...props.modelValue]
  newValue.splice(index, 1)
  emit('update:modelValue', newValue)
  props.saveLocalData()
  props.freshExpandedKeys()
}

const handleClearRecycle = () => {
  emit('update:modelValue', [])
  props.saveLocalData()
}
</script>

<style lang="scss" scoped>
/* 在你的 CSS 文件中添加这个类 */
.hide-scrollbar {
  scrollbar-width: none; /* Firefox 隐藏滚动条 */
}

.hide-scrollbar::-webkit-scrollbar {
  display: none; /* Chrome 和 Safari 隐藏滚动条 */
}
</style>
