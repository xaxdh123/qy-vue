<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    :title="props.title"
    destroy-on-close
    draggable
    @closed="handleClosed"
  >
    <div>
      <div class="selected-attrs">
        <span>已选属性</span>
        <div v-if="selection.length" class="tag-wrapper">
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
        </div>
        <div v-else>无</div>
      </div>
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
            <!-- <el-select
                v-model="queryForm.category"
                style="width: 200px;"
                @change="handleConditionChange"
              >
                <el-option
                  v-for="cate in categories"
                  :key="cate.cateAttrCode"
                  :label="cate.cateName"
                  :value="cate.cateAttrCode"
                />
              </el-select> -->
          </el-form-item>
          <el-form-item label="类型">
            <el-select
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

          <!-- <el-form-item style="float: right;">
            <el-button
              type="primary"
              @click="addAttributeDialog = true"
            >
              新增属性
            </el-button>
          </el-form-item> -->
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
                  :key="i?.attrLimitDevelopValue || i?.materialSpuUnit"
                  style="margin-right: 6px; margin-bottom: 4px"
                >
                  {{ i?.attrLimitDisplayValue || i?.materialSpuName }}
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
</template>

<script setup name="">
import FormModeAPI from '@/api/__generated__/FormMode'
import PriceFormAPI from '@/api/__generated__/PriceForm'
import { ElMessage } from 'element-plus'
import draggable from 'vuedraggable'
import { KEY_TYPE_ENUM } from '@/utils/enum'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { useIndex, topSelection, bottomTabledata } from '../use-index'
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
  // if ((row.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT || row.attrKeyType === KEY_TYPE_ENUM.FROM_MK) && props.single) {
  //   return 'success-row'
  // }
  // return ''
}

const emit = defineEmits(['close', 'add-attribute'])

async function getCategories() {
  const res = await FormModeAPI.getAttrCategory()
  const tree = arrayToTree(res.data, 'cateAttrCode')
  addPropertyToTree(tree, 'cateName', 'cateAttrCode')
  // categories.value = [{ cateName: '全部属性', cateAttrCode: '' }, ...res.data]
  categories.value = tree
  return categories.value
}

async function getAttrValue() {
  const res = await PriceFormAPI.getAttrConfig({ num: 1 })
  let arr = []
  res.data.map((item) => {
    if (item.globalKey == 'GC-FROM-MK') {
      arr.push(item)
    } else if (item.globalKey == 'GC-FROM-CRAFT') {
      arr.push(item)
    }
  })
  config.value = [{ globalKey: '', globalValue: '全部类型' }, ...arr]
  config.value = [...arr]
  queryForm.type = arr[0].globalKey
  return config.value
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
  const res = await FormModeAPI.getAttrPage(body)

  if (queryForm.type == config.value[0].globalKey) {
    res.data.records = res.data.records.map((item) => {
      return {
        ...item,
        basicAttributeLimitList: item.spuVoList
      }
    })
  }
  tableData.value = res.data.records
  if (selection.value.length) {
    tableData.value.map((item) => {
      if (item.attrCode == selection.value[0].attrCode) {
        tableRef.value.toggleRowSelection(item, true)
      }
    })
  }
  // if (!props.single) {
  //   for (const item of selection.value) {
  //     if (setSelected.value.map((i) => i.attrCode).includes(item.attrCode))
  //       continue
  //     tableRef.value.toggleRowSelection(item, true)
  //     setSelected.value.push(item)
  //   }
  // } else {
  //   if (selection.value.length) {
  //     tableRef.value.setCurrentRow(...selection.value, true)
  //   }
  // }
  total.value = res.data.total
  return res
}

async function handleConditionChange() {
  loading.value = true
  await getMaterials()
  loading.value = false
}

// 表格选中状态的切换&取值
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

function handleAddAttribute() {
  const obj = {
    configKey: selection.value[0]?.attrKeyType || '',
    attrCode: selection.value[0]?.attrCode || '',
    attrName: selection.value[0]?.attrName || ''
  }
  if (obj.attrCode !== '') {
    topSelection.value[0] = obj
  }

  emit('add-attribute', obj)
  emit('close')
}

function handleCloseTag(value) {
  tableRef.value.clearSelection()
  selection.value = []
  topSelection.value = []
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
init()
async function init() {
  const res = await Promise.all([getCategories(), getAttrValue()])

  if (topSelection.value.length) {
    selection.value = topSelection.value
    queryForm.type = topSelection.value[0].configKey
  } else {
    queryForm.type = res[1][1].globalKey
  }

  // const defaultDetails = await getSelectionAttrDetails()
  // if (defaultDetails) {
  //   selection.value.push(...defaultDetails)
  // }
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
        AttributeAPI.getDetails({
          code
        }).then((res) => resolve(res.data))
      })
    })

    const res = await Promise.all(selections)
    return res
  }
}

// await Promise.all([getCategories, getAttrValue])
// await getCategories()
// getAttrValue()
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
