<template>
  <el-dialog
    :model-value="props.open"
    width="960px"
    title="展开公式"
    draggable
    @close="handleClosed"
    @open="set"
    close-on-press-escape
    align-center
    append-to-body
    z-index="2000"
  >
    <div>
      <div>
        <div class="flex mb-4 items-center flex-wrap">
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
        </div>
        <el-form inline>
          <el-form-item>
            <el-select
              v-model="queryForm.category"
              class="m-2"
              placeholder="请选择分类"
              size="default"
              @change="getTable"
            >
              <el-option
                v-for="item in cateList"
                :key="item.expansionFormulaCateCode"
                :label="item.cateName"
                :value="item.expansionFormulaCateCode"
              />
            </el-select>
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
          row-key="expansionFormulaCode"
          border
          style="width: 100%"
          @selection-change="handleSelect"
          @row-click="pushRow"
        >
          <el-table-column type="selection" reserve-selection width="35" />

          <el-table-column
            prop="expansionFormulaCode"
            label="编码"
            show-overflow-tooltip
            ><template #default="{ row }">
              <span
                class="text-blue-600 underline detail"
                @click="detailFormula(row)"
              >
                {{ row.expansionFormulaCode }}
              </span></template
            ></el-table-column
          >
          <el-table-column
            prop="expansionFormulaName"
            label="名称"
            show-overflow-tooltip
          />
          <el-table-column
            prop="expansionFormulaName"
            label="说明"
            show-overflow-tooltip
          />
          <el-table-column label="操作"
            ><template #default="{ row }">
              <span @click="edit(row)" class="btn">编辑</span></template
            ></el-table-column
          >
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
<script setup>
import { ExpansionFormulaWidgetAPI } from '@api/index'
import Pagination from '@qiyin/components/Pagination'
import { useHeight } from '@qiyin/hooks'
import {
  ref,
  reactive,
  defineProps,
  defineEmits,
  watchEffect,
  nextTick,
  watch
} from 'vue'
import { usePaginationSelect } from '@/hooks'
import FormulaWidgetCategoryAPI from '@/api/__generated__/FormulaWidgetCategory'
import { useRouter } from 'vue-router'
const dialogOpen = ref(false)
const { getCategoryList } = FormulaWidgetCategoryAPI
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  defaultCodes: {
    type: Array,
    default: []
  },
  rowData: {
    type: Object,
    default: {}
  }
})
const router = useRouter()
const loading = ref(false)
const total = ref(0)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  code: '',
  conditions: '',
  category: '',
  type: ''
})
const dataList = ref(null)
const tableData = ref([])
const tableRef = ref(null)
const cateList = ref([])
const emit = defineEmits(['close', 'saveExpansionFormula'])
const defaultCode = ref([])

watch(
  () => props.open,
  () => {
    if (props.rowData.formulaVOList) {
      nextTick(() => {
        tableRef.value.clearSelection()
        let arr = []
        props.rowData.formulaVOList.map((item) => {
          arr.push(item)
          tableRef.value.toggleRowSelection(item, true)
        })
        selection.value = arr
      })
    }
  },
  {
    immediate: true
  }
)
const { selection, handleSelect, setDefaultSelect, pushRow } =
  usePaginationSelect({
    tableRef,
    service: ExpansionFormulaWidgetAPI.getExpansionFormula,
    defaultCodes: defaultCode.value
  })

async function getList(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm
  }
  loading.value = true
  const res = await ExpansionFormulaWidgetAPI.expansionFormulaPage(body)

  tableData.value = res.data.records

  total.value = res.data.total

  loading.value = false
  return res
}
const getCateList = async () => {
  const { data } = await getCategoryList()
  cateList.value = data
  let obj = {
    cateName: '未分类',
    expansionFormulaCateCode: ''
  }
  cateList.value.unshift(obj)
}
getCateList()
function edit(val) {
  window.open(
    `/quotation/priceParameter/priceParameter/expansionFormula/expansionFormulaEdit?code=${val.expansionFormulaCode}`
  )
}
const detailFormula = (val) => {
  window.open(
    `/quotation/priceParameter/priceParameter/expansionFormula/expansionFormulaDetail?code=${val.expansionFormulaCode}`
  )
}

function add() {
  emit('saveExpansionFormula', selection.value)
}

function handleCloseTag(value) {
  selection.value = selection.value.filter(
    (i) => i.expansionFormulaCode !== value.expansionFormulaCode
  )
  const selectedRows = tableRef.value.getSelectionRows()
  const row = selectedRows.find(
    (i) => i.expansionFormulaCode === value.expansionFormulaCode
  )
  if (row) tableRef.value.toggleRowSelection(row, false)
}

function handleClosed() {
  selection.value = []

  emit('close')
}
const getTable = (val) => {
  getList({ page: 1 })
}
const set = () => {
  getList()
  // setDefaultSelect()
}
</script>
<style scoped lang="scss">
.el-select {
  width: 200px;
}
.el-input {
  width: 200px;
}
.btn {
  cursor: pointer;
  color: #165dff;
}
.detail {
  cursor: pointer;
}
</style>
