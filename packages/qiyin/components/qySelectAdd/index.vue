<template>
  <div class="relative w-full">
    <div :class="props.labelClass">
      <slot name="label"></slot>
    </div>

    <div class="relative">
      <el-popover
        ref="popoverRef"
        placement="bottom-start"
        trigger="click"
        popper-style="padding: 0px; width: auto;"
        :show-arrow="false"
        :offset="4"
        :hide-after="50"
        :show-after="200"
      >
        <template #reference>
          <el-input
            v-model="currentQuery"
            :placeholder="props.placeholder"
            :size="props.size"
            :clearable="props.clearable"
            :class="props.selectClass"
            ref="inputRef"
            @focus="onFocus"
            @input="onSearch"
            @keydown="(ev) => ev.stopPropagation()"
            @keydown.down.prevent="highlightNext"
            @keydown.up.prevent="highlightPrev"
            @keydown.enter.prevent="selectHighlighted"
            @clear="onClear"
          />
        </template>
        <template #default>
          <el-scrollbar
            ref="scrollbarRef"
            v-if="openDropdown"
            :persistent="true"
            :height="!options.length ? '38px' : '250px'"
            @scroll="handleScroll"
            class="left-0 my-1 border border-gray-300 bg-white rounded-md"
          >
            <!-- 父子级列表 -->
            <div
              v-for="(item, parentIndex) in options"
              :key="item[props.valueKey]"
              class="parent-item"
            >
              <!-- 父级项：核心调整点击逻辑 -->
              <div
                class="px-4 py-1.5 flex text-gray-600 items-center justify-between cursor-pointer hover:bg-blue-50 text-nowrap pr-6"
                :class="{
                  'bg-blue-50': isParentHighlighted(parentIndex),
                  'font-bold !text-blue-600': item.children?.length
                    ? (props.parentSelectable && isSelected(item)) ||
                      isParentAllChildSelected(item)
                    : props.parentSelectable && isSelected(item)
                }"
                @click="
                  () =>
                    props.parentSelectable
                      ? toggleParentSelect(item, parentIndex)
                      : toggleChildrenExpand(parentIndex)
                "
              >
                <div class="flex items-center">
                  <!-- 子级展开/收起按钮（仅视觉，点击仍展开） -->
                  <span
                    v-if="item.children?.length"
                    class="text-gray-400 cursor-pointer hover:text-blue-500 transition-colors"
                    @click.stop="toggleChildrenExpand(parentIndex)"
                    style="
                      display: inline-flex;
                      align-items: center;
                      justify-content: center;
                      width: 16px;
                      height: 16px;
                      flex-shrink: 0;
                    "
                  >
                    <svg
                      class="w-[16px] h-[16px] transition-transform duration-200"
                      :class="{
                        'rotate-90': expandedParentIndex === parentIndex
                      }"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                      preserveAspectRatio="xMidYMid meet"
                    >
                      <path fill="currentColor" d="M8 6l8 6-8 6z" />
                    </svg>
                  </span>
                  <span
                    v-if="props.childKey"
                    class="cursor-pointer"
                    @click.stop="toggleParentChecked(item, parentIndex)"
                  >
                    <div
                      v-if="
                        !isParentAllChildSelected(item) &&
                        !isParentPartiallySelected(item)
                      "
                      class="border-solid border-gray-300 border-[1px] w-[14px] h-[14px] ml-1 rounded-sm"
                    ></div>
                    <div
                      v-if="isParentPartiallySelected(item)"
                      class="border-solid border-blue-500 border-[1px] w-[14px] h-[14px] ml-1 rounded-sm flex justify-center items-center bg-blue-500 text-white font-bold"
                    >
                      <svg
                        class="w-[8px] h-[8px]"
                        viewBox="0 0 1024 1024"
                        stroke="currentColor"
                        stroke-width="80"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        fill="currentColor"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <!-- 横线减号 -->
                        <path fill="currentColor" d="M128 480h768v64H128z" />
                      </svg>
                    </div>
                    <div
                      v-if="isParentAllChildSelected(item)"
                      class="border-solid border-blue-500 border-[1px] w-[14px] h-[14px] ml-1 rounded-sm flex justify-center items-center bg-blue-500 text-white font-bold"
                    >
                      <svg
                        class="w-[10px] h-[10px]"
                        viewBox="0 0 1024 1024"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          stroke="currentColor"
                          stroke-width="80"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          fill="currentColor"
                          d="M406.656 706.944L195.84 496.256a32 32 0 10-45.248 45.248l256 256 512-512a32 32 0 00-45.248-45.248L406.592 706.944z"
                        />
                      </svg>
                    </div>
                  </span>
                  <span class="ml-1 truncate text-sm">{{ item.label }}</span>
                </div>

                <!-- 选中状态：父级不可选时，仅显示子级全选的状态 -->
                <div class="w-3 flex items-center justify-center ml-2">
                  <span
                    v-if="
                      props.parentSelectable &&
                      (item.children?.length
                        ? (props.parentSelectable && isSelected(item)) ||
                          isParentAllChildSelected(item)
                        : props.parentSelectable && isSelected(item))
                    "
                  >
                    <svg
                      class="w-3 h-3 text-blue-600"
                      viewBox="0 0 1024 1024"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fill="currentColor"
                        d="M406.656 706.944L195.84 496.256a32 32 0 10-45.248 45.248l256 256 512-512a32 32 0 00-45.248-45.248L406.592 706.944z"
                      />
                    </svg>
                  </span>
                </div>
              </div>

              <!-- 子级列表 -->
              <div
                v-if="
                  props.childKey &&
                  item.children?.length &&
                  expandedParentIndex === parentIndex
                "
                class="border-l-2 border-gray-200"
              >
                <div
                  v-for="(child, childIndex) in item.children"
                  :key="`${item[props.valueKey]}-${child[props.valueKey]}`"
                  class="py-1.5 flex text-gray-600 justify-between items-center cursor-pointer hover:bg-blue-50 text-nowrap pr-6"
                  :class="{
                    'bg-blue-50': isChildHighlighted(parentIndex, childIndex),
                    'font-bold !text-blue-600': isSelected(child, item)
                  }"
                  @click="
                    () =>
                      toggleChildSelect(child, parentIndex, childIndex, item)
                  "
                >
                  <span class="truncate ml-12 flex items-center">
                    <span v-if="props.childKey">
                      <div
                        v-if="!isSelected(child, item)"
                        class="border-solid border-gray-300 border-[1px] w-[14px] h-[14px] ml-1 rounded-sm"
                      ></div>
                      <div
                        v-if="isSelected(child, item)"
                        class="border-solid border-blue-500 border-[1px] w-[14px] h-[14px] ml-1 rounded-sm flex justify-center items-center bg-blue-500 text-white font-bold"
                      >
                        <svg
                          class="w-[10px] h-[10px]"
                          viewBox="0 0 1024 1024"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            stroke="currentColor"
                            stroke-width="80"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            fill="currentColor"
                            d="M406.656 706.944L195.84 496.256a32 32 0 10-45.248 45.248l256 256 512-512a32 32 0 00-45.248-45.248L406.592 706.944z"
                          />
                        </svg>
                      </div>
                    </span>
                    <span class="ml-1 truncate text-sm">
                      {{ child.label }}
                    </span>
                  </span>
                  <div class="w-3 flex items-center justify-center ml-2">
                    <span v-if="isSelected(child, item)">
                      <svg
                        class="w-3 h-3 text-blue-600"
                        viewBox="0 0 1024 1024"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fill="currentColor"
                          d="M406.656 706.944L195.84 496.256a32 32 0 10-45.248 45.248l256 256 512-512a32 32 0 00-45.248-45.248L406.592 706.944z"
                        />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 加载/空数据提示 -->
            <div
              v-if="isSearching"
              class="flex justify-center items-center py-2 text-gray-500"
            >
              <svg
                class="animate-spin h-4 w-4 mr-1 text-gray-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                ></path>
              </svg>
              加载中...
            </div>

            <div
              v-else-if="!hasMore && options.length"
              class="text-center text-gray-400 py-1 text-sm"
            >
              无更多数据
            </div>

            <div
              v-else-if="!options.length && !isSearching"
              class="text-center text-gray-500 py-2 text-sm"
            >
              无匹配数据
            </div>
          </el-scrollbar>
        </template>
      </el-popover>
    </div>

    <!-- Action Button -->
    <div :class="props.btnClass" class="flex items-center gap-2">
      <el-button
        :type="props.type"
        link
        :size="props.size"
        @click="openDialogFn"
      >
        <slot name="btnText">添加</slot>
      </el-button>
      <slot name="btn"></slot>
    </div>

    <!-- Dialog -->
    <slot name="selectDialog">
      <Dialog
        v-if="openDialogFlag"
        :open="openDialogFlag"
        :category="props.categoryMethod"
        :categoryName="props.categoryName"
        :categoryValue="props.categoryValue"
        :query="props.queryMethod"
        :tagName="props.selectName"
        :mainKey="props.selectValue"
        :queryParams="props.queryParams"
        :title="props.dialogTitle"
        @close="handleClose"
        @submit="handleSave"
        :append="props.appendDialog"
        :tableData="props.tableData"
        :selected="selectedList"
        :cols="props.dialogCols"
        :selection="props.multi ? 'multi' : 'single'"
        :childKey="type.childKey"
        :childName="type.childName"
        :childValue="type.childValue"
        :parentSelectable="type.parentSelectable"
        @select-change="handleSelectChange"
      >
        <template #dialog="{ state, getData }">
          <slot name="appendDialog" :state="state" :getData="getData" />
        </template>
      </Dialog>
    </slot>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, computed, onBeforeUnmount } from 'vue'
