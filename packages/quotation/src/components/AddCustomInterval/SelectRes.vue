<template>
  <el-dialog
    @close="close"
    v-model="props.open"
    @open="init"
    title="选择材质"
    z-index="2000"
  >
    <el-row
      ><div class="selected-attrs">
        <span>已选材质</span>
        <div v-if="material.length" class="tag-wrapper">
          <draggable
            v-model="material"
            item-key="code"
            class="cursor-move"
            @start="drag = true"
            @end="drag = false"
          >
            <template #item="{ element }" @click="elem(element)">
              <el-tag
                closable
                style="margin-right: 6px"
                @close="handleCloseTag(element)"
              >
                {{ element.formulaName }}
              </el-tag>
            </template>
          </draggable>
        </div>
        <div v-else class="none">无</div>
      </div></el-row
    >
    <el-row class="classify" style="margin-top: 10px">
      <el-col :span="12">
        <span>分类</span>
        <el-select
          v-model="formulaCate"
          class="m-2"
          placeholder="请选择分类"
          @change="searchCate"
        >
          <el-option
            v-for="item in cateList"
            :key="item.cateCode"
            :label="item.cateName"
            :value="item.cateCode"
          />
        </el-select>
      </el-col>
      <el-col :span="6">
        <el-input class="input" v-model="input" placeholder="编码/名称"
      /></el-col>
      <el-col :span="3"
        ><el-button type="primary" @click="getForm">查询</el-button></el-col
      >
    </el-row>
    <el-table
      ref="materialMultipleTableRef"
      :data="formData.tableData"
      style="width: 100%"
      @selection-change="handleSelectionChange"
      @select="list"
      @select-all="all"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="编码" property="formulaCode"> </el-table-column>
      <el-table-column property="formulaName" label="名称" />
      <el-table-column property="formulaName" label="内容列表" />
    </el-table>
    <pagination
      v-show="formData.total > 0"
      v-model:page="listMaterial.page"
      v-model:limit="listMaterial.pageSize"
      :total="formData.total"
      @pagination="changePage"
    />
    <el-row justify="end" style="margin-top: 20px">
      <el-button type="primary" @click="save">确定</el-button>
      <el-button @click="cancel">取消</el-button>
    </el-row>
  </el-dialog>
</template>
<script setup>
import {
  ref,
  reactive,
  defineProps,
  defineEmits,
  onActivated,
  watchEffect,
  watch,
  computed
} from 'vue'
import draggable from 'vuedraggable'
import FormulaCombinationCategoryAPI from '@/api/__generated__/FormulaCombinationCategory'
import FormulaTogetherAPI from '@/api/__generated__/FormulaTogether'

const props = defineProps({
  open: {
    type: Boolean,
    default: true
  },
  formulaTableData: {
    type: Array,
    default: []
  }
})

const listMaterial = reactive({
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
const cateList = ref([])
const emit = defineEmits()
const material = ref([])
const materialCateList = ref([])
const materialCate = ref('')
const selectionRow = ref([])
const formulaCate = ref('')
const materialMultipleTableRef = ref()
const previousSelection = ref([])
const formData = reactive({
  tableData: [],
  total: 0
})

const getMaterial = async () => {
  const { data } = await FormulaTogetherAPI.getCombinationPage(listMaterial)
  formData.tableData = data.records
  formData.total = data.total

  formData.tableData.map((item) => {
    selectionRow.value.map((item2) => {
      if (item.formulaCode == item2.formulaCode) {
        nextTick(() => {
          materialMultipleTableRef.value.toggleRowSelection(item, true)
          previousSelection.value.push(item)
        })
      }
    })
  })
}
const getMaterialCate = async () => {
  const { data } =
    await FormulaCombinationCategoryAPI.getCombinationCategoryList()
  cateList.value = data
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
const getForm = () => {
  listMaterial.conditions = input.value
  getMaterial()
}
const handleCloseTag = (element) => {
  material.value = material.value.filter(
    (i) => i.formulaCode !== element.formulaCode
  )
  selectionRow.value = selectionRow.value.filter(
    (i) => i.formulaCode !== element.formulaCode
  )
  const selectedRows = materialMultipleTableRef.value.getSelectionRows()
  const row = selectedRows.find((i) => i.formulaCode === element.formulaCode)
  if (row) materialMultipleTableRef.value.toggleRowSelection(row, false)
}
const close = () => {
  material.value = []
  selectionRow.value = []
  emit('close')
}
const changePage = () => {
  selectionRow.value = material.value
  previousSelection.value = []
  getMaterial()
}
const init = () => {
  material.value = props.formulaTableData
  // selectionRow.value = props.formulaTableData
  selectionRow.value = [...props.formulaTableData]
  getMaterial()
  getMaterialCate()
}

const searchCate = (val) => {
  listMaterial.category = val
  getMaterial()
}

const handleSelectionChange = (val) => {
  material.value = [...selectionRow.value, ...val]
  material.value = material.value.filter((item, index, self) => {
    return index === self.findIndex((i) => i.formulaCode === item.formulaCode)
  })
}

const cancel = () => {}
const save = () => {
  emit('add-attribute', material.value)
  emit('close')
}
function findMatchingObjects(arr1, arr2) {
  // 使用 filter 方法过滤出两个数组中的对象的 code 属性值相同的对象
  const matchingObjects = arr1.filter((obj1) => {
    return arr2.some((obj2) => obj1.formulaCode === obj2.formulaCode)
  })

  return matchingObjects
}
function different(arr1, arr2) {
  // 使用 filter 方法过滤出两个数组中的对象的 code 属性值相同的对象
  const differentItems = arr1.filter((item1) => {
    return !arr2.some((item2) => item2.formulaCode === item1.formulaCode)
  })

  return differentItems
}
</script>
<style lang="scss" scoped>
.tag-wrapper {
  display: inline-block;
}
.input {
  width: 200px;
}
.none {
  display: inline-block;
  margin-left: 10px;
  height: 24px;
}
.classify {
  height: 50px;

  .el-select {
    margin: 0;
    margin-left: 10px;
  }
}
</style>
