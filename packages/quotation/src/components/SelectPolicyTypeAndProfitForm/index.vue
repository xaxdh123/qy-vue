<template>
  <el-dialog
    v-model="dialogVisible"
    title="添加策略"
    align-center
    width="90%"
    @close="handleDialogClose"
  >
    <el-row :gutter="20">
      <el-col :span="11">
        <div class="mb-3">
          <!-- 已选策略类型标签 -->
          <div class="min-h-[32px] flex flex-wrap gap-2 items-center">
            <span class="font-medium text-gray-700">已选策略类型:</span>

            <el-tag
              v-for="item in selectedPolicyTypes"
              :key="item.strategyTypeCode"
              closable
              type="primary"
              disable-transitions
              size="small"
              @close="removePolicyType(item)"
            >
              {{ item.strategyTypeName }}
            </el-tag>
            <span
              v-if="selectedPolicyTypes.length === 0"
              class="text-gray-400 text-sm"
            >
              暂无选择
            </span>
          </div>
        </div>

        <el-card shadow="never" class="border">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-medium">策略类型列表</span>
              <span class="text-sm text-gray-500">共{{ total }}条</span>
            </div>
          </template>
          <el-table
            ref="tableRef"
            v-loading="loading"
            :data="tableData"
            row-key="strategyTypeCode"
            border
            style="width: 100%"
            @selection-change="handlePolicyTypeSelect"
            @row-click="handlePolicyTypeRowClick"
            :row-class-name="getRowClass"
          >
            <el-table-column
              v-if="policyTypeMultiSelect"
              type="selection"
              reserve-selection
              width="35"
            />
            <el-table-column
              prop="strategyTypeCode"
              label="编码"
              show-overflow-tooltip
              align="center"
              width="120"
            />
            <el-table-column
              prop="strategyTypeName"
              label="策略类型"
              show-overflow-tooltip
              align="center"
            />
          </el-table>
          <div class="flex justify-center mt-3">
            <el-pagination
              background
              layout="prev, pager, next"
              :total="total"
              :page-size="queryForm.pageSize"
              :current-page="queryForm.page"
              @current-change="handlePolicyTypePageChange"
            />
          </div>
        </el-card>
      </el-col>

      <el-col :span="11">
        <div class="mb-3">
          <!-- 已选利润表单标签 -->
          <div class="min-h-[32px] flex flex-wrap gap-2 items-center">
            <span class="font-medium text-gray-700">已选利润表单:</span>

            <el-tag
              v-for="item in selectedProfitForms"
              :key="item.profitSheetCode"
              closable
              type="success"
              disable-transitions
              size="small"
              @close="removeProfitForm(item)"
            >
              {{ item.profitSheetName }}
            </el-tag>
            <span
              v-if="selectedProfitForms.length === 0"
              class="text-gray-400 text-sm"
            >
              暂无选择
            </span>
          </div>
        </div>

        <el-card shadow="never" class="border">
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-medium">利润表单列表</span>
              <span class="text-sm text-gray-500">共{{ total2 }}条</span>
            </div>
          </template>
          <div class="mb-2">
            <el-input
              v-model="queryForm2.conditions"
              style="width: 240px"
              placeholder="输入编码或名称查找"
              clearable
              @clear="getPolicyList"
              @keyup.enter="getPolicyList"
            />
            <el-button type="primary" class="ml-2" @click="getPolicyList"
              >查询</el-button
            >
          </div>
          <el-table
            ref="tableRef2"
            v-loading="loading"
            :data="tableData2"
            row-key="profitSheetCode"
            border
            style="width: 100%"
            @selection-change="handleProfitFormSelect"
            @row-click="handleProfitFormRowClick"
          >
            <el-table-column
              v-if="profitFormMultiSelect"
              type="selection"
              reserve-selection
              width="35"
            />
            <el-table-column
              prop="profitSheetCode"
              align="center"
              label="编码"
              show-overflow-tooltip
              width="120"
            >
              <template #default="{ row }">
                {{ row.profitSheetCode }}
                <!-- <span
                  class="text-blue-600 underline detail cursor-pointer hover:text-blue-800"
                  v-hasPermi="['quotation:profit:detail']"
                  @click.stop="details(row)"
                >
                </span> -->
              </template>
            </el-table-column>
            <el-table-column
              prop="profitSheetName"
              label="名称"
              show-overflow-tooltip
              align="center"
            />
            <el-table-column
              prop="profitSheetDescription"
              label="说明"
              show-overflow-tooltip
              align="center"
            />
          </el-table>
          <div class="flex justify-center mt-3">
            <el-pagination
              background
              layout="prev, pager, next"
              :total="total2"
              :page-size="queryForm2.pageSize"
              :current-page="queryForm2.page"
              @current-change="handleProfitFormPageChange"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <template #footer>
      <div class="dialog-footer flex justify-end gap-3">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm">
          确认选择 ({{
            selectedPolicyTypes.length + selectedProfitForms.length
          }})
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy'
import ProfitAPI from '@/api/__generated__/Profit'
import to from 'await-to-js'

