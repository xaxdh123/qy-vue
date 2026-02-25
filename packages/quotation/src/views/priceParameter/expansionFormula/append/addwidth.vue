<template>
  <el-dialog
    :model-value="props.open"
    width="960px"
    title="新增公式"
    draggable
    @closed="handleClosed"
    z-index="2000"
  >
    <div>
      <div>
        <div class="flex mb-4 items-center flex-wrap">
          <span>选择公式</span>
          <div class="tag-wrapper ml-2">
            <el-tag
              v-for="s in selection"
              :key="s.formulaCode"
              closable
              class="mr-1"
              @close="handleCloseTag(s)"
            >
              {{ s.formulaName }}
            </el-tag>
          </div>
        </div>
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              clearable
              placeholder="名称"
              @keydown.enter="getList({ page: 1 })"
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
          row-key="formulaCode"
          border
          :highlight-current-row="props.single"
          style="width: 100%"
          @row-click="pushRow"
          @current-change="handleCurrentChange"
        >
          <!-- <el-table-column type="selection" reserve-selection width="35" /> -->

          <el-table-column
            prop="formulaCode"
            label="编码"
            show-overflow-tooltip
          />
          <el-table-column
            prop="formulaName"
            label="名称"
            show-overflow-tooltip
          />
          <el-table-column
            prop="formulaDescription"
            label="说明"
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
  </el-dialog>
</template>
<script setup lang="ts">
import { FormulaTogetherAPI } from '@api/index'
import Pagination from '@qiyin/components/Pagination'
import { useHeight } from '@qiyin/hooks'
import { ref, reactive, withDefaults } from 'vue'

type PropsType = {
  open: boolean
  formTable: string[]
  single?: boolean
  /**
   * 默认选中的车间编码
   */
  // defaultCodes: CodeTemplate[]
}

// const props = defineProps({
//   open: {
//     type: Boolean,
//     default: false
//   }
// })

const dialogOpen = ref(false)
const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  formTable: () => [],
  single: false
  // defaultCodes: () => []
})

const loading = ref(false)
const total = ref(0)
const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: [],
  type: ''
})
const dataList = ref(null)
const tableData = ref([])
const tableRef = ref(null)

const emit = defineEmits(['close', 'add-attribute'])

async function getList(pagination?: { page: number }) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm
  }
  loading.value = true
  const res = await (FormulaTogetherAPI.getCombinationPage as any)(body)
  tableData.value = res.data.records
  total.value = res.data.total

  if (selection.value.length) {
    tableRef?.value.setCurrentRow(...selection.value, true)
  }
  loading.value = false
  return res
}

function handleCurrentChange(row: any) {
  if (!props.single) return
  if (row) {
    tableRef.value.setCurrentRow(row, true)
    selection.value = [row]
  }
}

function pushRow(row: any) {
  const indexCur = selection.value.findIndex(
    (val) => val.formulaCode === row.formulaCode
  )
  if (indexCur > -1) return
  selection.value = [row]
  tableRef.value.clearSelection()
  tableRef.value.toggleRowSelection(row)
}

function add() {
  emit('add-attribute', selection.value)
}

if (props.formTable.length) {
  selection.value = [...props.formTable]
}
function handleCloseTag(value: any) {
  selection.value = selection.value.filter(
    (i: { formulaCode: any }) => i.formulaCode !== value.formulaCode
  )
  // 必选
  if (props.single) {
    tableRef.value.setCurrentRow()
    selection.value = []
  }
}

function handleClosed() {
  emit('close')
}

getList()
</script>
