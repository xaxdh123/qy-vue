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
      <!-- <el-form-item style="float: right;">
        <el-button
          type="primary"
          @click="addCraftDialog = true"
        >
          新增工艺
        </el-button>
      </el-form-item> -->
      <div class="selected-attrs">
        <span>已选参数</span>
        <div v-if="selection" class="tag-wrapper">
          <el-tag
            v-for="value in selection"
            :key="value.inputParamCode"
            closable
            @close="handleCloseTag(value)"
          >
            {{ value.inputParamName }}
          </el-tag>
        </div>
      </div>
      <div class="controls">
        <el-form inline>
          <el-form-item label="类型">
            <el-select
              v-model="category"
              placeholder="请选择入参类型"
              @change="changeType"
            >
              <el-option
                v-for="item in categories"
                :key="item.globalKey"
                :label="item.globalValue"
                :value="item.globalKey"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="分类">
            <el-tree-select
              v-model="queryForm.category"
              class="w-full"
              :data="cateList"
              clearable
              placeholder="请选择分类"
              check-strictly
              :disabled="cateFlag"
              :render-after-expand="false"
              @change="crafts({ page: 1 })"
            />
          </el-form-item>
          <el-form-item label="搜索">
            <el-input
              v-model="queryForm.conditions"
              style="width: 200px"
              @keydown.enter="crafts({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="crafts({ page: 1 })">
              查询
            </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button type="primary" @click="openAdd" v-if="addShow">
              新增
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div>
        <el-table
          ref="tableRef"
          row-key="inputParamCode"
          :data="tableData"
          border
          height="350"
          style="width: 100%"
          @row-click="handleCurrentChange"
          @selection-change="handleSelectionChange"
          @select="list"
          @select-all="all"
          v-loading="loading"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column
            prop="inputParamCode"
            label="编码"
            show-overflow-tooltip
          >
          </el-table-column>
          <el-table-column
            prop="inputParamName"
            label="名称"
            show-overflow-tooltip
          />
          <!-- <el-table-column prop="attrName" label="内容" show-overflow-tooltip>
            <template #default="{ row }">
              <el-tag
                v-for="iitem in row.basicAttributeLimitList"
                :key="iitem.attrCode"
                style="margin-right: 6px; margin-top: 5px"
                class="mx-1 cursor-move"
                :disable-transitions="false"
              >
                {{ iitem.attrLimitDisplayValue }}
              </el-tag>
            </template>
          </el-table-column> -->
        </el-table>
        <div class="pagination-wrapper">
          <pagination
            v-show="total > 0"
            v-model:page="queryForm.page"
            v-model:limit="queryForm.pageSize"
            :total="total"
            @pagination="crafts"
          />
        </div>

        <div style="text-align: center">
          <el-button
            type="primary"
            style="width: 250px; margin-top: 10px"
            @click="handleAddActual"
          >
            确定
          </el-button>
        </div>
      </div>
    </div>
    <el-dialog
      v-if="addFlag"
      v-model="addFlag"
      @close="addFlag = false"
      width="1200px"
      :titel="menuList[index].label"
      :append-to-body="true"
      draggable
      align-center
      z-index="2000"
    >
      <div v-hasPermi="[`quotation:${menuList[index].permission}:append`]">
        <component
          :is="menuList[index].components"
          v-if="addFlag"
          :open="addFlag"
          @close="
            (val) => {
              addFlag = false
              selectAdd = val
            }
          "
        ></component></div
    ></el-dialog>
  </el-dialog>
</template>

<script setup lang="ts">
import {
  FormulaTogetherAPI,
  GlobalAPI,
  FormulaCombinationCategoryAPI,
  PriceVariableCategoryAPI,
  PriceFormAPI
} from '@api/index'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ElMessage } from 'element-plus'
import { ref, reactive, computed, nextTick, watch } from 'vue'

import Addformula from '@/components/AddFormula/addformula.vue'
import AddCommonVariable from '@/components/AddPublicVariable/commonVariableAppend.vue'

import { GroupCategoryAPI } from '@api/index'
// interface

type PropsType = {
  /*
  打开
  */
  open?: boolean
  /*
  已选中
  */
  selectData?: object[]
}

