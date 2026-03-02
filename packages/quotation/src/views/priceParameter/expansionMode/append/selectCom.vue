<template>
  <div>
    <div class="form-container my-2">
      <!-- <div class="flex mb-4 items-center flex-wrap">
        <span>选择展开公式</span>
        <div class="tag-wrapper ml-2">
          <el-tag
            v-for="s in selection"
            :key="s.expansionFormulaCode"
            closable
            class="mr-1"
            @close="handleCloseTag(s)"
          >
            {{ s.expansionFormulaName }}
          </el-tag>
        </div>
      </div> -->

      <el-form inline>
        <el-form-item label="分类">
          <el-select
            v-model="queryForm.category"
            class="m-2"
            placeholder="请选择分类"
            size="default"
            clearable
            style="width: 150px"
            @change="getList({ page: 1 })"
          >
            <el-option
              v-for="item in cateList"
              :key="item.expansionFormulaCateCode"
              :label="item.cateName"
              :value="item.expansionFormulaCateCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="queryForm.conditions"
            clearable
            placeholder="名称"
            @keydown.enter.prevent="getList({ page: 1 })"
            @clear="getList({ page: 1 })"
          />
        </el-form-item>
        <el-form-item>
          <el-button @click="getList({ page: 1 })"> 查询 </el-button>
        </el-form-item>
      </el-form>
    </div>
    <div>
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="tableData"
        max-height="250px"
        row-key="expansionFormulaCode"
        border
        style="width: 100%"
        @selection-change="handleSelect"
        @row-click="select"
        height="250px"
      >
        <el-table-column type="selection" reserve-selection width="35" />

        <el-table-column
          prop="expansionFormulaCode"
          label="编码"
          show-overflow-tooltip
        />
        <el-table-column
          prop="expansionFormulaName"
          label="名称"
          show-overflow-tooltip
        />
        <el-table-column
          prop="lengthFormulaName"
          label="长公式"
          show-overflow-tooltip
        />
        <el-table-column
          prop="widthFormulaName"
          label="宽公式"
          show-overflow-tooltip
        />
      </el-table>
      <pagination
        v-show="total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="total"
        @pagination="getList"
      />
    </div>
    <!-- <div class="flex justify-center w-full mt-10">
      <el-button type="primary" class="w-[250px]" @click="add">
        确定
      </el-button>
    </div> -->
  </div>
</template>
<script setup lang="ts">
import { ExpansionFormulaWidgetAPI, FormulaWidgetCategoryAPI } from '@api/index'
import Pagination from '@qiyin/components/Pagination'
import { ref, reactive, withDefaults, watch } from 'vue'
import { usePaginationSelect } from '@/hooks'

type PropsType = {
  /**
   * 默认选中的车间编码
   */
  defaultCodes: string[]
  selectAdd: Object
}

const props = withDefaults(defineProps<PropsType>(), {
  defaultCodes: () => [],
  selectAdd: {}
})

const loading = ref(false)
const total = ref(0)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: ''
})
const tableData = ref([])
const tableRef = ref(null)
const cateList = ref([])

const emit = defineEmits(['close', 'add-expansion'])

const { selection, handleSelect, setDefaultSelect, pushRow } =
  usePaginationSelect({
    tableRef,
    service: ExpansionFormulaWidgetAPI.getExpansionFormula,
    defaultCodes: props.defaultCodes
  })

async function getList(pagination?: { page: number }) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    category: queryForm.category == '' ? [] : [queryForm.category]
  }
  loading.value = true
  const res = await (
    ExpansionFormulaWidgetAPI.getUnusedExpansionFormulaList as any
  )(body)

  tableData.value = res.data.records

  total.value = res.data.total

  loading.value = false
  return res
}
const select = (row: Object) => {
  let arr = selection.value.filter(
    (i) => i.expansionFormulaCode == row.expansionFormulaCode
  )
  if (arr.length) {
    tableRef.value.toggleRowSelection(row, false)
  } else {
    tableRef.value.toggleRowSelection(row, true)
  }
}
function add() {
  emit('add-expansion', selection.value)
}
const getCateList = async () => {
  const { data } = await FormulaWidgetCategoryAPI.getExpansionCategoryList()
  cateList.value = data
}
function handleCloseTag(value: any) {
  selection.value = selection.value.filter(
    (i: any) => i.expansionFormulaCode !== value.expansionFormulaCode
  )
  const selectedRows = tableRef.value.getSelectionRows()
  const row = selectedRows.find(
    (i: any) => i.expansionFormulaCode === value.expansionFormulaCode
  )
  if (row) tableRef.value.toggleRowSelection(row, false)
}

watch(
  () => selection.value.length,
  () => {
    add()
  }
)

watch(
  () => props.selectAdd,
  async () => {
    await getList()
    let arr = tableData.value.filter(
      (i) => i.expansionFormulaCode == props.selectAdd.expansionFormulaCode
    )
    if (arr.length) {
      pushRow(arr[0])
    } else {
      pushRow(props.selectAdd)
    }
  }
)

defineExpose({
  handleCloseTag
})
getCateList()
setDefaultSelect()
getList()
</script>
<style scoped>
.el-select {
  margin: 0;
}
.form-container {
  .el-form-item {
    margin: 0 16px 0 0px;
  }
}
:deep(.el-table .el-table__cell) {
  padding: 6px 0;
}
</style>
