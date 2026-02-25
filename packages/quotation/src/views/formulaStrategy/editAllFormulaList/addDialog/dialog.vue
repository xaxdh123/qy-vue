<template>
  <div class="w-full h-full">
    <div class="flex justify-end">
      <!-- <div class="font-bold">
        {{ props.title }}
      </div> -->
      <!-- <div class="selected-attrs items-center">
        <span class="whitespace-nowrap">已选项</span>
        <div v-if="state.selection.length">
          <el-tooltip
            content="拖拽选择调整顺序"
            placement="right"
            effect="light"
          >
            <div class="flex flex-wrap">
              <div
                v-for="(element, index) in state.selection"
                :key="element[props.mainKey]"
                data-group="tree-node-container"
                v-draggable="{
                  options: {
                    group: {
                      name: 'tree-node',
                      pull: 'clone',
                      put: false
                    },
                    animation: 150,
                    ghostClass: 'opacity-0',
                    onEnd: (evt) => handleDraggleEnd(evt, element)
                  }
                }"
              >
                <el-tag
                  closable
                  class="mr-2 mt-1"
                  @close="handleCloseTag(element)"
                >
                  {{ getValueByPath(element, props.tagName) }}
                </el-tag>
              </div>
            </div>
          </el-tooltip>
        </div>
        <div v-else>
          <el-tag type="info" class="mr-2 mt-1"> 无 </el-tag>
        </div>
      </div> -->
      <div class="flex items-center justify-center">
        <div
          class="text-sm text-gray-400 flex items-center justify-center"
          v-if="attrType.name === 'formulaCombinationVOList'"
        >
          <span class="min-w-[115px]">以复制的方式添加</span>
          <el-tooltip
            effect="light"
            :content="
              isCopy ? '以复制成新公式的方式编辑公式' : '以原公式的方式编辑公式'
            "
            placement="bottom"
          >
            <el-switch class="mx-2" v-model="isCopy" @change="isCopyChange" />
          </el-tooltip>
        </div>
        <el-button size="small" @click="copySelection">复制</el-button>
        <el-button size="small" @click="state.pasteDataDialog = true"
          >粘贴</el-button
        >
      </div>
    </div>
    <div class="items-center h-full justify-center">
      <!-- 如果有tableData，就不用loading -->
      <div class="mt-4" v-loading="props.tableData ? false : loading">
        <el-form inline>
          <div class="flex justify-between">
            <div>
              <slot name="customInput"></slot>
              <el-form-item
                style="margin-right: 24px"
                label="分类"
                v-if="props.category"
              >
                <el-tree-select
                  v-model="queryForm.category"
                  class="w-full"
                  :data="state.categories"
                  clearable
                  placeholder="请选择分类"
                  check-strictly
                  :render-after-expand="false"
                  @change="handleConditionChange"
                />
              </el-form-item>
              <el-form-item
                style="margin-right: 24px"
                label="类型"
                v-if="props.type"
              >
                <el-select
                  v-model="queryForm.type"
                  @change="handleConditionChange"
                  style="width: 120px"
                  clearable
                  v-bind="props.typeSelectionProps"
                >
                  <el-option
                    v-for="item in props.type"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item
                style="margin-right: 24px"
                label="搜索"
                v-if="props.searchKey && !props.tableData"
              >
                <el-input
                  v-model="queryForm[props.searchKey]"
                  clearable
                  style="width: 180px"
                  @keydown.enter.prevent="handleConditionChange"
                />
              </el-form-item>
              <el-form-item
                v-if="props.searchKey && !props.tableData"
                style="margin-right: 24px"
              >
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
          <div>
            <div>
              <el-table
                ref="tableRef"
                :data="state.tableData"
                highlight-current-row
                @select="handleSelect"
                @select-all="handleSelect"
                @row-click="pushRow"
                :row-key="props.mainKey"
                :key="props.title"
                :row-class-name="tableRowClassName"
                border
                v-bind="props.tableProps"
                max-height="415px"
              >
                <!-- <el-table-column
                  v-if="
                    props.selection === 'multi' &&
                    props.attrType.name != 'formVOList' &&
                    props.attrType.name != 'formModelVOList'
                  "
                  type="selection"
                  reserve-selection
                  :selectable="props.tableProps.selectable"
                  width="35"
                /> -->
                <slot name="cols" v-if="!$slots.table" />
              </el-table>
              <!-- <el-table
                v-if="props.tableData"
                ref="tableRef"
                :data="props.tableData"
                highlight-current-row
                @select="handleSelect"
                @select-all="handleSelect"
                @row-click="pushRow"
                :row-key="props.mainKey"
                :key="props.title"
                :row-class-name="tableRowClassName"
                border
                v-bind="props.tableProps"
                max-height="450px"
              >
                <el-table-column
                  v-if="props.selection === 'multi'"
                  type="selection"
                  reserve-selection
                  :selectable="props.tableProps.selectable"
                  width="35"
                />
                <slot name="cols" v-if="!$slots.table" />
              </el-table> -->
            </div>

            <div>
              <pagination
                v-if="!props.tableData"
                class="!mb-0"
                v-show="state.total > 0"
                v-model:page="queryForm.page"
                v-model:limit="queryForm.pageSize"
                :total="state.total"
                @pagination="handleConditionChange"
              />
            </div>
          </div>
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
</template>
<script setup lang="tsx">
import {
  useAttrs,
  withDefaults,
  reactive,
  ref,
  watch,
  nextTick,
  provide,
  defineComponent
} from 'vue'
import { isFunction } from '@qiyin/utils'
import { ElMessage, ElTable } from 'element-plus'
import to from 'await-to-js'
import { arrayToTree, addPropertyToTree, getValueByPath } from '@qiyin/utils'
import { useClipboard } from '@vueuse/core'
import qyDialog from '@qiyin/components/qyDialog'
import vDraggable from '../treeOrg/directives/v-draggable'
import { cloneDeep } from 'lodash-es'