const props = withDefaults(defineProps<PropsType>(), {
  open: true,
  selectData: () => []
})

const category = ref(null)
const tableData = ref([])
const selection = ref([])
const total = ref(0)
const tableRef: any = ref(null)
const loading = ref(false)
const cateList = ref([])
const cateFlag = ref(false)
const index = ref(0)
const cateTypeCode = ref('cateAttrCode')
const addFlag = ref(false)
const addShow = ref(false)
const keyCode = ref('')
const selectAdd = ref()
const selectionRow = ref([])
const previousSelection = ref([])
const queryForm = reactive({
  page: 1,
  type: '',
  pageSize: 10,
  category: [],
  conditions: ''
})

const mapping = {
  GC_FP_OUTSIDE: {
    inputParamCode: 'attrCode',
    inputParamName: 'attrName'
  },

  GC_FP_FORMULA: {
    inputParamCode: 'formulaCode',
    inputParamName: 'formulaName'
  },

  GC_FP_VARIABLE: {
    inputParamCode: 'publicVariableCode',
    inputParamName: 'publicVariableName'
  },
  GC_FP_BOX: {
    inputParamCode: 'intermediateBoxCode',
    inputParamName: 'intermediateBoxName'
  }
}

const emit = defineEmits(['close', 'add-actualVlaue'])