import Dialog from './dialog.vue'
import { to } from 'await-to-js'
import { debounce, throttle } from 'lodash-es'

const props = defineProps({
  modelValue: {
    type: [Array, Object],
    default: () => []
  },
  multi: {
    type: Boolean,
    default: false
  },
  placeholder: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: 'small'
  },
  valueKey: {
    type: String,
    default: 'value'
  },
  type: {
    type: String,
    default: 'primary'
  },
  pageSize: {
    type: Number,
    default: 20
  },
  queryMethod: {
    type: Function,
    default: () => {}
  },
  selectName: {
    type: String,
    default: 'name'
  },
  selectValue: {
    type: String,
    default: 'value'
  },
  categoryMethod: {
    type: Function,
    default: () => {}
  },
  categoryName: {
    type: String,
    default: 'name'
  },
  categoryValue: {
    type: String,
    default: 'value'
  },
  dialogTitle: {
    type: String,
    default: '选择列表'
  },
  labelClass: {
    type: String,
    default: ''
  },
  selectClass: {
    type: String,
    default: ''
  },
  btnClass: {
    type: String,
    default: ''
  },
  tableSelection: {
    type: Boolean,
    default: null
  },
  dialogCols: {
    type: Array,
    default: () => []
  },
  appendDialog: {
    type: Boolean,
    default: false
  },
  tableData: {
    type: Array,
    default: null
  },
  clearable: {
    type: Boolean,
    default: false
  },
  // 子级数据字段名
  childKey: {
    type: String,
    default: null
  },
  // 子级名称字段
  childName: {
    type: String,
    default: null
  },
  // 子级值字段
  childValue: {
    type: String,
    default: null
  },
  // 选择框是否允许选择父级
  parentSelectable: {
    type: Boolean,
    default: true
  },
  disableCache: {
    type: Boolean,
    default: false
  },
  queryParams: {
    type: Object,
    default: null
  }
})

