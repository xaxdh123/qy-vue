<template>
  <el-dialog
    :model-value="props.open"
    width="1200px"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
    align-center
    append-to-body
    z-index="2000"
  >
    <div>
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
              item-key="code"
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
      <div class="controls">
        <el-form inline>
          <el-form-item label="分类">
            <el-tree-select
              v-model="queryForm.category"
              class="w-full"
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
          :class="noneSelect ? 'hasselect' : ''"
          :data="tableData"
          row-key="attrCode"
          border
          height="350"
          highlight-current-row
          :header-cell-class-name="cellClass"
          :highlight-current-row="noneSelect"
          style="width: 100%"
          @row-click="handleSelect"
        >
          <!-- <el-table-column
            v-if="noneSelect"
            type="selection"
            :selectable="selectable"
            reserve-selection
            width="35"
          /> -->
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
              <!-- 产品沟通后,定了一个思路 因为这里的value值会存在相同,所以我们就在他value值的基础上拼接一个父级的attcode,使其这里的数据唯一 -->
              <div>
                <Fragment v-if="!noneSelect">
                  <el-radio-group
                    v-model="testobj.value"
                    @change="updatecodeValue"
                  >
                    <el-radio
                      v-for="i in row.basicAttributeLimitList"
                      :key="i.attrLimitDevelopValue"
                      class="mb-1"
                      :label="i.codeValue"
                      border
                    >
                      {{ i.attrLimitDisplayValue }}
                    </el-radio>
                  </el-radio-group>
                </Fragment>
                <Fragment v-else>
                  <el-tag
                    v-for="i in row.basicAttributeLimitList"
                    :key="i.attrLimitDevelopValue"
                    style="margin-right: 6px; margin-bottom: 4px"
                  >
                    {{ i.attrLimitDisplayValue }}
                  </el-tag>
                </Fragment>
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

<script setup>
import { AttributeAPI, RangeAPI } from '@/api/system'
import draggable from 'vuedraggable'

import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
const testobj = reactive({
  value: ''
})
const props = defineProps({
  open: {
    type: Boolean,
    default: true
  },
  attrKeyType: {
    type: String,
    default: ''
  },
  noneSelect: {
    type: Boolean,
    default: true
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
  attobj: {
    type: Object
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
const select = ref('')
const selectData = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  category: [],
  code: '',
  type: ''
})

const emit = defineEmits(['close', 'add-attribute'])

async function getCategories() {
  const res = await RangeAPI.getAttrCategoryList()
  const tree = arrayToTree(res.data, 'cateAttrCode')
  addPropertyToTree(tree, 'cateName', 'cateAttrCode')
  categories.value = tree
  return categories.value
}

const updatecodeValue = (val) => {
  const obj = val.split(',')
  selection.value = [
    {
      code: obj[1],
      attrName: obj[2],
      value: `${obj[0]},${obj[1]}`
    }
  ]
}
async function getAttrValue() {
  const res = await RangeAPI.getAttrType({ num: 1 })
  config.value = [{ globalKey: '', globalValue: '全部类型' }, ...res.data]
  return config.value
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
// 获取表格的数据
async function getMaterials(pagination) {
  select.value = testobj.value
  selectData.value = selection.value
  queryForm.page = pagination?.page || queryForm.page
  let arr = []
  arr = findItemByCode(categories.value, queryForm.category)

  if (arr) {
    const temparr = []
    arr = await getCateAttrCode([arr])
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
    category: arr === null ? [] : arr === 0 ? [] : arr,
    conditions: queryForm.conditions.trim()
  }

  const res = await RangeAPI.getAllAttr(body)
  // 因为在回显的时候会存在attrLimitDevelopValue并非唯一 所以我们在这里利用他父的属性code拼接它,并带上他的名字用于在属性那边展示出来.
  res.data?.records.map((fatherItem) => {
    fatherItem?.basicAttributeLimitList.map((item) => {
      item.codeValue = `${item.attrCode},${item.attrLimitDevelopValue},${item.attrLimitDisplayValue}`
    })
  })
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
  if (props.noneSelect && selection.value.length) {
    tableRef.value.setCurrentRow(selection.value[0])
  }
  total.value = res.data.total
  // 如果外面的属性值值则 把对应的值变为数组对象放入到selection
  // if (props.attobj.matchAttrCodeName || props.attobj.matchAttrValueName) {
  //   let code, attrName, value
  //   // 回显点亮表格内的数据
  //   if (props.noneSelect) {
  //     if (selection.value.length) {
  //       const row = tableData.value.find(
  //         (item) => item.attrCode === selection.value[0].code
  //       )
  //       if (row) {
  //         tableRef.value.toggleRowSelection(row, true)
  //       }
  //
  //       code = selection.value[0].code
  //       attrName = selection.value[0].attrName
  //     }
  //   } else {
  //     let arr = select.value.split(',')
  //
  //     code = `${arr[0]},${arr[1]}`
  //     value = arr[2]
  //     attrName = arr[2]
  //     testobj.value = select.value
  //   }
  //   if (code) {
  //     selection.value = [
  //       {
  //         code,
  //         attrName,
  //         value: `${code},${value}`
  //       }
  //     ]
  //   }
  // }
  selection.value = selectData.value

  return res
}

async function handleConditionChange() {
  loading.value = true
  await getMaterials()
  loading.value = false
}

// 表格选中状态的切换&取值
function handleSelect(selectionAll) {
  if (props.noneSelect) {
    if (selection.value.length) {
      if (selection.value[0].attrCode == selectionAll.attrCode) {
        tableRef.value.setCurrentRow()
        selection.value = []
      } else {
        tableRef.value.setCurrentRow(selectionAll)
        selection.value[0] = selectionAll
      }
    } else {
      tableRef.value.setCurrentRow(selectionAll)
      selection.value[0] = selectionAll
    }
  }
}

function handleClosed() {
  emit('close')
}

function getType(type) {
  return config.value.find((i) => i.globalKey === type)?.globalValue || ''
}
// 隐藏全选框
function cellClass(row) {
  if (row.columnIndex === 0) {
    return 'disabledCheck'
  }
}
// 确定操作
function handleAddAttribute() {
  emit('add-attribute', selection.value)
  emit('close')
}

//
function handleCloseTag(value) {
  if (props.noneSelect) {
    tableRef.value.clearSelection()
  }
  selection.value = []
  testobj.value = ''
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

  if (props.attobj?.matchAttrCode || props.attobj.matchAttrValueName) {
    if (props.noneSelect) {
      if (props.attobj.matchAttrCode != '') {
        let obj = {
          code: props.attobj.matchAttrCode,
          attrName: props.attobj.matchAttrName,
          attrCode: props.attobj.matchAttrCode
        }
        selection.value[0] = obj
      }
    } else {
      testobj.value = `${props.attobj.matchAttrValue},${props.attobj.matchAttrValueName}`
      let obj = {
        code: props.attobj.matchAttrCode,
        attrName: props.attobj.matchAttrValueName,
        attrCode: props.attobj.matchAttrValue
      }
      selection.value[0] = obj
    }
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
        AttributeAPI.getDetails({
          code
        }).then((res) => resolve(res.data))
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
/* 去掉全选按钮 */
:deep(.el-table .disabledCheck .cell .el-checkbox__inner) {
  display: none;
}

:deep(.hasselect .disabledCheck .cell::before) {
  content: '选择';
  text-align: center;
  line-height: 37px;
  width: 26px;
  margin: -6px;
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
