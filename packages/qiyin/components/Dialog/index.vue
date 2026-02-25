<template>
  <qy-dialog
    v-bind="attrs"
    :title="props.title"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="1200px"
    align-center
    append-to-body
  >
    <div class="flex">
      <slot name="side" />
      <div class="basis-full">
        <div class="flex justify-between">
          <div class="w-[90%] selected-attrs max-h-[200px] overflow-y-auto">
            <span class="whitespace-nowrap">已选项</span>
            <div v-if="state.selection.length">
              <el-tooltip
                content="拖拽选择调整顺序"
                placement="right"
                effect="light"
              >
                <div>
                  <draggable
                    v-model="state.selection"
                    item-key="attrCode"
                    class="cursor-move"
                    @start="state.drag = true"
                    @end="state.drag = false"
                  >
                    <template #item="{ element }">
                      <el-tag
                        closable
                        class="mb-0.5"
                        style="margin-right: 6px"
                        @close="handleCloseTag(element)"
                      >
                        {{ getValueByPath(element, props.tagName) }}
                      </el-tag>
                    </template>
                  </draggable>
                </div>
              </el-tooltip>
            </div>
            <div v-else>
              <el-tag type="info"> 无 </el-tag>
            </div>
          </div>
          <div class="w-[120px] text-right">
            <el-button size="small" @click="copySelection">复制</el-button>
            <el-button size="small" @click="state.pasteDataDialog = true"
              >粘贴</el-button
            >
          </div>
        </div>
        <div class="mt-4">
          <el-form inline>
            <div class="flex justify-between">
              <div>
                <el-form-item label="分类" v-if="props.category">
                  <el-tree-select
                    v-model="queryForm.category"
                    class="w-full"
                    style="min-width: 140px"
                    :data="state.categories"
                    clearable
                    placeholder="请选择分类"
                    filterable
                    check-strictly
                    :render-after-expand="false"
                    @change="handleConditionChange"
                  />
                </el-form-item>
                <el-form-item label="类型" v-if="props.type">
                  <el-select
                    v-model="queryForm.type"
                    @change="handleConditionChange"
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
                <el-form-item label="搜索" v-if="props.searchKey">
                  <el-input
                    v-model="queryForm[props.searchKey]"
                    clearable
                    style="width: 200px"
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
                  @click="openDialog"
                  v-if="props.append"
                >
                  新增
                </el-button>
                <slot name="bar" />
              </div>
            </div>
          </el-form>
          <div style="max-height: 605px">
            <div>
              <div>
                <el-table
                  ref="tableRef"
                  :data="state.tableData"
                  v-loading="loading"
                  highlight-current-row
                  @select="handleSelect"
                  @select-all="handleSelect"
                  @row-click="pushRow"
                  :row-key="props.mainKey"
                  :row-class-name="tableRowClassName"
                  border
                  v-bind="props.tableProps"
                  max-height="550px"
                >
                  <el-table-column
                    v-if="props.selection === 'multi'"
                    type="selection"
                    reserve-selection
                    :selectable="props.tableProps.selectable"
                    width="35"
                  />
                  <slot name="cols" />
                </el-table>
              </div>

              <div>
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
          </div>
        </div>
      </div>
    </div>

    <qy-dialog v-model="state.pasteDataDialog" title="粘贴数据" :layout="false">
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
    </qy-dialog>
    <slot
      name="dialog"
      :state="state"
      :form="queryForm"
      :getData="handleConditionChange"
    />
  </qy-dialog>
</template>
<script setup lang="tsx">
import {
  useAttrs,
  withDefaults,
  reactive,
  ref,
  watch,
  nextTick,
  provide
} from 'vue'
import { isFunction } from '@qiyin/utils'
import { ElMessage, ElTable } from 'element-plus'
import to from 'await-to-js'
import { arrayToTree, addPropertyToTree, getValueByPath } from '@qiyin/utils'
import draggable from 'vuedraggable'
import { useClipboard } from '@vueuse/core'
import qyDialog from '@qiyin/components/qyDialog'

const attrs = useAttrs()
const emit = defineEmits(['close', 'submit', 'openDialog'])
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
  select: null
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

const { copy } = useClipboard()

watch(
  [() => props.selected, () => props.open],
  () => {
    if (props.open) {
      state.selection = props.selected
      setDefaultSelect()
    }
  },
  { immediate: true, deep: true }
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
        state.selection.push(res.data.records[0])
      } else {
        tableRef.value.setCurrentRow(res.data.records[0])

        state.selection = [res.data.records[0]]
      }
    }
  }
)
async function init() {
  await getCategory()
  await handleConditionChange()
  setDefaultSelect()
}

async function getData(pagination?) {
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
  loading.value = true
  await getData()
  loading.value = false
}

function setDefaultSelect() {
  nextTick(() => {
    state.selection.forEach((row) => {
      if (props.selection === 'multi') {
        console.log(state.tableData, 'state.tableData')
        state.tableData.forEach((item)=>{
          if(item[props.mainKey] === row[props.mainKey]){
            tableRef.value?.toggleRowSelection(item, true)
          }
        })
       
      } else {
        tableRef.value.setCurrentRow(row)
      }
    })
  })
}

function openDialog() {
  state.dialogOpen = true
  emit('openDialog')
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

function tableRowClassName({ row }) {
  if (!props.tableProps?.selectable) return ''

  return props.tableProps.selectable(row) ? '' : '!bg-red-50'
}

function getCategoryQueryParam(categories) {
  if (props.queryParams.category) return props.queryParams.category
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
  state.selection = selectedRows
}

function pushRow(row) {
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
      state.selection.push(row)
    } else {
      state.selection.splice(indexTag, 1)
    }
    tableRef.value.toggleRowSelection(row, indexTag === -1)
  }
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
</style>
