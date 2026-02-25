<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    :title="props.title"
    destroy-on-close
    draggable
    append-to-body
    @opened="init"
    @closed="handleClosed"
  >
    <div>
      <div class="controls">
        <el-form inline>
          <el-form-item label="分类">
            <el-cascader
              v-model="queryForm.category"
              class="w-full"
              clearable
              :options="categories"
              :props="{ checkStrictly: true }"
              placeholder="选择分类"
              @change="handleConditionChange"
            />
          </el-form-item>
          <el-form-item label="搜索">
            <el-input
              v-model="queryForm.conditions"
              clearable
              style="width: 200px"
              @keydown.enter="handleConditionChange"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleConditionChange">
              查询
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div>
        <el-table
          ref="tableRef"
          v-loading="loading"
          row-key="attrCode"
          :data="tableData"
          border
          height="350"
          class="noneSelect"
          :row-class-name="tableRowClassName"
          :highlight-current-row="single"
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column
            v-if="!single"
            type="selection"
            :selectable="selectable"
            reserve-selection
            width="35"
          />
          <el-table-column
            prop="formCode"
            label="编码"
            width="120"
            show-overflow-tooltip
          />
          <el-table-column
            prop="formName"
            label="名称"
            width="180"
            show-overflow-tooltip
          />
          <el-table-column prop="formDescription" label="说明" />

          <!-- <el-table-column
            prop="attrIsMulti"
            label="选择"
            width="80"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                {{ row.attrIsMulti < 1 ? "单选" : "多选" }}
              </div>
            </template>
          </el-table-column> -->
          <!-- <el-table-column
            prop="attrKeyType"
            label="类型"
            width="140"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                {{ getType(row.attrKeyType) }}
              </div>
            </template>
          </el-table-column> -->
          <el-table-column prop="attributelist" label="内容列表">
            <template #default="{ row }">
              <div>
                <el-tag
                  v-for="i in row.attributelist"
                  :key="i.attrLimitDevelopValue"
                  style="margin-right: 6px; margin-bottom: 4px"
                >
                  {{ i.attrName }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrapper">
          <pagination
            v-show="total > 0"
            v-model:page="queryForm.page"
            v-model:limit="queryForm.pageSize"
            :total="total"
            @pagination="getMaterials"
          />
        </div>

        <div class="text-center">
          <el-button
            type="primary"
            class="w-250Mt-10"
            @click="handleAddAttribute"
          >
            确定
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
  <!-- <el-dialog
    v-model="addAttributeDialog"
    width="1400px"
    draggable
    destroy-on-close
    top="20px"
    append-to-body
  >
    <add-attribute
      ref="addAttributeRef"
      show-submit
      :onlyattr-key-type="queryForm.type"
      @on-submit="() => {
        addAttributeDialog = false
        getMaterials()
      }"
    />
  </el-dialog> -->
</template>

<script setup name="addformCodeDialog">
import {
  getAttrType,
  getAttributePage,
  getDetails
} from '@/api/quotation/otherpriceForm'
import { PriceFormCategoryAPI, PriceFormyAPI, FormModeAPI } from '@/api/system'
import { ElMessage } from 'element-plus'
import draggable from 'vuedraggable'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import addAttribute from '@/views/attribute/append'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { topSelection, selectrow } from '../use-index'

const props = defineProps({
  open: {
    type: Boolean,
    default: true
  },
  attrKeyType: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    default: '选择属性'
  },
  name: {
    type: String,
    default: ''
  },
  selection1: {
    type: Array,
    default: () => []
  },
  single: {
    type: Boolean,
    default: false
  },
  selectable: {
    type: Function,
    default: () => true
  },
  unique: {
    type: String,
    default: ''
  },
  list: {
    type: String,
    default: ''
  },
  defaultData: {
    type: String,
    default: ''
  }
})
const state = reactive({})
// const { topSelection, selectrow } = useIndex(state, props)