defineComponent({
  directives: {
    vDraggable
  }
})

const attrs = useAttrs()
const emit = defineEmits([
  'close',
  'submit',
  'select-change',
  'tags-dragger-to-tree',
  'tags-dragger-to-recycle'
])
defineExpose({
  handleConditionChange,
  getTableRef: () => tableRef,
  getTableData: () => state.tableData
})

interface PropsTypes {
  /**
   * 弹框标题
   */
  title?: string
  /**
   * 弹出是否打开
   */
  open?: boolean
  /**
   * 多选、单选、无选择
   */
  selection?: 'single' | 'multi' | 'none'

  /**
   * 默认选中数据
   */
  selected?: any[]
  /**
   * 搜索的键名
   */
  searchKey?: string | null
  /**
   * 分类传数组或者请求方法
   */
  category?: any[] | ((...args: any) => Promise<any>) | false
  /**
   * 类型格式化参数，如果传函数，返回格式化后的类型，否则传入addPropertyToTree方法的后两个参数
   */
  categoryFormatter?: ((val: any) => any[]) | [string, string] | undefined
  /**
   * 类型传数组或者请求方法
   */
  type?: { label: any; value: any }[] | false
  /**
   * 选中项的label
   */
  tagName?: string
  /**
   * 是否有新增按钮
   */
  append?: boolean
  /**
   * 是否有批量删除按钮
   */
  delete?: boolean
  /**
   * 默认搜索参数
   */
  queryParams?: Record<string, any>
  /**
   * 获取数据接口
   */
  query?: (query: any) => Promise<any>
  /**
   * 数据的主键，比如选择属性的主键为attrCode
   */
  mainKey?: string
  /**
   * 传给table的prop
   */
  tableProps?: Record<string, any>
  /**
   * 传给类型选择的prop
   */
  typeSelectionProps?: Record<string, any>
  /**
   * 对列表请求的response进行格式化
   */
  responseFormatter?: (res: Record<string, any>) => Record<string, any>
  /**
   * 对列表请求的response进行格式化
   */
  select?: Object
  /**
   * 表格数据
   */
  tableData?: any[]
  /**
   * 是否开启复制
   */
  attrType?: Object
}

