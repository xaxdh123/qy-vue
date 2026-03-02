<template>
  <qyDialog
    :model-value="props.open"
    width="1200px"
    destroy-on-close
    align-center
    :title="props.title"
    append-to-body
    draggable
    @opened="init"
    @closed="handleClosed"
    @confirm="submit"
    @cancel="handleClosed"
  >
    <div class="w-full h-full">
      <div class="flex justify-between">
        <div class="flex items-center">
          <span class="mr-2 text-nowrap font-bold">已选</span>
          <div v-if="state.selection?.length" class="flex flex-wrap gap-1 ml-1">
            <el-tag
              v-for="element in state.selection"
              closable
              @close="handleCloseTag(element)"
            >
              {{ element[props.tagName] }}
            </el-tag>
          </div>
          <div v-else>
            <el-tag type="info" class="ml-1"> 无 </el-tag>
          </div>
        </div>
        <div class="flex items-start justify-center">
          <slot name="moreBtn"></slot>
          <el-button size="small" @click="copySelection">复制</el-button>
          <el-button size="small" @click="state.pasteDataDialog = true"
            >粘贴</el-button
          >
        </div>
      </div>
      <div class="items-center h-full justify-center mt-2">
        <!-- 如果有tableData，就不用loading -->
        <div v-loading="loading">
          <el-form inline>
            <div class="flex justify-between">
              <div>
                <el-form-item label="分类" v-if="props.category">
                  <el-tree-select
                    v-model="queryForm.category[0]"
                    class="w-full"
                    filterable
                    :disabled="props.queryParams"
                    :data="state.categories"
                    clearable
                    placeholder="请选择分类"
                    check-strictly
                    :render-after-expand="false"
                    @change="handleConditionChange"
                  />
                </el-form-item>
                <slot name="customInput"></slot>

                <el-form-item label="搜索">
                  <el-input
                    v-model="queryForm[props.searchKey]"
                    clearable
                    style="width: 180px"
                    @keydown.enter.prevent="handleConditionChange"
                  />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleConditionChange">
                    查询
                  </el-button>
                </el-form-item>
              </div>
              <div>
                <el-button
                  type="primary"
                  @click="state.dialogOpen = true"
                  v-if="props.append"
                >
                  新增
                </el-button>
                <slot name="bar" />
              </div>
            </div>
          </el-form>

          <div>
            <qy-table
              ref="tableRef"
              :data="state.tableData"
              :row-key="props.mainKey"
              border
              max-height="415px"
              highlight-current-row
              @selection-change="handleSelectionChange"
              @row-click="pushRow"
            >
              <el-table-column
                v-if="props.selection === 'multi'"
                type="selection"
                reserve-selection
                width="35"
              />
              <!--
                :selectable="props.tableProps.selectable"
               -->
              <cols />
            </qy-table>

            <pagination
              class="!mb-0"
              v-show="state.total > 0"
              v-model:page="queryForm.page"
              v-model:limit="queryForm.pageSize"
              :total="state.total"
              @pagination="handleConditionChange"
            />
          </div>
        </div>
        <el-dialog v-model="state.pasteDataDialog" title="粘贴数据">
          <div>
            <el-input type="textarea" v-model="state.pasteData" :rows="8">
            </el-input>
            <div class="mt-2 text-right">
              <el-button @click="state.pasteDataDialog = false">取消</el-button>
              <el-button type="primary" @click="setSelection(state.pasteData)"
                >确认</el-button
              >
            </div>
          </div>
        </el-dialog>
        <slot
          name="dialog"
          :state="state"
          :form="queryForm"
          :getData="handleConditionChange"
        />
      </div>
    </div>
  </qyDialog>
</template>
<script setup>
import {
  useAttrs,
  withDefaults,
  reactive,
  ref,
  watch,
  nextTick,
  provide,
  defineComponent,
  toRaw,
  getCurrentInstance
} from 'vue'
import { isFunction } from '@qiyin/utils'
import { ElMessage, ElTable } from 'element-plus'
import to from 'await-to-js'
import { arrayToTree, addPropertyToTree, getValueByPath } from '@qiyin/utils'
import { useClipboard } from '@vueuse/core'
import qyDialog from '@qiyin/components/qyDialog'
import { cloneDeep } from 'lodash-es'
import { useHeight, useCol } from '@qiyin/hooks'
import qyTable from '@qiyin/components/qyTable'