const emit = defineEmits([
  'update:modelValue',
  'focus',
  'blur',
  'change',
  'clear',
  'openDialog',
  'closeDialog',
  'confirmDialog'
])

// === 工具函数：解析嵌套路径取值 ===
const getNestedValue = (obj, path) => {
  if (!obj || !path) return undefined
  // 把路径拆分成节点（处理数组索引，如 "priceFormList[0]" → ["priceFormList", 0]）
  const pathNodes = path
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter(Boolean)
  return pathNodes.reduce((current, key) => {
    // 处理数组索引（字符串转数字）
    const index = /^\d+$/.test(key) ? Number(key) : key
    return current?.[index]
  }, obj)
}
const toSafeArray = (value) => {
  if (Array.isArray(value)) return value
  if (value == null) return []
  return [value]
}

// === refs ===
const openDropdown = ref(false)
const currentQuery = ref('')
const inputRef = ref()
const options = ref([])
const selectedList = ref([...toSafeArray(props.modelValue)])
const isSearching = ref(false)
const hasMore = ref(true)
const scrollbarRef = ref(null)
const popoverRef = ref(null)
// 子级相关状态
const expandedParentIndex = ref(-1) // 展开的父级索引
const highlightedType = ref('parent') // 高亮类型：parent/child
const highlightedParentIndex = ref(-1) // 高亮的父级索引
const highlightedChildIndex = ref(-1) // 高亮的子级索引
// 缓存
const fullListCache = ref({
  list: [],
  page: 1,
  hasMore: true
})
const searchCache = ref(new Map())
const isSearchMode = ref(false)

// === 辅助方法：格式化父子级数据 ===
const formatItem = (item, isChild = false, parentObj = null) => {
  if (typeof item !== 'object' || item == null) {
    return {
      label: String(item),
      value: item,
      isChild,
      isParent: !isChild,
      parentObj: parentObj || null,
      parentValue: parentObj ? parentObj[props.selectValue] : null,
      parentLabel: parentObj ? parentObj[props.selectName] : null
    }
  }
  const nameKey = isChild ? props.childName : props.selectName
  const valueKey = isChild ? props.childValue : props.selectValue

  return {
    ...item,
    label: item[nameKey],
    value: item[valueKey],
    isChild,
    isParent: !isChild,
    parentObj: parentObj || null,
    parentValue: parentObj
      ? parentObj[props.selectValue]
      : item.parentValue || null,
    parentLabel: parentObj
      ? parentObj[props.selectName]
      : item.parentLabel || null
  }
}

// === 判断父级是否被全选子级（联动逻辑）===
const isParentAllChildSelected = (parentItem) => {
  if (!parentItem.children || parentItem.children.length === 0) return false
  // 匹配子级 + 父级对象value
  return parentItem.children.every((child) => {
    return selectedList.value.some(
      (i) =>
        i.isChild &&
        i.value === child.value &&
        i.parentObj?.value === parentItem.value
    )
  })
}

// === 判断父级是否部分选中子级 ===
const isParentPartiallySelected = (parentItem) => {
  if (!parentItem.children || parentItem.children.length === 0) return false

  const selectedCount = parentItem.children.filter((child) => {
    return selectedList.value.some(
      (i) =>
        i.isChild &&
        i.value === child.value &&
        i.parentObj?.value === parentItem.value
    )
  }).length

  return selectedCount > 0 && selectedCount < parentItem.children.length
}

