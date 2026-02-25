<template>
  <el-dialog
    @close="close"
    v-model="tarnsferFlag"
    title="关联对象"
    append-to-body="true"
    @open="open"
    close-on-press-escape
  >
    <div class="selected-attrs">
      <span>选中的产品</span>
      <div v-if="leftTable.length" class="tag-wrapper">
        <draggable
          v-model="leftTable"
          item-key="formulaCode"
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
              {{ element.finishedProductName }}
            </el-tag>
          </template>
        </draggable>
      </div>
      <div v-else class="tag-wrapper">无</div>
    </div>
    <el-row>
      <el-col :span="7">
        <span class="text">分类</span>
        <el-cascader
          v-model="listVariable.category"
          class="cate"
          :options="cateList"
          :props="{ checkStrictly: true }"
          placeholder="选择分类"
          @change="getPublicVariables" /></el-col
      ><el-col :span="10"
        ><span class="text">搜索</span
        ><el-input
          v-model="listVariable.conditions"
          placeholder="编码/名称"
          @keydown.enter="getPublicVariables"
        /><el-button type="primary" @click="getPublicVariables"
          >查询</el-button
        ></el-col
      >
    </el-row>
    <el-table
      ref="multipleTableRef"
      :data="leftTableData"
      style="width: 100%"
      @selection-change="handleSelectionChange"
      @select="list"
      @select-all="all"
      @row-click="selectRow"
      :border="true"
    >
      <el-table-column type="selection" width="55" />

      <el-table-column
        property="finishedProductCode"
        label="编码"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        property="finishedProductName"
        label="名称"
        show-overflow-tooltip
        align="center"
      />
    </el-table>
    <pagination
      v-show="total > 0"
      v-model:page="listVariable.page"
      v-model:limit="listVariable.pageSize"
      :total="total"
      @pagination="changePage"
    />
    <el-row justify="end" style="margin-top: 20px"
      ><el-button type="primary" @click="save">确定</el-button
      ><el-button @click="close">取消</el-button></el-row
    >
  </el-dialog>
</template>
<script setup>
import { defineProps, defineEmits, watch, nextTick } from 'vue'
import OrgProductRelAPI from '@/api/__generated__/OrgProductRel'
import ProductAPI from '@/api/__generated__/Product'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import draggable from 'vuedraggable'
const props = defineProps({
  tarnsferFlag: {
    type: Boolean,
    default: false
  },
  tableData: {
    type: Array,
    default: []
  }
})
const { getProductList } = OrgProductRelAPI
const { getProductCategory } = ProductAPI
const listVariable = reactive({
  page: 1,
  pageSize: 10,
  conditions: '',
  code: '',
  category: '',
  type: '',
  required: '',
  togetherType: '',
  orgCode: ''
})

const input = ref('')
const cate = ref('')
const emit = defineEmits()
const leftTableData = ref([])
const leftTable = ref([])
const rightTable = ref([])
const rightTableData = ref([])
const selectionRow = ref([])
const cateList = ref([])
const total = ref(0)
const multipleTableRef = ref()
const previousSelection = ref([])
const close = () => {
  selectionRow.value = []
  leftTable.value = []
  multipleTableRef.value.clearSelection()
  emit('closeTarnsfer')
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
const handleSelectionChange = (val) => {
  leftTable.value = [...selectionRow.value, ...val]

  leftTable.value = leftTable.value.filter((item, index, self) => {
    return (
      index ===
      self.findIndex((i) => i.finishedProductCode === item.finishedProductCode)
    )
  })
}
const selectRow = (row) => {
  if (leftTable.value.length) {
    let flag = true
    leftTable.value.map((item) => {
      if (row.finishedProductCode == item.finishedProductCode) {
        flag = false
        handleCloseTag(row)
      }
    })
    if (flag) {
      multipleTableRef.value.toggleRowSelection(row, true)
    }
  } else {
    multipleTableRef.value.toggleRowSelection(row, true)
  }
}
const changePage = () => {
  selectionRow.value = leftTable.value
  getPublicVariables()
}
const handleCloseTag = (element) => {
  leftTable.value = leftTable.value.filter(
    (i) => i.finishedProductCode !== element.finishedProductCode
  )
  selectionRow.value = selectionRow.value.filter(
    (i) => i.finishedProductCode !== element.finishedProductCode
  )
  const selectedRows = multipleTableRef.value.getSelectionRows()
  const row = selectedRows.find(
    (i) => i.finishedProductCode === element.finishedProductCode
  )
  if (row) multipleTableRef.value.toggleRowSelection(row, false)
}
const getCateList = async () => {
  const { data } = await getProductCategory()
  const tree = arrayToTree(data, 'cateProductCode')
  addPropertyToTree(tree, 'cateName', 'cateProductCode')
  cateList.value = tree
}

const getPublicVariables = async () => {
  if (Array.isArray(listVariable.category)) {
    listVariable.category =
      listVariable.category[listVariable.category.length - 1]
  }
  selectionRow.value = leftTable.value
  previousSelection.value = []
  const { data } = await getProductList(listVariable)
  leftTableData.value = data.records
  total.value = data.total
  leftTableData.value.map((item) => {
    leftTable.value.map((item2) => {
      if (item.finishedProductCode == item2.finishedProductCode) {
        nextTick(() => {
          multipleTableRef.value.toggleRowSelection(item, true)
          previousSelection.value.push(item)
        })
      }
    })
  })
}

const open = () => {
  leftTable.value = props.tableData
  getCateList()
  getPublicVariables()
}
const searchVariable = async () => {
  listVariable.conditions = input.value
  getPublicVariables()
}
const save = () => {
  emit('saveData', leftTable.value)
}
function findMatchingObjects(arr1, arr2) {
  // 使用 filter 方法过滤出两个数组中的对象的 code 属性值相同的对象
  const matchingObjects = arr1.filter((obj1) => {
    return arr2.some(
      (obj2) => obj1.finishedProductCode === obj2.finishedProductCode
    )
  })

  return matchingObjects
}
function different(arr1, arr2) {
  // 使用 filter 方法过滤出两个数组中的对象的 code 属性值相同的对象
  const differentItems = arr1.filter((item1) => {
    return !arr2.some(
      (item2) => item2.finishedProductCode === item1.finishedProductCode
    )
  })

  return differentItems
}
</script>
<style scoped lang="scss">
.el-input {
  width: 200px;
  margin-right: 20px;
}
.el-select {
  margin: 0;
  margin-left: 10px;
  width: 200px;
}
.el-col {
  margin-right: 30px;
  margin-bottom: 10px;
}
.add {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
}
.tag-wrapper {
  display: inline-block;
  margin-left: 10px;
}
.selected-attrs {
  margin-bottom: 10px;
  min-height: 44px;
}
.text {
  margin-right: 8px;
}
</style>