import {
  ref,
  defineProps,
  defineEmits,
  reactive,
  nextTick,
  computed,
  watch
} from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  // 控制对话框显示状态
  visible: { type: Boolean, default: false },
  // 策略类型是否多选
  policyTypeMultiSelect: { type: Boolean, default: true },
  // 利润表单是否多选
  profitFormMultiSelect: { type: Boolean, default: true },
  // 默认选中的策略类型编码
  defaultPolicyTypeCodes: { type: Array, default: () => [] },
  // 默认选中的利润表单编码
  defaultProfitFormCodes: { type: Array, default: () => [] },
  // 已选择的策略类型（禁用用）
  selectTypes: { type: Array, default: () => [] }
})

const emit = defineEmits(['update:visible', 'confirm', 'cancel'])

// 计算属性：控制对话框显示
const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

const queryForm = reactive({
  page: 1,
  pageSize: 10,
  category: [],
  conditions: ''
})

const queryForm2 = reactive({
  page: 1,
  pageSize: 10,
  category: [],
  conditions: ''
})

const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)

const tableData2 = ref([])
const tableRef2 = ref(null)
const total2 = ref(0)
const loading2 = ref(false)

// 已选项目
const selectedPolicyTypes = ref([])
const selectedProfitForms = ref([])

// 监听对话框打开，初始化数据
watch(
  () => props.visible,
  async (newVal) => {
    if (newVal) {
      await initData()
    } else {
      clearSelections()
    }
  }
)

// 初始化数据
async function initData() {
  await Promise.all([getPolicyType(), getPolicyList()])
  await nextTick()
  setDefaultSelections()
}

// 设置默认选中项
function setDefaultSelections() {
  // 策略类型默认选中
  if (props.defaultPolicyTypeCodes?.length > 0) {
    const defaultPolicyTypes = tableData.value.filter((item) =>
      props.defaultPolicyTypeCodes?.includes(item.strategyTypeCode)
    )
    selectedPolicyTypes.value = defaultPolicyTypes
    defaultPolicyTypes.forEach((item) => {
      tableRef.value?.toggleRowSelection(item, true)
    })
  }

  // 利润表单默认选中
  if (props.defaultProfitFormCodes?.length > 0) {
    const defaultProfitForms = tableData2.value.filter((item) =>
      props.defaultProfitFormCodes?.includes(item.profitSheetCode)
    )
    selectedProfitForms.value = defaultProfitForms
    defaultProfitForms.forEach((item) => {
      tableRef2.value?.toggleRowSelection(item, true)
    })
  }
}

// 清空选择
function clearSelections() {
  selectedPolicyTypes.value = []
  selectedProfitForms.value = []
  tableRef.value?.clearSelection()
  tableRef2.value?.clearSelection()
}

// 判断某一行是否已被选中（禁用策略行）
const getRowClass = ({ row }) => {
  if (props.selectTypes?.length > 0) {
    return props.selectTypes.some((item) => item === row.strategyTypeCode)
      ? 'row-disabled'
      : ''
  }
  return ''
}

// 点击策略类型行
function handlePolicyTypeRowClick(row) {
  if (props.selectTypes?.some((item) => item === row.strategyTypeCode)) return

  if (props.policyTypeMultiSelect) {
    const isSelected = selectedPolicyTypes.value.some(
      (item) => item.strategyTypeCode === row.strategyTypeCode
    )
    tableRef.value?.toggleRowSelection(row, !isSelected)
  } else {
    tableRef.value?.clearSelection()
    tableRef.value?.toggleRowSelection(row, true)
  }
}

// 点击利润表单行
function handleProfitFormRowClick(row) {
  if (props.profitFormMultiSelect) {
    const isSelected = selectedProfitForms.value.some(
      (item) => item.profitSheetCode === row.profitSheetCode
    )
    tableRef2.value?.toggleRowSelection(row, !isSelected)
  } else {
    tableRef2.value?.clearSelection()
    tableRef2.value?.toggleRowSelection(row, true)
  }
}

// 选择策略类型
function handlePolicyTypeSelect(selection) {
  if (props.policyTypeMultiSelect) {
    selectedPolicyTypes.value = selection
  } else {
    selectedPolicyTypes.value = selection.length > 0 ? [selection.at(-1)] : []
  }
}

