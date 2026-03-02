<template>
  <div>
    <div>
      <div class="flex mb-4 items-center flex-wrap">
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
      </div>

      <el-form inline>
        <el-form-item label="分类">
          <el-select
            v-model="queryForm.category"
            class="m-2"
            placeholder="请选择分类"
            size="default"
            clearable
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
        max-height="570px"
        row-key="expansionFormulaCode"
        border
        style="width: 100%"
        @row-click="handleCurrentChange"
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
      </el-table>
      <pagination
        v-show="total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="total"
        @pagination="getList"
      />
    </div>
    <div class="flex justify-center w-full mt-10">
      <el-button type="primary" class="w-[250px]" @click="add">
        确定
      </el-button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ExpansionFormulaWidgetAPI, FormulaWidgetCategoryAPI } from '@api/index'

import Pagination from '@qiyin/components/Pagination'
import { ref, reactive } from 'vue'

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

getList()
getCateList()
</script>
<style scoped>
.el-select {
  margin: 0;
}
</style>