// === 获取父级下的所有子级 ===
const getParentAllChildren = (parentItem) => {
  if (!parentItem.children || parentItem.children.length === 0) return []
  // 子级格式化时传入完整父级对象
  return parentItem.children.map((child) => formatItem(child, true, parentItem))
}

// === 监听外部 modelValue 变化 ===
watch(
  () => props.modelValue,
  (newVal) => {
    const rawValue = newVal
    // 处理初始默认值：multi=false 时，空值/空数组 → null；multi=true 时保持空数组
    const normalizedValue = props.multi
      ? toSafeArray(rawValue) // 多选模式：统一转为数组（兼容null/undefined/对象）
      : // 单值模式：空值/空数组 → null，非空则保留原对象/值
      rawValue === null ||
        rawValue === undefined ||
        (Array.isArray(rawValue) && rawValue.length === 0)
      ? null
      : rawValue

    // 内部处理：统一转为数组（供selectedList使用，不对外暴露）
    const newV = Array.isArray(normalizedValue)
      ? normalizedValue
      : normalizedValue
      ? [normalizedValue]
      : []

    // const newV = toSafeArray(newVal)
    selectedList.value = newV
      .map((item) => {
        // 先处理原始类型
        if (typeof item !== 'object' || item === null) {
          return formatItem(item) // 直接用formatItem转标准对象
        }

        const cleanItem = { ...item }
        if (!props.childKey) {
          delete cleanItem.children // 剔除children字段
        }

        if (!props.parentSelectable && !cleanItem.isChild) return null
        // 确保子级关联完整父级对象
        const parentObj =
          cleanItem.parentObj ||
          (cleanItem.parentValue
            ? options.value.find((p) => p.value === cleanItem.parentValue)
            : null)
        return formatItem(cleanItem, cleanItem.isChild, parentObj)
      })
      .filter(Boolean)
    // console.log(2222222222, selectedList.value)
    if (!props.multi) {
      // currentQuery.value = newVal.length > 0 ? newVal[0].label || '' : ''
      // console.log(11111111, currentQuery.value)
    }
  },
  { immediate: true }
)

// === 父子级高亮/选中判断 ===
const isParentHighlighted = (parentIndex) => {
  // 父级不可选时，禁用父级高亮
  if (!props.parentSelectable) return false
  return (
    highlightedType.value === 'parent' &&
    highlightedParentIndex.value === parentIndex
  )
}

const isChildHighlighted = (parentIndex, childIndex) => {
  return (
    highlightedType.value === 'child' &&
    highlightedParentIndex.value === parentIndex &&
    highlightedChildIndex.value === childIndex
  )
}

// 选中判断：适配完整父级对象
const isSelected = (item, parentItem = null) => {
  // 先处理原始类型item
  if (typeof item !== 'object' || item === null) {
    return selectedList.value.some((i) => i.value === item)
  }

  // 子级判断：匹配value + 父级对象value
  if (item.isChild || parentItem) {
    const parentValue = parentItem ? parentItem.value : item.parentObj?.value
    return selectedList.value.some(
      (i) =>
        i.isChild &&
        i.value === item.value &&
        i.parentObj?.value === parentValue
    )
  }
  // 父级判断：匹配isParent + value
  return selectedList.value.some((i) => i.isParent && i.value === item.value)
}

// === 父子级展开/收起 ===
const toggleChildrenExpand = (parentIndex) => {
  expandedParentIndex.value =
    expandedParentIndex.value === parentIndex ? -1 : parentIndex
}

// === 父级选择逻辑（选中=全选子级，存储完整父级对象）===
const toggleParentSelect = (parentItem, parentIndex) => {
  // 父级不可选时直接返回
  if (!props.parentSelectable) return

  // 查找父级：通过isParent + value匹配
  const idx = selectedList.value.findIndex(
    (i) => i.isParent && i.value === parentItem.value
  )

  if (idx >= 0) {
    // 取消父级：同时删除关联子级（通过parentObj.value匹配）
    selectedList.value = selectedList.value.filter((i) => {
      if (props.childKey) {
        return !(
          i.parentObj?.value === parentItem.value ||
          (i.isParent && i.value === parentItem.value)
        )
      }
      return !(i.isParent && i.value === parentItem.value)
    })
  } else {
    if (props.multi) {
      // 1. 添加完整父级对象
      const formattedParent = formatItem(parentItem)
      selectedList.value.push(formattedParent)
      // 2. 添加该父级下的所有子级（关联完整父级）
      if (props.childKey) {
        const allChildren = getParentAllChildren(parentItem)
        allChildren.forEach((child) => {
          if (
            !selectedList.value.some(
              (i) =>
                i.isChild &&
                i.value === child.value &&
                i.parentObj?.value === parentItem.value
            )
          ) {
            selectedList.value.push(child)
          }
        })
      }
    } else {
      // 单选：清空原有选中，只保留当前父级
      selectedList.value = [formatItem(parentItem)]
      closeDropdown()
    }
  }
  closeDropdown()
  const emitValue = props.multi
    ? [...selectedList.value]
    : selectedList.value[0] || null
  emit('update:modelValue', emitValue)
  emit('change', emitValue)
}