const attrs = useAttrs()
const emit = defineEmits(['close', 'submit', 'select-change'])
defineExpose({
  handleConditionChange,
  getTableRef: () => tableRef,
  getTableData: () => state.tableData
})

const { proxy } = getCurrentInstance()

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  selection: {
    type: String,
    default: 'single'
  },
  searchKey: {
    type: String,
    default: 'conditions'
  },
  mainKey: {
    type: String,
    default: ''
  },
  tagName: {
    type: String,
    default: ''
  },
  selected: {
    type: Array,
    default: () => []
  },
  category: {
    type: Function,
    default: () => {}
  },
  categoryName: {
    type: String,
    default: 'cateName'
  },
  categoryValue: {
    type: String,
    default: 'cateValue'
  },
  append: {
    type: Boolean,
    default: false
  },
  delete: {
    type: Boolean,
    default: false
  },
  queryParams: {
    type: Object,
    default: () => {}
  },
  select: {
    type: Array,
    default: () => []
  },
  cols: {
    type: Function,
    default: () => []
  },
  query: {
    type: Function,
    default: () => {}
  }
})

const queryForm = reactive({
  category: [],
  code: '',
  [props.searchKey]: '',
  page: 1,
  pageSize: 10,
  ...props.queryParams
})
const tableRef = ref(null)
const state = reactive({
  total: 0,
  tableData: [],
  open: false,
  selection: props.selected,
  categories: [],
  tableRef: tableRef.value,
  drag: false,
  dialogOpen: false,
  pasteData: '',
  pasteDataDialog: false
})
const loading = ref(false)
const initialized = ref(false)

const selection = ref([])

const { cols } = useCol(toRaw(props.cols))

const { copy } = useClipboard()

watch(
  [() => props.selected, () => props.open],
  () => {
    if (props.open && props.selected?.length) {
      // 无论是否有数据，都先保留选中状态
      state.selection = [...props.selected]
      selection.value = [...props.selected]
      // 有数据时再尝试高亮
      if (state.tableData.length) {
        checkCurrentPageSelected()
      }
    }
  },
  { immediate: true, deep: true }
)

watch(
  () => props.title,
  () => {
    state.selection = []
    // 重置queryForm
    queryForm.category = []
    if (props.searchKey) {
      queryForm[props.searchKey] = ''
    }
    queryForm.page = 1
    queryForm.pageSize = 10
    queryForm.code = ''
    if (props.queryParams) {
      for (const key in props.queryParams) {
        queryForm[key] = props.queryParams[key]
      }
    }

    tableRef.value?.clearSelection()
    // 只有弹窗打开时才重新加载，避免空触发
    if (props.open) {
      init()
    }
  }
)

watch(
  () => state.pasteDataDialog,
  () => {
    state.pasteData = ''
  }
)

async function init() {
  // console.log('init执行了', queryForm)
  if (initialized.value || !props.open) return
  initialized.value = true
  try {
    await getCategory()
    await handleConditionChange()
    // 数据加载完成后再执行默认选中（避免时机不对）
    // console.log('数据加载完成后再执行默认选中', props.selected)
    if (props.selected?.length) {
      setDefaultSelect()
    }
  } finally {
    // 无论成功失败，都重置标记
    initialized.value = false
  }
}

async function getData(pagination) {
  // console.log('getData执行了', queryForm)
  if (!props.query) return
  // const [currentSelectRow] = state.selection ?? []
  queryForm.page = pagination?.page || queryForm.page
  const category = getCategoryQueryParam(state.categories)
  const body = {
    ...queryForm,
    [props['searchKey']]: queryForm[props.searchKey].trim(),
    category
  }
  let [err, res] = await to(props.query(body))
  if (err) return
  if (props.responseFormatter) {
    res = await props.responseFormatter(res)
  }
  state.tableData = res.data.records
  state.total = res.data.total
  // nextTick(() => {
  //   if (props.selection === 'single' && currentSelectRow) {
  //     tableRef.value.toggleRowSelection(currentSelectRow, true)
  //     tableRef.value.setCurrentRow(currentSelectRow)
  //   }
  // })

  return res
}

async function getCategory() {
  if (!props.category) return
  if (Array.isArray(props.category)) {
    return (state.categories = props.category)
  }
  const [err, res] = await to(props.category())
  if (err) return

  const tree = arrayToTree(res.data, props.categoryValue)
  addPropertyToTree(tree, props.categoryName, props.categoryValue)
  state.categories = tree
  if (props.queryParams) {
    for (const key in props.queryParams) {
      queryForm[key] = props.queryParams[key]
    }
  }
}