const props = withDefaults(defineProps<PropsTypes>(), {
  open: true,
  selection: 'single',
  searchKey: 'conditions',
  mainKey: '',
  tagName: '',
  selected: () => [],
  category: false,
  categoryFormatter: undefined,
  type: false,
  append: false,
  delete: false,
  typeSelectionProps: () => ({}),
  queryParams: () => ({}),
  tableProps: () => ({}),
  select: null,
  tableData: () => [],
  attrType: () => ({})
})

const queryForm = reactive({
  category: [],
  code: '',
  [props.searchKey]: '',
  page: 1,
  pageSize: 10,
  type: '',

  ...props.queryParams
})

const state = reactive({
  total: 0,
  tableData: [],
  open: false,
  selection: props.selected,
  categories: [],
  types: [],
  tableRef: null,
  drag: false,
  dialogOpen: false,
  pasteData: '',
  pasteDataDialog: false
})
const tableRef = ref()
const loading = ref(false)
const isCopy = ref(false)

const { copy } = useClipboard()

// watch(
//   [() => props.selected, () => props.open],
//   () => {
//     if (props.open) {
//       state.selection = props.selected
//       console.log('props.selected', props.selected)
//       setDefaultSelect()
//     }
//   },
//   { immediate: true, deep: true }
// )

watch(
  () => props.title,
  () => {
    state.selection = []
    // 重置queryForm
    queryForm.category = []
    queryForm.type = ''
    if (props.searchKey) {
      queryForm[props.searchKey] = ''
    }
    queryForm.page = 1
    queryForm.pageSize = 10
    queryForm.code = ''

    tableRef.value.clearSelection()
    init()
  }
)

watch(
  () => state.pasteDataDialog,
  () => {
    state.pasteData = ''
  }
)

watch(
  () => props.select,
  async () => {
    if (props.select) {
      let body = {
        ...queryForm,
        [props.searchKey]: props.select[props.mainKey],
        category: []
      }
      let [err, res] = await to(props.query(body))
      if (err) return
      if (props.responseFormatter) {
        res = await props.responseFormatter(res)
      }

      if (props.selection === 'multi') {
        tableRef.value.toggleRowSelection(res.data.records[0], true)
        state.selection = state.selection.filter(
          (i) => i[props.mainKey] != res.data.records[0][props.mainKey]
        )
        state.selection.push({ ...res.data.records[0], isCopy: isCopy.value })
      } else {
        tableRef.value.setCurrentRow(res.data.records[0])

        state.selection = [res.data.records[0]]
      }
    }
  }
)

init()

async function init() {
  await getCategory()
  await handleConditionChange()
}

const handleDraggleEnd = (evt, element) => {
  // console.log('tag拖拽结束', evt, element)

  if (evt.to.closest('.tree-org-node__children')) {
    const pid = JSON.parse(evt.to.attributes['data-list'].value)[0].pid

    emit('tags-dragger-to-tree', {
      nodeData: element,
      nodeParentId: pid,
      nodeIndex: evt.newIndex,
      event: evt
    })

    evt.item.remove()

    if (props.selection == 'single') {
      state.selection = []
      tableRef.value.setCurrentRow()
    } else if (props.selection == 'multi') {
      const result = state.selection.filter(
        (i) => i[props.mainKey] != element[props.mainKey]
      )
      state.selection = result
      tableRef.value.toggleRowSelection(element, false)
    }
  }

  if (evt.to.closest('.recycle-container-main')) {
    evt.item.classList.add('recycle-item')
    evt.item.querySelector('.el-tag__close').remove()
    evt.item.style.margin = '20px 2px'
    evt.item.style.padding = '0 4px'
    evt.item.style.backgroundColor = 'transparent'
    evt.item.style.border = '1px solid #E4E7ED'
    evt.item.style.color = '#606266'
    evt.item.style.fontSize = '14px'

    emit('tags-dragger-to-recycle', {
      nodeData: element,
      event: evt
    })

    if (props.selection == 'single') {
      state.selection = []
      tableRef.value.setCurrentRow()
    } else if (props.selection == 'multi') {
      const result = state.selection.filter(
        (i) => i[props.mainKey] != element[props.mainKey]
      )
      state.selection = result

      tableRef.value.toggleRowSelection(element, false)
    }
  }
}