const selection = ref([])
const setSelected = ref([])
const categories = ref([])
const tableData = ref([])
const total = ref(0)
const tableRef = ref(null)
const config = ref([])
const loading = ref(true)
const addAttributeDialog = ref(false)
const addAttributeRef = ref(false)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  category: [],
  code: '',
  type: ''
})
const tableRowClassName = ({ row, rowIndex }) => {
  if (
    (row.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT ||
      row.attrKeyType === KEY_TYPE_ENUM.FROM_MK) &&
    props.single
  ) {
    return 'success-row'
  }
  return ''
}

const emit = defineEmits(['close', 'add-attribute'])

async function getCategories() {
  const res = await PriceFormCategoryAPI.formCategoryList()

  const tree = arrayToTree(res.data, 'cateFormCode')
  addPropertyToTree(tree, 'cateName', 'cateFormCode')
  // categories.value = [{ cateName: '全部属性', cateAttrCode: '' }, ...res.data]
  categories.value = tree
  return categories.value
}

async function getMaterials(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    category:
      queryForm.category === null
        ? ''
        : queryForm.category.length === 0
        ? ''
        : queryForm.category[queryForm.category.length - 1]
  }

  const res = await FormModeAPI.getFormDetail(body)

  tableData.value = res.data.records
  total.value = res.data.total

  return res.data.records
}

async function handleConditionChange() {
  loading.value = true
  await getMaterials()
  loading.value = false
}

function handleSelect(selectedRows) {
  if (selectedRows.length > 1) {
    tableRef.value.clearSelection()
    tableRef.value.toggleRowSelection(selectedRows.pop())
  }
  selection.value = tableRef.value.getSelectionRows()
}

function handleClosed() {
  emit('close')
}

function getType(type) {
  return config.value.find((i) => i.globalKey === type)?.globalValue || ''
}

async function handleAddAttribute() {
  // topSelection.value = [obj]

  const obj = {
    attrCode: selectrow.value,
    row: selection.value[0]
  }

  // const res = await FormModeAPI.attributeAssociationForm(obj)
  ElMessage.success('表单关联成功')

  emit('add-attribute', obj)
}

function handleCloseTag(value) {
  let flag = false
  // eslint-disable-next-line array-callback-return
  props.defaultData.split(',').map((value1) => {
    if (value.attrCode === value1) flag = true
  })
  if (flag) {
    return ElMessage.error('默认值不能删除')
  }
  selection.value = selection.value.filter((i) => i.attrCode !== value.attrCode)
  // 工艺必选属性
  if (props.single) {
    tableRef.value.setCurrentRow()
    selection.value = []
  } else {
    const selectedRows = tableRef.value.getSelectionRows()
    const row = selectedRows.find((i) => i.attrCode === value.attrCode)
    if (row) tableRef.value.toggleRowSelection(row, false)
  }
}

function handleCurrentChange(row) {
  if (!props.single) return
  if (row) {
    if (
      row.attrKeyType === KEY_TYPE_ENUM.FROM_MK ||
      row.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT
    ) {
      tableRef.value.setCurrentRow()
      // eslint-disable-next-line no-return-assign
      return (selection.value = [])
    }
    selection.value = [row]
  }
}

async function init() {
  const configRes = await Promise.all([getCategories()])

  //   queryForm.code = configRes[0].cateAttrCode
  //   queryForm.type = props.attrKeyType ? props.attrKeyType : configRes[0].globalKey
  //   const defaultDetails = await getSelectionAttrDetails()
  //   if (defaultDetails) {
  //     selection.value.push(...defaultDetails)
  //   }
  await handleConditionChange()
}

async function getSelectionAttrDetails() {
  if (props.selection1.length) {
    const selections = props.selection1.map((i) => {
      let code = i.value ? i.value : i.craftAttrCode
      if (code === undefined) {
        code = i.attrCode
      }
      return new Promise((resolve, reject) => {
        getDetails(code).then((res) => resolve(res.data))
      })
    })

    const res = await Promise.all(selections)
    return res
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
    margin-left: 10px;
  }
}
.controls {
  margin-top: 24px;
}

:deep(.success-row) {
  --el-table-tr-bg-color: var(--el-fill-color-light) !important;
  cursor: text;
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
