<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    :title="props.title"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
    close-on-press-escape
    align-center
    append-to-body
    z-index="2000"
  >
    <div>
      <div class="flex justify-between">
        <div class="selected-attrs">
          <span>已选属性</span>
          <div v-if="selection.length" class="tag-wrapper">
            <el-tooltip
              content="拖拽选择调整顺序"
              placement="right"
              effect="light"
            >
              <draggable
                v-model="selection"
                item-key="attrCode"
                class="cursor-move"
                @start="drag = true"
                @end="drag = false"
              >
                <template #item="{ element }">
                  <el-tag
                    closable
                    style="margin-right: 6px"
                    @close="handleCloseTag(element)"
                  >
                    {{ element.attrName }}
                  </el-tag>
                </template>
              </draggable>
            </el-tooltip>
          </div>
          <div v-else>无</div>
        </div>
        <div class="w-[10%] text-right">
          <el-button size="small" @click="copySelection">复制</el-button>
          <el-button size="small" @click="pasteDataDialog = true"
            >粘贴</el-button
          >
        </div>
      </div>

      <div class="controls">
        <el-form inline>
          <el-form-item label="分类">
            <el-tree-select
              v-model="queryForm.category"
              class="w-full"
              style="width: 140px"
              :data="categories"
              clearable
              placeholder="请选择分类"
              check-strictly
              :render-after-expand="false"
              @change="getMaterials"
            />
          </el-form-item>
          <el-form-item label="类型">
            <el-select
              style="width: 140px"
              v-model="queryForm.type"
              :disabled="!!props.attrKeyType"
              @change="handleConditionChange"
            >
              <el-option
                v-for="item in config"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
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
          :row-class-name="tableRowClassName"
          :highlight-current-row="single"
          style="width: 100%"
          @selection-change="handleSelect"
          @current-change="handleCurrentChange"
          @row-click="selectRow"
        >
          <el-table-column
            v-if="!single"
            type="selection"
            :selectable="selectable"
            reserve-selection
            width="35"
          />
          <el-table-column
            prop="attrCode"
            label="编码"
            width="120"
            show-overflow-tooltip
          />
          <el-table-column
            prop="attrName"
            label="名称"
            width="180"
            show-overflow-tooltip
          />
          <el-table-column
            prop="attrIsMulti"
            label="选择"
            width="80"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <div>
                {{ row.attrIsMulti < 1 ? '单选' : '多选' }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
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
          </el-table-column>
          <el-table-column prop="basicAttributeLimitList" label="内容列表">
            <template #default="{ row }">
              <div>
                <el-tag
                  v-for="i in row.basicAttributeLimitList"
                  :key="i.attrLimitDevelopValue"
                  style="margin-right: 6px; margin-bottom: 4px"
                >
                  {{ i.attrLimitDisplayValue }}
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
    <el-dialog v-model="pasteDataDialog" title="粘贴数据">
      <div>
        <el-input type="textarea" v-model="pasteData" :rows="8"> </el-input>
        <div class="mt-2 text-right">
          <el-button @click="pasteDataDialog = false">取消</el-button>
          <el-button type="primary" @click="setSelection(pasteData)"
            >确认</el-button
          >
        </div>
      </div>
    </el-dialog>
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
      @on-submit="
        () => {
          addAttributeDialog = false;
          getMaterials();
        }
      "
    />
  </el-dialog> -->
</template>

<script setup name="">
import PriceFormyAPI from '@/api/__generated__/PriceForm'
import { ElMessage } from 'element-plus'
import draggable from 'vuedraggable'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import { useClipboard } from '@vueuse/core'

import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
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
  },
  selectData: {
    type: Array,
    default: []
  }
})
const { copy } = useClipboard()
const selection = ref([])
const setSelected = ref([])
const categories = ref([])
const tableData = ref([])
const total = ref(0)
const tableRef = ref(null)
const config = ref([])
const loading = ref(true)
const pasteData = ref('')
const pasteDataDialog = ref(false)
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
  const res = await PriceFormyAPI.getAttrCategory()
  // const res = {
  //   msg: '操作成功',
  //   code: 200,
  //   data: [
  //     {
  //       cateAttrCode: 'AC-CES',
  //       parentCateCode: '',
  //       cateName: 'ces',
  //       sortNo: 1,
  //       isDel: 0
  //     },
  //     {
  //       cateAttrCode: 'AC-CZFL',
  //       parentCateCode: '',
  //       cateName: '材质分类',
  //       sortNo: 1,
  //       isDel: 0
  //     },
  //     {
  //       cateAttrCode: 'AC-LHGYFL',
  //       parentCateCode: '',
  //       cateName: '礼盒工艺分类',
  //       sortNo: 1,
  //       isDel: 0
  //     },
  //     {
  //       cateAttrCode: 'AC-TJCSSX',
  //       parentCateCode: '',
  //       cateName: '烫金测试属性',
  //       sortNo: 1,
  //       isDel: 0
  //     },
  //     {
  //       cateAttrCode: 'AC-TY',
  //       parentCateCode: '',
  //       cateName: '通用分类',
  //       sortNo: 1,
  //       isDel: 0
  //     },
  //     {
  //       cateAttrCode: 'AC-WFL',
  //       parentCateCode: null,
  //       cateName: '未分类',
  //       sortNo: 1,
  //       isDel: 0
  //     }
  //   ]
  // }
  const tree = arrayToTree(res.data, 'cateAttrCode')
  addPropertyToTree(tree, 'cateName', 'cateAttrCode')
  // categories.value = [{ cateName: '全部属性', cateAttrCode: '' }, ...res.data]
  categories.value = tree
  return categories.value
}