async function handleConditionChange() {
  if (!props.tagName) return

  // 如果queryForm.category不是数组要转成数组
  if (queryForm.category && !Array.isArray(queryForm.category)) {
    queryForm.category = [queryForm.category]
  }

  loading.value = true
  await getData()
  loading.value = false

  checkCurrentPageSelected()
}

// 新增：检查当前页是否有选中项，有则高亮（核心函数）
const checkCurrentPageSelected = () => {
  if (!props.selected?.length || !props.mainKey) return

  if (props.selection === 'single') {
    // 单选逻辑（不变）
    const targetId = props.selected[0][props.mainKey]
    const targetRow = state.tableData.find(
      (row) => row[props.mainKey] === targetId
    )
    if (targetRow) {
      safeSetSingleHighlight(targetRow)
    } else {
      nextTick(() => {
        tableRef.value?.setCurrentRow(null)
        state.selection = [...props.selected]
        selection.value = [...props.selected]
      })
    }
  } else {
    // 新增：多选逻辑 - 检查当前页所有行，匹配选中项则勾选
    nextTick(() => {
      // 先清空当前页勾选（避免残留）
      tableRef.value?.clearSelection()
      // 遍历当前页数据，匹配选中项则勾选
      state.tableData.forEach((row) => {
        const isInSelected = props.selected.some(
          (s) => s[props.mainKey] === row[props.mainKey]
        )
        if (isInSelected) {
          tableRef.value?.toggleRowSelection(row, true)
        }
      })
      // 同步当前页勾选状态到selection.value
      selection.value = tableRef.value?.getSelectionRows() || []
      // 保留完整选中状态（跨页）
      state.selection = [...props.selected]
    })
  }
}

function setDefaultSelect() {
  if (!props.selected?.length || !state.tableData.length) {
    // 无选中项/无表格数据：保留原始选中状态
    state.selection = [...props.selected]
    selection.value = []
    return
  }
  nextTick(() => {
    // 先清空，避免残留选中
    tableRef.value?.clearSelection()
    tableRef.value?.setCurrentRow(null)

    if (props.selection === 'single') {
      checkCurrentPageSelected()
    } else {
      // 多选：强制勾选当前页匹配的选中项
      props.selected.forEach((selectRow) => {
        const targetRow = state.tableData.find(
          (row) => row[props.mainKey] === selectRow[props.mainKey]
        )
        if (targetRow) {
          tableRef.value?.toggleRowSelection(targetRow, true)
        }
      })
      // 保留完整选中状态
      state.selection = [...props.selected]
      // 仅同步当前页勾选的行
      selection.value = tableRef.value?.getSelectionRows() || []
    }
  })
}

function copySelection() {
  copy(JSON.stringify(state.selection))
  ElMessage.success('复制成功')
}

function setSelection(data) {
  try {
    if (typeof data === 'string') {
      data = JSON.parse(data)
    }
  } catch (e) {
    ElMessage.error(`粘贴错误: ${e.message}`)
  }

  for (const item of data) {
    const index = state.selection.findIndex(
      (i) => i[props.mainKey] === item[props.mainKey]
    )
    if (index === -1) {
      state.selection.push(item)
      tableRef.value.toggleRowSelection(item, true)
    }
  }

  state.pasteDataDialog = false
  getData()
}

function getCategoryQueryParam(categories) {
  const { category } = queryForm
  if (!category || !category.length) return []

  const searchCategory = (list, targetValue) => {
    for (const item of list) {
      if (item.value === targetValue) return item
      const res = searchCategory(item.children, targetValue)
      if (res) return res
    }
  }

  const cates = []

  // 处理数组情况：遍历每个选中的分类
  if (Array.isArray(category)) {
    category.forEach((catValue) => {
      const target = searchCategory(categories, catValue)
      if (target) {
        const getList = (item, cates) => {
          cates.push(item.value)
          for (const i of item.children) {
            getList(i, cates)
          }
        }
        getList(target, cates)
      }
    })
  } else {
    // 处理单个值情况（兼容性）
    const target = searchCategory(categories, category)
    const getList = (item, cates) => {
      cates.push(item.value)
      for (const i of item.children) {
        getList(i, cates)
      }
    }
    getList(target, cates)
  }

  // console.log('dailog', cates, category, categories)
  return cates
}