// === 父级复选框切换逻辑 ===
const toggleParentChecked = (parentItem, parentIndex) => {
  // 核心修改：无 childKey 时直接返回（没有子级可操作）
  if (!props.childKey) return
  // 如果没有子项，直接返回
  if (!parentItem.children || parentItem.children.length === 0) return

  // 检查当前父级是否已全选子项
  if (isParentAllChildSelected(parentItem)) {
    // 取消该父级下的所有子级（关联parentObj.value）
    selectedList.value = selectedList.value.filter(
      (i) => !(i.isChild && i.parentObj?.value === parentItem.value)
    )
  } else {
    // 全选该父级下的所有子级（关联完整父级对象）
    const allChildren = getParentAllChildren(parentItem)
    allChildren.forEach((child) => {
      if (
        !selectedList.value.some(
          (i) =>
            i.isChild &&
            i.value === child.value &&
            i.parentObj?.value === parentItem.value
        )
      ) {
        selectedList.value.push(child)
      }
    })
  }

  // 检查父级是否需要被选中（如果父级可选）
  if (props.parentSelectable) {
    const parentIdx = selectedList.value.findIndex(
      (i) => i.isParent && i.value === parentItem.value
    )
    // 子级未全选 → 移除父级
    if (parentIdx >= 0 && !isParentAllChildSelected(parentItem)) {
      selectedList.value.splice(parentIdx, 1)
    }
    // 子级全选 → 添加完整父级
    else if (parentIdx < 0 && isParentAllChildSelected(parentItem)) {
      const formattedParent = formatItem(parentItem)
      if (
        !selectedList.value.some(
          (i) => i.isParent && i.value === formattedParent.value
        )
      ) {
        selectedList.value.push(formattedParent)
      }
    }
  }
  const emitValue = props.multi
    ? [...selectedList.value]
    : selectedList.value[0] || null
  emit('update:modelValue', emitValue)
  emit('change', emitValue)
}

// === 子级选择逻辑（全选子级联动父级）===
const toggleChildSelect = (childItem, parentIndex, childIndex, parentItem) => {
  // 核心修改：无 childKey 时直接返回（非多层级场景不处理子级选择）
  if (!props.childKey) return

  const realParentItem = parentItem || options.value[parentIndex]
  // 子级格式化：传入完整父级对象
  const formattedChild = formatItem(childItem, true, realParentItem)

  // 查找子级：匹配isChild + value + 父级对象value
  const idx = selectedList.value.findIndex(
    (i) =>
      i.isChild &&
      i.value === formattedChild.value &&
      i.parentObj?.value === realParentItem.value
  )

  if (idx >= 0) {
    // 取消子级选中
    selectedList.value.splice(idx, 1)

    // 父级可选时，检查是否需要取消父级
    if (props.parentSelectable) {
      const parentIdx = selectedList.value.findIndex(
        (i) => i.isParent && i.value === realParentItem.value
      )
      if (parentIdx >= 0 && !isParentAllChildSelected(realParentItem)) {
        selectedList.value.splice(parentIdx, 1)
      }
    }
  } else {
    if (props.multi) {
      // 多选：添加子级（关联完整父级）
      selectedList.value.push(formattedChild)

      // 父级可选时，子级全选则自动选中父级
      if (props.parentSelectable && isParentAllChildSelected(realParentItem)) {
        const formattedParent = formatItem(realParentItem)
        if (
          !selectedList.value.some(
            (i) => i.isParent && i.value === formattedParent.value
          )
        ) {
          selectedList.value.push(formattedParent)
        }
      }
    } else {
      // 单选：清空原有选中，只保留当前子级
      selectedList.value = [formattedChild]
      closeDropdown()
    }
  }

  const emitValue = props.multi
    ? [...selectedList.value]
    : selectedList.value[0] || null
  emit('update:modelValue', emitValue)
  emit('change', emitValue)
}