// 选择利润表单
function handleProfitFormSelect(selection) {
  if (props.profitFormMultiSelect) {
    selectedProfitForms.value = selection
  } else {
    selectedProfitForms.value = selection.length > 0 ? [selection.at(-1)] : []
  }
}

// 策略类型分页
async function handlePolicyTypePageChange(page) {
  queryForm.page = page
  await getPolicyType()
  await nextTick()
  restorePolicyTypeSelection()
}

// 利润表单分页
async function handleProfitFormPageChange(page) {
  queryForm2.page = page
  await getPolicyList()
  await nextTick()
  restoreProfitFormSelection()
}

// 恢复策略类型选择
function restorePolicyTypeSelection() {
  if (tableRef.value && selectedPolicyTypes.value.length > 0) {
    selectedPolicyTypes.value.forEach((selectedItem) => {
      const row = tableData.value.find(
        (item) => item.strategyTypeCode === selectedItem.strategyTypeCode
      )
      if (row) {
        tableRef.value.toggleRowSelection(row, true)
      }
    })
  }
}

// 恢复利润表单选择
function restoreProfitFormSelection() {
  if (tableRef2.value && selectedProfitForms.value.length > 0) {
    selectedProfitForms.value.forEach((selectedItem) => {
      const row = tableData2.value.find(
        (item) => item.profitSheetCode === selectedItem.profitSheetCode
      )
      if (row) {
        tableRef2.value.toggleRowSelection(row, true)
      }
    })
  }
}

// 移除策略类型
function removePolicyType(item) {
  const index = selectedPolicyTypes.value.findIndex(
    (selected) => selected.strategyTypeCode === item.strategyTypeCode
  )
  if (index > -1) {
    selectedPolicyTypes.value.splice(index, 1)
    tableRef.value?.toggleRowSelection(item, false)
  }
}

// 移除利润表单
function removeProfitForm(item) {
  const index = selectedProfitForms.value.findIndex(
    (selected) => selected.profitSheetCode === item.profitSheetCode
  )
  if (index > -1) {
    selectedProfitForms.value.splice(index, 1)
    tableRef2.value?.toggleRowSelection(item, false)
  }
}

// 详情
function details(row) {
  console.log('查看详情:', row)
}

// 确认
async function handleConfirm() {
  let profitFormData = null
  if (selectedProfitForms.value.length) {
    if (!selectedPolicyTypes.value.length) {
      ElMessage.error('未选择策略类型')
      return
    }
    const [err, res] = await to(
      ProfitAPI.getSheetDetails({
        code: selectedProfitForms.value[0].profitSheetCode
      })
    )
    if (!err) {
      profitFormData = [res.data]
    } else {
      return
    }
  }

  emit('confirm', {
    policyTypes: selectedPolicyTypes.value,
    profitForms: profitFormData
  })
  dialogVisible.value = false
}

// 取消
function handleCancel() {
  emit('cancel')
  dialogVisible.value = false
}

// 关闭
function handleDialogClose() {
  emit('cancel')
}

async function getPolicyType() {
  loading.value = true
  try {
    const res = await RoleStrategyAPI.getStrategyPage({ ...queryForm })
    tableData.value = res.data.records
    total.value = res.data.total
    return res
  } finally {
    loading.value = false
  }
}

async function getPolicyList() {
  loading2.value = true
  try {
    const res = await ProfitAPI.getSheetPage({ ...queryForm2 })
    tableData2.value = res.data.records
    total2.value = res.data.total
  } finally {
    loading2.value = false
  }
}
</script>

<style scoped>
/*
  说明：
  - Element Plus 把背景应用在 td 上，所以我们要选中 .el-table__row.row-disabled > td
  - 使用 ::v-deep 来穿透子组件（el-table 的内部 DOM 在子组件），确保样式生效
  - 使用 !important 来覆盖 element-plus 的默认样式
*/

/* 主禁用行样式：灰色背景 + 灰色文字 + 禁止鼠标手势 */
::v-deep .el-table__row.row-disabled > td {
  background-color: #f5f5f5 !important; /* 想红就改成 red */
  color: #c0c4cc !important;
  cursor: not-allowed !important;
}

/* 防止 hover 覆盖（当鼠标悬停时也保持禁用样式） */
::v-deep .el-table__row.row-disabled:hover > td {
  background-color: #f5f5f5 !important;
}

/* 禁掉复选框/单选控件交互（视觉及鼠标事件） */
::v-deep .el-table__row.row-disabled .el-checkbox__input,
::v-deep .el-table__row.row-disabled .el-radio__input {
  pointer-events: none !important;
  opacity: 0.6 !important;
}

/* 如果你想让单元格内部文字也灰掉（更彻底） */
::v-deep .el-table__row.row-disabled .el-table__cell {
  color: #c0c4cc !important;
}
</style>