async function getAttrValue() {
  const res = await PriceFormyAPI.getAttrConfig({ num: 1 })

  config.value = [{ globalKey: '', globalValue: '全部类型' }, ...res.data]
  return config.value
}
const selectRow = (row) => {
  if (selection.value.length) {
    let flag = true

    selection.value.map((item, index) => {
      if (row.attrCode == item.attrCode) {
        flag = false
        tableRef.value.toggleRowSelection(item, false)
      }
    })
    if (flag) {
      tableRef.value.toggleRowSelection(row, true)
    }
  } else {
    tableRef.value.toggleRowSelection(row, true)
  }
}
async function getMaterials(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  let arr = []
  if (queryForm.category.length) {
    let data = findItemByCode(categories.value, queryForm.category)
    const temparr = []
    arr = await getCateAttrCode([data])
    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].cateAttrCode) {
          1
          temparr.push(arr[j].cateAttrCode) // 添加hidden
        }
        if (arr[j].children) {
          getCateAttrCode(arr[j].children)
        }
      }

      return temparr
    }
  }
  const body = {
    ...queryForm,
    category: arr
  }
  const res = await PriceFormyAPI.getAttrPage(body)
  // const res = jsonData
  tableData.value = res.data.records

  if (!props.single) {
    for (const item of selection.value) {
      if (setSelected.value.map((i) => i.attrCode).includes(item.attrCode))
        continue
      tableRef.value.toggleRowSelection(item, true)
      setSelected.value.push(item)
    }
  } else {
    if (selection.value.length) {
      tableRef.value.setCurrentRow(...selection.value, true)
    }
  }

  total.value = res.data.total

  return res
}

async function handleConditionChange() {
  loading.value = true
  await getMaterials()
  loading.value = false
}

function handleSelect(selectedRows) {
  selection.value = selectedRows
}

function handleClosed() {
  emit('close')
}

function getType(type) {
  return config.value.find((i) => i.globalKey === type)?.globalValue || ''
}

function handleAddAttribute() {
  if (props.name === 'formMaterialAttribute') {
    emit(
      'add-attribute',
      selection.value.map((item) => ({
        label: item.attrName,
        value: item.attrCode,
        attrCode: item.attrCode,
        basicAttributeLimitList: item.basicAttributeLimitList,
        attrKeyType: item.attrKeyType,
        sortNo: 1
      })),
      props.name,
      props.list,
      props.unique
    )
  } else {
    emit('add-attribute', selection.value, props.name, props.list, props.unique)
  }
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
  const [cates, configRes] = await Promise.all([
    getCategories(),
    getAttrValue()
  ])
  // queryForm.code = cates[0].cateAttrCode
  queryForm.type = props.attrKeyType
    ? props.attrKeyType
    : configRes[0].globalKey
  const defaultDetails = await getSelectionAttrDetails()
  if (defaultDetails) {
    selection.value.push(...defaultDetails)
  }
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
        PriceFormyAPI.getDetails({ code: code }).then((res) =>
          resolve(res.data)
        )
      })
    })

    const res = await Promise.all(selections)
    return res
  }
}
function findItemByCode(arr, code) {
  for (const item of arr) {
    if (item.cateAttrCode === code) {
      return item
    }

    if (item.children && item.children.length > 0) {
      const found = findItemByCode(item.children, code)
      if (found) {
        return found
      }
    }
  }

  return null
}
function copySelection() {
  copy(JSON.stringify(selection.value))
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
    const index = selection.value.findIndex((i) => i.attrCode === item.attrCode)
    if (index === -1) {
      selection.value.push(item)
      tableRef.value.toggleRowSelection(item, true)
    }
  }

  pasteDataDialog.value = false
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