async function crafts(pagination?: { page: any } | undefined) {
  previousSelection.value = []
  selectionRow.value = selection.value
  loading.value = true
  queryForm.page = pagination?.page || queryForm.page
  let arr = []

  if (queryForm.category.length) {
    let data = findItemByCode(cateList.value, queryForm.category)

    const temparr = []
    arr = await getCateAttrCode([data])
    function getCateAttrCode(arr) {
      for (let j = 0; j < arr.length; j++) {
        if (arr[j][cateTypeCode.value]) {
          1
          temparr.push(arr[j][cateTypeCode.value]) // 添加hidden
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
    category: arr,
    conditions: queryForm.conditions.trim(),
    togetherType: category.value === null ? '' : category.value
  }
  const res = await (FormulaTogetherAPI.getPageByType as any)(body)
  const list = res.data.records.map((val) => {
    return {
      inputParamCode: val[mapping[category.value]['inputParamCode']],
      inputParamName: val[mapping[category.value]['inputParamName']]
    }
  })
  tableData.value = list

  if (selection.value.length) {
    tableData.value.map((item) => {
      selection.value.map((item2) => {
        if (item.inputParamCode == item2.inputParamCode) {
          nextTick(() => {
            tableRef.value.toggleRowSelection(item, true)
            previousSelection.value.push(item)
          })
        }
      })
    })
  } else {
    tableRef.value.clearSelection()
  }
  total.value = res.data.total
  loading.value = false
  return list
}
watch(
  () => selectAdd.value,
  async () => {
    if (selectAdd.value) {
      await crafts()
      const body = {
        page: 1,
        type: '',
        pageSize: 10,
        category: [],
        conditions: selectAdd.value[mapping[category.value]['inputParamCode']],
        togetherType: category.value === null ? '' : category.value
      }
      const res = await (FormulaTogetherAPI.getPageByType as any)(body)
      const list = res.data.records.map((val) => {
        return {
          inputParamCode: val[mapping[category.value]['inputParamCode']],
          inputParamName: val[mapping[category.value]['inputParamName']]
        }
      })
      tableRef.value.toggleRowSelection(list[0], true)
    }
  }
)
function handleSelectionChange(val) {
  val.map((item) => {
    item.inputParamType = category.value
    categories.value.map((item2) => {
      if (item.inputParamType == item2.globalKey) {
        item.inputParamTypeValue = item2.globalValue
      }
    })
  })
  selection.value = [...selectionRow.value, ...val]
  selection.value = selection.value.filter((item, index, self) => {
    return (
      index === self.findIndex((i) => i.inputParamCode === item.inputParamCode)
    )
  })
  return
}
const list = (row) => {
  if (previousSelection.value.length > row.length) {
    let arr = different(previousSelection.value, row)

    arr.map((item) => {
      handleCloseTag(item)
    })
  }
}
const all = (row) => {
  if (row.length == 0) {
    previousSelection.value.map((item) => {
      handleCloseTag(item)
    })
  }
}
function different(arr1, arr2) {
  // 使用 filter 方法过滤出两个数组中的对象的 code 属性值不相同的对象
  const differentItems = arr1.filter((item1) => {
    return !arr2.some((item2) => item2.inputParamCode === item1.inputParamCode)
  })

  return differentItems
}
function handleCloseTag(value: any) {
  selection.value = selection.value.filter(
    (i: any) => i.inputParamCode !== value.inputParamCode
  )
  selectionRow.value = selectionRow.value.filter(
    (i: any) => i.inputParamCode !== value.inputParamCode
  )
  if (value) tableRef.value.setCurrentRow(value, false)
}
function handleClosed() {
  emit('close')
}

function handleAddActual() {
  emit('add-actualVlaue', selection.value)
}
const categories = ref([])
async function getType() {
  const res = await GlobalAPI.getGlobalList([6])
  let arr = []
  res.data.map((i) => {
    if (
      i.globalKey == 'GC_FP_OUTSIDE' ||
      i.globalKey == 'GC_FP_FORMULA' ||
      i.globalKey == 'GC_FP_VARIABLE' ||
      i.globalKey == 'GC_FP_BOX'
    ) {
      arr.push(i)
    }
  })
  categories.value = arr
  category.value = arr[0].globalKey
}

async function init() {
  // 获取分类
  await getType()

  changeType(category.value)
}
const changeType = async (val) => {
  let obj = mapping[val]
  keyCode.value = obj.inputParamCode

  let tree
  cateFlag.value = false
  let data = []
  if (val == 'GC_FP_FORMULA') {
    index.value = 0
    const res = await FormulaCombinationCategoryAPI.getCombinationCategoryList()
    tree = arrayToTree(res.data, 'cateCode')
    addPropertyToTree(tree, 'cateName', 'cateCode')
    cateTypeCode.value = 'cateCode'
    addShow.value = true
  } else if (val == 'GC_FP_VARIABLE') {
    index.value = 1
    const res = await PriceVariableCategoryAPI.variableCategoryList()
    tree = arrayToTree(res.data, 'cateVariableCode')
    addPropertyToTree(tree, 'cateName', 'cateVariableCode')
    cateTypeCode.value = 'cateVariableCode'
    addShow.value = true
  } else if (val == 'GC_FP_OUTSIDE') {
    const res = await PriceFormAPI.getAttrCategory()
    tree = arrayToTree(res.data, 'cateAttrCode')
    addPropertyToTree(tree, 'cateName', 'cateAttrCode')
    cateTypeCode.value = 'cateAttrCode'
    addShow.value = false
  } else {
    cateFlag.value = true
    addShow.value = false
  }
  queryForm.category = []
  cateList.value = tree
  crafts()
}
const handleCurrentChange = (row: any) => {
  if (selection.value.length) {
    let arr = selection.value.filter(
      (i) => i.inputParamCode == row.inputParamCode
    )
    if (arr.length) {
      tableRef.value.toggleRowSelection(row, false)
      handleCloseTag(row)
    } else {
      tableRef.value.toggleRowSelection(row, true)
    }
  } else {
    tableRef.value.toggleRowSelection(row, true)
  }
}
function findItemByCode(arr, code) {
  for (const item of arr) {
    if (item[cateTypeCode.value] === code) {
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
const menuList = reactive([
  {
    label: '新增公式',
    name: 'Formula',
    components: Addformula,
    shown: false,
    permission: 'formula'
  },
  {
    label: '新增公共变量',
    name: 'Public',
    components: AddCommonVariable,
    shown: false,
    permission: 'commonVariable'
  }
])
const openAdd = () => {
  addFlag.value = true
}
</script>

<style lang="scss" scoped>
.selected-attrs {
  display: flex;
  height: 24px;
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
.pagination-wrapper {
  margin-bottom: 30px;
}
.tag-wrapper {
  > * {
    margin-right: 8px;
  }
}

:deep(.success-row) {
  --el-table-tr-bg-color: var(--el-fill-color-light) !important;
  cursor: not-allowed;
}
</style>