async function getData(pagination?) {
  if (!props.query) return
  const [currentSelectRow] = state.selection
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
  nextTick(() => {
    if (props.selection === 'single' && currentSelectRow) {
      tableRef.value.toggleRowSelection(currentSelectRow, true)
      // tableRef.value.setCurrentRow(currentSelectRow);
    }
  })

  return res
}

async function getCategory() {
  if (!props.category) return
  if (Array.isArray(props.category)) {
    return (state.categories = props.category)
  }
  const [err, res] = await to(props.category())
  if (err) return

  if (isFunction(props.categoryFormatter)) {
    state.categories = props.categoryFormatter(res.data)
  } else {
    const [name, code] = props.categoryFormatter
    const tree = arrayToTree(res.data, code)
    addPropertyToTree(tree, name, code)
    state.categories = tree
  }
}

async function handleConditionChange() {
  if (!props.tagName) return
  loading.value = true
  await getData()
  loading.value = false
}

function setDefaultSelect() {
  nextTick(() => {
    state.selection.forEach((row) => {
      if (props.selection === 'multi') {
        // console.log('row', row)
        tableRef.value?.toggleRowSelection(row, true)
      } else {
        tableRef.value.setCurrentRow(row)
      }
    })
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
      state.selection.push({ ...item, isCopy: isCopy.value })
      tableRef.value.toggleRowSelection(item, true)
    }
  }

  state.pasteDataDialog = false
  getData()
}

function tableRowClassName({ row }) {
  if (!props.tableProps?.selectable) return ''

  return props.tableProps.selectable(row) ? '' : '!bg-red-50'
}

function getCategoryQueryParam(categories) {
  const { category } = queryForm
  if (!category || !category.length) return []

  const searchCategory = (list) => {
    for (const item of list) {
      if (item.value === category) return item
      const res = searchCategory(item.children)
      if (res) return res
    }
  }
  const target = searchCategory(categories)
  const cates = []
  const getList = (item, cates) => {
    cates.push(item.value)
    for (const i of item.children) {
      getList(i, cates)
    }
  }
  getList(target, cates)
  return cates
}

function submit() {
  emit('submit', state)
}

function handleClosed() {
  emit('close')
}

function handleSelect(selectedRows: any) {
  emit('select-change', selectedRows)
  state.selection = selectedRows
}

function pushRow(row) {
  if (
    props.attrType.name === 'formModelVOList' ||
    props.attrType.name === 'formVOList'
  )
    return
  if (isFunction(props.tableProps?.selectable)) {
    const selectable = props.tableProps.selectable(row)
    if (!selectable) {
      return
    }
  }

  if (props.selection === 'single') {
    state.selection = [row]
  } else {
    const indexTag = state.selection.findIndex(
      (val) => val[props.mainKey] === row[props.mainKey]
    )
    if (indexTag <= -1) {
      state.selection.push({
        ...row,
        isCopy: isCopy.value
      })
    } else {
      state.selection.splice(indexTag, 1)
    }
    tableRef.value.toggleRowSelection(row, indexTag === -1)
  }

  // emit('select-change', state.selection)
  emit('select-change', {
    ...row,
    isCopy: isCopy.value
  })
}

function handleCloseTag(value: any) {
  state.selection = state.selection.filter((i) => i !== value)
  if (props.selection === 'single') {
    tableRef.value.setCurrentRow()
    state.selection = []
  } else {
    const selectedRows = tableRef.value.getSelectionRows()
    const row = selectedRows.find(
      (i) => i[props.mainKey] === value[props.mainKey]
    )
    if (row) tableRef.value.toggleRowSelection(row, false)
  }
}
const isCopyChange = (val) => {
  isCopy.value = val
}
</script>
<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  span {
    font-weight: bold;
  }
  div {
    margin-left: 3px;
  }
}
.controls {
  margin-top: 24px;
}

:deep(.el-switch) {
  height: 24px;
}

:deep(.el-select) {
  width: 120px;
}

:deep(.success-row) {
  --el-table-tr-bg-color: var(--el-fill-color-light) !important;
  cursor: not-allowed;
}
.pagination-wrapper {
  margin-bottom: 30px;
}
.tag-wrapper {
  > * {
    margin-right: 8px;
  }
}

:deep(.el-table .el-table__cell) {
  padding: 8px 0;
}
</style>