// === 键盘导航 ===
const highlightNext = () => {
  if (props.childKey) {
    return
  }
  if (options.value.length === 0) return

  if (highlightedType.value === 'parent') {
    const currentParentIndex = highlightedParentIndex.value
    const currentParent = options.value[currentParentIndex]

    // 父级不可选时，直接切换到子级或下一个父级
    if (!props.parentSelectable) {
      if (
        currentParentIndex >= 0 &&
        currentParent?.children?.length &&
        expandedParentIndex.value === currentParentIndex
      ) {
        highlightedType.value = 'child'
        highlightedChildIndex.value = 0
      } else {
        highlightedParentIndex.value =
          (currentParentIndex + 1) % options.value.length
      }
      scrollToHighlighted()
      return
    }

    if (
      currentParentIndex >= 0 &&
      currentParent?.children?.length &&
      expandedParentIndex.value === currentParentIndex
    ) {
      highlightedType.value = 'child'
      highlightedChildIndex.value = 0
    } else {
      highlightedParentIndex.value =
        (currentParentIndex + 1) % options.value.length
    }
  } else {
    const currentParent = options.value[highlightedParentIndex.value]
    const childCount = currentParent.children.length

    if (highlightedChildIndex.value < childCount - 1) {
      highlightedChildIndex.value += 1
    } else {
      highlightedType.value = 'parent'
      highlightedParentIndex.value =
        (highlightedParentIndex.value + 1) % options.value.length
      highlightedChildIndex.value = -1
    }
  }
  scrollToHighlighted()
}

const highlightPrev = () => {
  if (props.childKey) {
    return
  }
  if (options.value.length === 0) return

  if (highlightedType.value === 'child') {
    if (highlightedChildIndex.value > 0) {
      highlightedChildIndex.value -= 1
    } else {
      highlightedType.value = 'parent'
      highlightedChildIndex.value = -1
    }
  } else {
    // 父级不可选时，跳过父级高亮逻辑
    if (!props.parentSelectable) {
      highlightedParentIndex.value =
        (highlightedParentIndex.value - 1 + options.value.length) %
        options.value.length
      const prevParent = options.value[highlightedParentIndex.value]
      if (
        prevParent?.children?.length &&
        expandedParentIndex.value === highlightedParentIndex.value
      ) {
        highlightedType.value = 'child'
        highlightedChildIndex.value = prevParent.children.length - 1
      }
      scrollToHighlighted()
      return
    }

    highlightedParentIndex.value =
      (highlightedParentIndex.value - 1 + options.value.length) %
      options.value.length

    const prevParent = options.value[highlightedParentIndex.value]
    if (
      prevParent?.children?.length &&
      expandedParentIndex.value === highlightedParentIndex.value
    ) {
      highlightedType.value = 'child'
      highlightedChildIndex.value = prevParent.children.length - 1
    }
  }
  scrollToHighlighted()
}

// === 滚动到高亮项 ===
const scrollToHighlighted = () => {
  nextTick(() => {
    if (!scrollbarRef.value?.wrapRef) return

    const wrap = scrollbarRef.value.wrapRef
    let targetEl = null

    if (highlightedType.value === 'parent') {
      const parentItems = wrap.querySelectorAll(
        '.parent-item > div:first-child'
      )
      targetEl = parentItems[highlightedParentIndex.value]
    } else {
      const childItems = wrap.querySelectorAll(
        `.parent-item:nth-child(${highlightedParentIndex.value + 1}) .pl-6 div`
      )
      targetEl = childItems[highlightedChildIndex.value]
    }

    if (targetEl) {
      const itemHeight = 36
      const containerTop = wrap.scrollTop
      const containerBottom = containerTop + wrap.clientHeight
      const targetTop = targetEl.offsetTop
      const targetBottom = targetTop + itemHeight

      if (targetTop < containerTop) {
        wrap.scrollTop = targetTop - 10
      } else if (targetBottom > containerBottom) {
        wrap.scrollTop = targetBottom - wrap.clientHeight + 10
      }
    }
  })
}

// === 选中高亮项 ===
const selectHighlighted = async () => {
  if (props.childKey) {
    return
  }
  if (highlightedType.value === 'parent' && highlightedParentIndex.value >= 0) {
    props.parentSelectable &&
      toggleParentSelect(
        options.value[highlightedParentIndex.value],
        highlightedParentIndex.value
      )
  } else if (
    highlightedType.value === 'child' &&
    highlightedParentIndex.value >= 0 &&
    highlightedChildIndex.value >= 0
  ) {
    const parentItem = options.value[highlightedParentIndex.value]
    const childItem = parentItem.children[highlightedChildIndex.value]
    toggleChildSelect(
      childItem,
      highlightedParentIndex.value,
      highlightedChildIndex.value,
      parentItem // 传入完整父级对象
    )
  }
  // await nextTick()
  // closeDropdown()
}

// === 加载数据 ===
const loadFullListPage = async () => {
  if (!fullListCache.value.hasMore || isSearching.value) return

  isSearching.value = true
  try {
    const queryData = {
      page: fullListCache.value.page,
      pageSize: props.pageSize
    }

    // 如果有queryParams就要加上
    if (props.queryParams) {
      Object.assign(queryData, props.queryParams)
    }

    const [err, res] = await to(props.queryMethod(queryData))

    if (!err && res?.data?.records?.length) {
      const list = res.data.records.map((item) => {
        const formattedParent = formatItem(item) // 父级完整对象
        if (props.childKey) {
          const childList = getNestedValue(item, props.childKey)
          if (childList?.length) {
            // 子级关联完整父级对象
            formattedParent.children = childList.map((child) =>
              formatItem(child, true, formattedParent)
            )
          }
        }
        return formattedParent
      })
      fullListCache.value.list.push(...list)
      fullListCache.value.page += 1
      fullListCache.value.hasMore = list.length === props.pageSize
      options.value = [...fullListCache.value.list]
      hasMore.value = fullListCache.value.hasMore
    } else {
      fullListCache.value.hasMore = false
      hasMore.value = false
    }
  } finally {
    isSearching.value = false
  }
}