function submit() {
  // console.log('submit', state)
  emit('submit', state)
}

function handleClosed() {
  emit('close')
}
// 保留安全高亮工具函数（核心）
const safeSetSingleHighlight = (targetRow) => {
  // 用 setTimeout 兜底，确保表格渲染完成（解决初始化回显残留）
  setTimeout(() => {
    // 第一步：强制清空所有高亮行（关键中的关键）
    tableRef.value?.setCurrentRow(null)
    // 第二步：只设置目标行高亮
    if (targetRow) {
      tableRef.value?.setCurrentRow(targetRow)
    }
    // 第三步：同步所有状态，避免数据和视图不一致
    state.selection = targetRow ? [targetRow] : []
    selection.value = targetRow ? [targetRow] : []
  }, 30) // 30ms 足够覆盖表格异步渲染的延迟
}

function handleSelectionChange(selectedRows) {
  // console.log('handleSelectionChange', selectedRows)
  if (props.selection !== 'multi') return

  // 1. 获取当前页勾选的行ID
  const currentPageSelectedIds = selectedRows.map((row) => row[props.mainKey])
  // 2. 过滤出所有选中项中，非当前页的项（跨页保留）
  const crossPageSelected = state.selection.filter(
    (s) =>
      !state.tableData.some((row) => row[props.mainKey] === s[props.mainKey])
  )
  // 3. 合并：跨页保留项 + 当前页勾选项
  const newSelection = [...crossPageSelected, ...selectedRows]
  // 4. 去重（按主键）
  const uniqueSelection = Array.from(
    new Set(newSelection.map((s) => s[props.mainKey]))
  ).map((id) => newSelection.find((s) => s[props.mainKey] === id))

  // 5. 同步状态
  selection.value = selectedRows // 仅当前页勾选的行（给表格用）
  state.selection = uniqueSelection // 完整跨页选中项
  // 同步到props.selected（可选，根据业务需要）
  // emit('update:selected', uniqueSelection)
}

function handleCurrentChange(row) {
  return
  console.log('handleCurrentChange', row, state, selection.value)
  if (props.selection !== 'single') return
  // 清空之前的选中状态
  tableRef.value?.clearSelection()
  if (row) {
    proxy?.$refs.tableRef.setCurrentRow(row)
    selection.value = [row]
    state.selection = [row]
  } else {
    selection.value = []
    state.selection = []
  }
}

function pushRow(row) {
  // console.log('pushRow', row, state, selection.value)
  if (props.selection === 'single') {
    safeSetSingleHighlight(row)
  } else {
    // 多选模式：点击行切换选中状态
    const isSelected = state.selection.some(
      (val) => val[props.mainKey] === row[props.mainKey]
    )

    if (isSelected) {
      // 取消选中
      state.selection = state.selection.filter(
        (val) => val[props.mainKey] !== row[props.mainKey]
      )
      tableRef.value?.toggleRowSelection(row, false)
    } else {
      // 新增选中
      state.selection.push(row)
      tableRef.value?.toggleRowSelection(row, true)
    }

    // 同步多选选中状态
    selection.value = tableRef.value?.getSelectionRows() || []
  }

  emit('select-change', row)
}

function handleCloseTag(value) {
  state.selection = state.selection.filter((i) => i !== value)
  if (props.selection === 'single') {
    state.selection = []
    selection.value = []
    tableRef.value?.setCurrentRow(null) // 清空高亮
    tableRef.value?.clearSelection() // 清空勾选（防止残留）
  } else {
    // 多选模式：只取消当前标签对应的行
    const targetRow = state.tableData.find(
      (row) => row[props.mainKey] === value[props.mainKey]
    )

    if (targetRow) {
      tableRef.value?.toggleRowSelection(targetRow, false)
    }

    // 重新同步选中状态
    state.selection = tableRef.value?.getSelectionRows() || []
    selection.value = state.selection
  }
}
</script>
<style lang="scss" scoped>
:deep(.el-switch) {
  height: 24px;
}

:deep(.el-select) {
  width: 120px;
}

:deep(.el-form-item) {
  margin-bottom: 8px;
}

:deep(.success-row) {
  --el-table-tr-bg-color: var(--el-fill-color-light) !important;
  cursor: not-allowed;
}

:deep(.el-table .el-table__cell) {
  padding: 8px 0;
}
</style>
