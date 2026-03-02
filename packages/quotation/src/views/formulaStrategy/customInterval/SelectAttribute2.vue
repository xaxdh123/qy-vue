<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    :title="props.title"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
    align-center
    append-to-body
    z-index="2000"
  >
    <div>
      <div class="selected-attrs" v-if="props.listStyle">
        <span>已选属性</span>
        <div v-if="selection.length" class="tag-wrapper">
          <el-tag
            v-for="element in selection"
            closable
            style="margin-right: 6px"
            @close="handleCloseTag(element)"
          >
            {{ element?.attrName }}
          </el-tag>
        </div>
        <div v-else>无</div>
      </div>
      <div class="selected-attrs" v-else>
        <span>已选属性</span>
        <div v-if="selection.length" class="tag-wrapper">
          <el-tag
            v-for="element in selection[0].selectList"
            closable
            style="margin-right: 6px"
            @close="handleCloseTag(element)"
          >
            {{ element }}
          </el-tag>
        </div>
        <div v-else>无</div>
      </div>
      <div class="controls">
        <el-form inline>
          <el-form-item label="分类" style="width: 200px">
            <el-tree-select
              v-model="queryForm.category"
              class="w-full"
              :data="categories"
              clearable
              placeholder="请选择分类"
              check-strictly
              :render-after-expand="false"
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
              style="width: 120px"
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
          :highlight-current-row="single"
          style="width: 100%"
        >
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
              <div v-if="props.listStyle">
                <el-tag
                  v-for="i in row.basicAttributeLimitList"
                  :key="i.attrLimitDevelopValue"
                  style="margin-right: 6px; margin-bottom: 4px"
                >
                  {{ i.attrLimitDisplayValue }}
                </el-tag>
              </div>
              <div v-else>
                <el-checkbox-group v-model="row.selectList">
                  <el-checkbox
                    v-for="i in row.basicAttributeLimitList"
                    :label="i.attrLimitDisplayValue"
                    :value="i.attrLimitDisplayValue"
                    @click="selectCheck(row)"
                  />
                </el-checkbox-group>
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
import { PriceFormAPI } from '@/api/__generated__/index'
import { ElMessage } from 'element-plus'
import draggable from 'vuedraggable'
import { KEY_TYPE_ENUM } from '@/utils/enum'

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
    default: true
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
  listStyle: {
    type: Boolean,
    default: true
  },
  selecData: {
    type: Object,
    default: null
  },
  type: {
    type: String,
    default: 'sxlx'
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
// const tableRowClassName = ({ row, rowIndex }) => {
//   if (
//     (row.attrKeyType === KEY_TYPE_ENUM.FROM_CRAFT ||
//       row.attrKeyType === KEY_TYPE_ENUM.FROM_MK) &&
//     props.single
//   ) {
//     return "success-row";
//   }
//   return "";
// };

const emit = defineEmits(['close', 'add-attribute'])

async function getCategories() {
  const res = await PriceFormAPI.getAttrCategory()
  const tree = arrayToTree(res.data, 'cateAttrCode')
  addPropertyToTree(tree, 'cateName', 'cateAttrCode')
  // categories.value = [{ cateName: '全部属性', cateAttrCode: '' }, ...res.data]
  categories.value = tree
  return categories.value
}

async function getAttrValue() {
  const { data: configRes } = await PriceFormAPI.getAttrConfig({ num: 1 })
  if (props.type === 'sxlx') {
    config.value = configRes.filter(
      (i) => i.globalKey == 'GC-FROM-MK' || i.globalKey == 'GC-FROM-CRAFT'
    )
  } else {
    config.value = configRes
  }

  return config.value
}

async function getMaterials(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  let arr = []
  arr = findItemByCode(categories.value, queryForm.category)

  if (arr) {
    const temparr = []
    arr = await getCateAttrCode([arr])
    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j].cateAttrCode) {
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
    category: arr === null ? [] : arr === 0 ? [] : arr
  }

  const res = await PriceFormAPI.getAttrPage(body)
  tableData.value = res.data.records

  if (props.single) {
    if (selection.value.length) {
      tableRef.value.setCurrentRow(selection.value[0])
      tableData.value.map((item) => {
        if (item.attrCode == selection.value[0].attrCode) {
          item.selectList = selection.value[0].selectList
        }
      })
    }
  }

  total.value = res.data.total

  return res
}
function findItemByCode(arr, code) {
  if (code != '') {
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
  }

  return null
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
  // if (props.name === "formMaterialAttribute") {
  //   emit(
  //     "add-attribute",
  //     selection.value.map((item) => ({
  //       label: item.attrName,
  //       value: item.attrCode,
  //       attrCode: item.attrCode,
  //       basicAttributeLimitList: item.basicAttributeLimitList,
  //       attrKeyType: item.attrKeyType,
  //       sortNo: 1,
  //     })),
  //     props.name,
  //     props.list,
  //     props.unique
  //   );
  // } else {
  //   emit("add-attribute", selection.value, props.name, props.list, props.unique);
  // }
  emit('add-attribute', selection.value)
}

function handleCloseTag(value) {
  // 工艺必选属性
  //   if (props.single) {
  //     tableRef.value.setCurrentRow()
  //     selection.value = []
  //   } else {
  //     const selectedRows = tableRef.value.getSelectionRows()
  //     const row = selectedRows.find((i) => i.attrCode === value.attrCode)
  //     if (row) tableRef.value.toggleRowSelection(row, false)
  //   }
  selection.value[0].selectList = selection.value[0].selectList.filter(
    (i) => i != value
  )
}

function handleCurrentChange(row) {
  // if (selection.value.length) {
  //   selection.value[0].selectList = []
  // }
  console.log(1)
  if (row) {
    tableRef.value.setCurrentRow(row)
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
  // const defaultDetails = await getSelectionAttrDetails();
  if (props.type === 'sxlx') {
    if (props.selecData.filterAttr && props.selecData.filterAttr != '') {
      let arr = props.selecData.filterAttr.split(',')

      const body = {
        page: 1,
        pageSize: 10,
        conditions: '',
        category: [],
        code: arr[0],
        type: ''
      }
      const res = await PriceFormAPI.getAttrPage(body)
      if (res.data.records.length) {
        res.data.records[0].selectList = props.selecData.filterAttrName
        selection.value[0] = res.data.records[0]
      }
    }
  } else {
    queryForm.type = ''
    if (
      props.selecData.matchAttrValue &&
      props.selecData.matchAttrValue != ''
    ) {
      let arr = props.selecData.matchAttrValue.split(',')

      const body = {
        page: 1,
        pageSize: 10,
        conditions: '',
        category: [],
        code: arr[0],
        type: ''
      }
      const res = await PriceFormAPI.getAttrPage(body)
      if (res.data.records.length) {
        res.data.records[0].selectList = props.selecData.matchAttrValueName
        selection.value[0] = res.data.records[0]
      }
    }
  }

  await handleConditionChange()
  tableData.value.map((item) => {
    if (item.selectList == null) {
      item.selectList = []
    }
  })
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
const selectCheck = (val) => {
  selection.value = [val]
  console.log(selection.value)
  tableData.value.map((item) => {
    if (item.attrCode != selection.value[0].attrCode) {
      item.selectList = []
    }
  })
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