const loadSearchPage = async (query) => {
  const key = query || ''
  if (!searchCache.value.has(key)) {
    searchCache.value.set(key, { list: [], page: 1, hasMore: true })
  }
  const cache = searchCache.value.get(key)

  if (!cache.hasMore || isSearching.value) return
  isSearching.value = true

  try {
    const [err, res] = await to(
      props.queryMethod({
        page: cache.page,
        pageSize: props.pageSize,
        conditions: query
      })
    )
    if (!err && res?.data?.records?.length) {
      const list = res.data.records
        .map((item) => {
          const formattedParent = formatItem(item) // 父级完整对象
          if (props.childKey) {
            const childList = getNestedValue(item, props.childKey)
            if (childList?.length) {
              // 子级关联完整父级对象 + 过滤搜索关键词
              const filteredChildren = childList
                .filter((child) => child[props.childName].includes(query))
                .map((child) => formatItem(child, true, formattedParent))

              // 保留所有子项但标记是否匹配，这样展开按钮始终显示
              formattedParent.children = childList.map((child) => {
                const formattedChild = formatItem(child, true, formattedParent)
                // 标记子项是否匹配搜索条件
                formattedChild.matchesSearch =
                  child[props.childName].includes(query)
                return formattedChild
              })

              // 只显示匹配搜索条件的子项（用于过滤显示）
              formattedParent.filteredChildren = filteredChildren
            }
          }
          return formattedParent
        })
        .filter((item) => {
          // 核心修改：无 childKey 时只判断父级是否匹配
          if (!props.childKey) {
            return item.label.includes(query)
          }
          return item.label.includes(query) || item.children?.length > 0
        })

      cache.list.push(...list)
      cache.page += 1
      cache.hasMore = list.length === props.pageSize
      options.value = [...cache.list]
      hasMore.value = cache.hasMore
      // console.log(222222222222222222, options.value)
    } else {
      cache.hasMore = false
      hasMore.value = false
      options.value = []
    }
  } finally {
    isSearching.value = false
  }
}

// === 聚焦处理 ===
const onFocus = () => {
  highlightedType.value = 'parent'
  highlightedParentIndex.value = -1
  highlightedChildIndex.value = -1
  expandedParentIndex.value = -1

  const query = currentQuery.value?.trim()

  // ===== 新增：禁用缓存时清空所有缓存并重置分页 =====
  if (props.disableCache) {
    // 清空全量列表缓存
    fullListCache.value = {
      list: [],
      page: 1,
      hasMore: true
    }
    // 清空搜索缓存
    searchCache.value.clear()
    // 重置选项列表
    options.value = []
    hasMore.value = true
  }
  console.log('进来了 ')

  if (!query) {
    isSearchMode.value = false
    if (
      props.disableCache ||
      (fullListCache.value.list.length === 0 && fullListCache.value.hasMore)
    ) {
      loadFullListPage()
    }
    options.value = [...fullListCache.value.list]
    hasMore.value = fullListCache.value.hasMore

    if (!props.multi && selectedList.value.length > 0) {
      const selectedItem = selectedList.value[0]
      if (selectedItem.isChild) {
        // 通过父级对象value查找父级索引
        const parentIndex = options.value.findIndex(
          (p) => p.value === selectedItem.parentObj?.value
        )
        if (parentIndex >= 0) {
          highlightedParentIndex.value = parentIndex
          expandedParentIndex.value = parentIndex
          const childIndex = options.value[parentIndex].children.findIndex(
            (c) =>
              c.value === selectedItem.value &&
              c.parentObj?.value === selectedItem.parentObj?.value
          )
          if (childIndex >= 0) {
            highlightedType.value = 'child'
            highlightedChildIndex.value = childIndex
          }
        }
      } else if (props.parentSelectable) {
        const parentIndex = options.value.findIndex(
          (p) => p.value === selectedItem.value
        )
        if (parentIndex >= 0) {
          highlightedParentIndex.value = parentIndex
        }
      }
    } else if (options.value.length > 0) {
      highlightedParentIndex.value = 0
    }
  } else {
    isSearchMode.value = true
    const cache = searchCache.value.get(query)
    if (props.disableCache || !cache?.list.length) {
      loadSearchPage(query)
    } else {
      options.value = [...cache.list]
      hasMore.value = cache.hasMore
    }
    if (options.value.length > 0) {
      highlightedParentIndex.value = 0
    }
  }
  highlightedParentIndex.value = -1
  highlightedChildIndex.value = -1
  expandedParentIndex.value = -1
  nextTick(() => {
    openDropdown.value = true
    scrollToHighlighted()
  })
  emit('focus')
}

