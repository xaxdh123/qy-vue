<template>
  <div
    :class="[
      'border border-gray-300 transition-all duration-300 overflow-hidden',
      isExpanded ? 'h-[385px]' : 'h-[30px]'
    ]"
  >
    <div
      class="px-3 py-1.5 bg-gray-100 cursor-pointer flex justify-between items-center border-b border-gray-300 hover:bg-gray-200 rounded"
      @click="toggleExpand"
    >
      <span class="font-medium text-gray-700">复制展开方式</span>
      <span
        :class="[
          'transition-transform duration-300 text-xs text-gray-500',
          isExpanded ? 'rotate-90' : ''
        ]"
        >▶︎</span
      >
    </div>

    <div class="form-container my-2">
      <!-- <div class="flex mb-4 items-center flex-wrap">
        <span>选择展开方式</span>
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
        height="250px"
      >
        <!-- <el-table-column type="selection" reserve-selection width="35" /> -->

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
        <el-table-column label="操作" width="100px" align="center">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              link
              @click="handleCurrentChange(row)"
            >
              复制并添加
            </el-button>
          </template>
        </el-table-column>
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
import { ref, reactive } from 'vue'

const isExpanded = ref(false)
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
const selection = ref([])
const cateList = ref([])
const emit = defineEmits(['close', 'add-expansion', 'copy'])

async function getList(pagination?: { page: number }) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm,
    category: queryForm.category == '' ? [] : [queryForm.category]
  }

  loading.value = true
  const res = await (
    ExpansionFormulaWidgetAPI.getUsedExpansionFormulaList as any
  )(body)

  tableData.value = res.data.records

  total.value = res.data.total

  loading.value = false
  return res
}

function add() {
  emit('add-expansion', selection.value)
}

function handleCurrentChange(row: any) {
  emit('copy', row)
}
const getCateList = async () => {
  const { data } = await FormulaWidgetCategoryAPI.getCategoryList()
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
function toggleExpand() {
  isExpanded.value = !isExpanded.value
}

defineExpose({
  handleCloseTag
})

getList()
getCateList()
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