// === 其他方法 ===
const closeDropdown = async () => {
  // openDropdown.value = false
  highlightedType.value = 'parent'
  highlightedParentIndex.value = -1
  highlightedChildIndex.value = -1
  expandedParentIndex.value = -1
  await nextTick()
  popoverRef.value?.hide()
  await nextTick()
  inputRef.value?.blur()
  const emitValue = props.multi
    ? [...selectedList.value]
    : selectedList.value[0] || null
  emit('update:modelValue', emitValue)
  emit('blur')
}

const onClear = () => {
  selectedList.value = []
  currentQuery.value = ''
  const emitValue = props.multi ? [] : null
  emit('update:modelValue', emitValue)
  emit('clear')

  isSearchMode.value = false
  // ===== 新增：禁用缓存时清空缓存 =====
  if (props.disableCache) {
    fullListCache.value = {
      list: [],
      page: 1,
      hasMore: true
    }
    searchCache.value.clear()
    options.value = []
    hasMore.value = true
    loadFullListPage() // 直接加载新数据
  } else {
    if (fullListCache.value.list.length === 0 && fullListCache.value.hasMore) {
      loadFullListPage()
    } else {
      options.value = [...fullListCache.value.list]
      hasMore.value = fullListCache.value.hasMore
    }
  }
}

const handleScroll = throttle(({ scrollTop }) => {
  const wrap = scrollbarRef.value?.wrapRef
  if (!wrap || isSearching.value || !hasMore.value) return

  const scrollHeight = wrap.scrollHeight
  const clientHeight = wrap.clientHeight
  if (scrollHeight - scrollTop <= clientHeight + 10) {
    selectScroll()
  }
}, 160)

const selectScroll = async () => {
  if (isSearching.value) return

  if (isSearchMode.value) {
    const query = currentQuery.value?.trim()
    if (query && searchCache.value.has(query)) {
      await loadSearchPage(query)
    }
  } else {
    await loadFullListPage()
  }
}

const debouncedSearch = debounce((query) => {
  const trimmed = query?.trim() || ''
  if (trimmed === '') {
    isSearchMode.value = false
    options.value = [...fullListCache.value.list]
    hasMore.value = fullListCache.value.hasMore

    if (fullListCache.value.list.length === 0 && fullListCache.value.hasMore) {
      loadFullListPage()
    }
  } else {
    isSearchMode.value = true
    loadSearchPage(trimmed)
  }
}, 300)

const onSearch = (query) => {
  currentQuery.value = query
  debouncedSearch(query)
}

// === Dialog 相关 ===
const openDialogFlag = ref(false)
const openDialogFn = () => {
  openDialogFlag.value = true
  emit('openDialog')
}
const handleClose = () => {
  openDialogFlag.value = false
  emit('closeDialog')
}
const handleSave = (state) => {
  openDialogFlag.value = false
  emit('confirmDialog', state)

  const newSelected = toSafeArray(state.selection)
    .map((item) => {
      // 处理原始类型（字符串/数字）→ 转为标准对象
      if (typeof item !== 'object' || item === null) {
        return {
          label: String(item),
          value: item,
          isChild: false,
          isParent: true,
          parentObj: null,
          parentValue: null,
          parentLabel: null
        }
      }

      // 确保父子级都关联完整对象
      if (!item.isChild) {
        return formatItem(item) // 父级完整对象
      }
      return formatItem(item, true, item.parentObj || null) // 子级关联父级对象
    })
    .filter((item) => {
      if (!props.parentSelectable && !item.isChild) return false
      return true
    })

  selectedList.value = newSelected
  const emitValue = props.multi ? newSelected : newSelected[0] || null
  emit('update:modelValue', emitValue)
  emit('change', emitValue)

  // if (!props.multi && newSelected.length > 0) {
  //   currentQuery.value = newSelected[0].label
  // }
}
const handleSelectChange = () => {}

// === 清理 ===
onBeforeUnmount(() => {
  debouncedSearch?.cancel?.()
  handleScroll?.cancel?.()

  fullListCache.value.list = []
  fullListCache.value.page = 1
  fullListCache.value.hasMore = true

  searchCache.value.clear()

  options.value = []
  selectedList.value = []
  highlightedType.value = 'parent'
  highlightedParentIndex.value = -1
  highlightedChildIndex.value = -1
  expandedParentIndex.value = -1
  openDropdown.value = false
  isSearching.value = false
  hasMore.value = true
})
</script>

<style scoped>
.parent-item {
  border-bottom: none;
}

.parent-item:last-child {
  border-bottom: none;
}

/* 子级缩进样式优化 */
.pl-6 {
  padding-left: 1.5rem;
  margin: 2px 0;
}

.border-l-2 {
  border-left-width: 2px;
}

.border-gray-200 {
  border-color: #e5e7eb;
}

/* 过渡效果 */
.fade-enter-active,
.fade-leave-active {
  transition: all 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>
