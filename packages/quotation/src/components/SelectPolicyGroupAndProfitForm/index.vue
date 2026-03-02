<template>
  <div>
    <el-dialog
      v-model="dialogVisible"
      title="关联策略组"
      align-center
      @close="handleDialogClose"
      width="1400px"
    >
      <el-row :gutter="20" class="mb-2">
        <el-col>
          <div>
            选择的利润表
            <el-tag> {{ props.profitFormData.profitSheetName }}</el-tag>
            <div class="mt-2">
              选择的策略组
              <template v-if="selectedPolicyGroup.length">
                <!-- 显示前25个策略组 -->
                <el-tag
                  v-for="(item, index) in selectedPolicyGroup.slice(0, 25)"
                  :key="item.strategyGroupCode + '_' + item.strategyTypeCode"
                  closable
                  type="primary"
                  class="mr-2 mb-1"
                  @close="removeSelectedGroup(item)"
                >
                  {{ item.strategyGroupName }} ({{ item.strategyTypeName }})
                </el-tag>

                <!-- 如果超过25个，显示剩余数量 -->
                <el-tag
                  v-if="selectedPolicyGroup.length > 25"
                  type="info"
                  class="mr-2 mb-1"
                >
                  +{{ selectedPolicyGroup.length - 25 }}
                </el-tag>
              </template>
              <span v-else class="text-gray-400">暂无选择</span>
            </div>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <!--部门数据-->
        <el-col :span="4" :xs="24">
          <div class="head-container">
            <el-input
              v-model="cateConditions"
              placeholder="输入关键词搜索"
              clearable
              prefix-icon="Search"
              style="margin-bottom: 10px"
            />
          </div>
          <div class="head-container max-h-[500px] overflow-y-auto">
            <el-tree
              ref="cateRef"
              :data="cate"
              v-loading="loading2"
              :props="{ label: 'cateName', children: 'children' }"
              :expand-on-click-node="false"
              node-key="strategyGroupCateCode"
              highlight-current
              show-checkbox
              default-expand-all
              @check="selectDept"
              @node-click="handleNodeClick"
            />
          </div>
        </el-col>

        <!-- 策略表 -->
        <el-col :span="20" :xs="24">
          <el-row class="mb-3">
            <el-input
              v-model="queryForm.conditions"
              placeholder="请输入编码/名称"
              clearable
              style="width: 240px"
              @keyup.enter="getPolicyList"
              @clear="getPolicyList"
            />
            <el-button
              class="ml-3"
              type="primary"
              icon="Search"
              @click="getPolicyList"
            >
              搜索
            </el-button>
            <el-select
              class="ml-2"
              v-model="selectStrategyType"
              clearable
              placeholder="选择策略类型"
              multiple
              filterable
              collapse-tags
              style="width: 160px"
              @clear="clearSelectStrategyType"
              @change="selectStrategyQuoteChange"
            >
              <el-option
                v-for="item in strategyType"
                :key="item.strategyTypeCode"
                :label="item.strategyTypeName"
                :value="item.strategyTypeCode"
              />
            </el-select>

            <el-select
              class="ml-2"
              v-model="selectStrategyQuoteType"
              clearable
              placeholder="报价方式"
              multiple
              filterable
              collapse-tags
              style="width: 160px"
              @change="selectStrategyQuoteTypeChange"
            >
              <el-option
                v-for="item in strategyQuoteType"
                :key="item.code"
                :label="item.name"
                :value="item.code"
              />
            </el-select>
          </el-row>

          <el-table
            ref="tableRef"
            v-loading="loading"
            :data="tableData"
            style="height: 500px"
            :row-key="
              (row) => row.strategyGroupCode + '-' + row.strategyTypeCode
            "
            border
            :span-method="spanMethod"
            @selection-change="handleSelectionChange"
          >
            <!-- @row-click="handleRowClick" -->
            <el-table-column
              type="selection"
              width="35"
              :selectable="selectable"
              reserve-selection
            />
            <el-table-column
              align="center"
              label="编码"
              prop="strategyGroupCode"
              property="strategyGroupCode"
              show-overflow-tooltip
            />
            <el-table-column
              align="center"
              label="名称"
              prop="strategyGroupName"
              property="strategyGroupName"
              show-overflow-tooltip
            />
            <el-table-column
              align="center"
              label="策略类型"
              prop="strategyTypeName"
              show-overflow-tooltip
              v-if="selectStrategyQuoteCols.length"
            />
            <!-- 四种报价方式 -->
            <el-table-column
              v-for="qt in selectStrategyQuoteTypeCols"
              :key="qt.code"
              :label="qt.name"
              align="center"
            >
              <template #default="{ row }">
                <div class="flex items-center gap-2">
                  <!-- <el-tag v-if="row[qt.code]?.profitSheetName">
                    {{ row[qt.code].profitSheetName }}
                  </el-tag>

                  <el-tag
                    v-if="row[qt.code]?.selectProfitSheetCode"
                    type="success"
                  >
                    {{ row[qt.code]?.selectProfitSheetName }}
                  </el-tag> -->
                  <!-- <el-checkbox-group
                    v-model="row[qt.code].selectProfitSheetCode"
                    style="
                      display: flex;
                      flex-direction: column;
                      align-items: start;
                    "
                    @change="checkChange(row, qt.code)"
                    size="small"
                  > -->
                  <el-checkbox-group
                    v-model="row[qt.code].selectProfitSheetName"
                    size="small"
                    style="
                      display: flex;
                      flex-direction: column;
                      align-items: start;
                    "
                    @change="(val) => checkChange(row, qt.code, val)"
                  >
                    <!-- 新利润表 -->
                    <el-checkbox
                      :label="row[qt.code].newProfitSheetName"
                      v-if="
                        row[qt.code].newProfitSheetCode !==
                        row[qt.code].profitSheetCode
                      "
                    >
                    </el-checkbox>

                    <!-- 原利润表 -->
                    <el-checkbox
                      :disabled="true"
                      v-if="row[qt.code].profitSheetCode"
                      :label="row[qt.code].profitSheetName"
                    >
                    </el-checkbox>
                  </el-checkbox-group>
                  <!-- </el-checkbox-group> -->
                  <!-- <el-select
                    v-model="row[qt.code].selectProfitSheetCode"
                    clearable
                    size="small"
                    placeholder="选择利润表"
                    style="width: 120px; margin: 0px"
                    @change="
                      (val) => handleProfitSheetChange(row, qt.code, val)
                    "
                  >
                    <el-option
                      v-for="item in row[qt.code].profitSheetList"
                      :key="item.profitSheetCode"
                      :label="item.profitSheetName"
                      :value="item.profitSheetCode"
                    />
                  </el-select> -->
                </div>
                <!-- <el-tag
                  v-if="row.newStrategyTreeCode"
                  :type="row[qt.code] ? 'success' : 'primary'"
                >
                  {{ row.newStrategyTreeCode.profitSheetName }}
                </el-tag> -->
              </template>
            </el-table-column>
          </el-table>
          <!-- <div class="flex justify-end mt-3">
            <el-pagination
              background
              :page-sizes="[10, 20, 50, 100, 200, 300, 400]"
              layout="sizes,prev, pager, next"
              :total="total"
              :page-size="queryForm.pageSize"
              :current-page="queryForm.page"
              @current-change="handlePolicyTypePageChange"
              @size-change="handlePolicyTypeSizeChange"
            />
          </div> -->
        </el-col>
      </el-row>

      <template #footer>
        <div class="dialog-footer flex justify-end gap-3">
          <el-button @click="handleCancel">取消</el-button>
          <el-button type="primary" @click="handleConfirm"> 提交 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy'
import ProfitAPI from '@/api/__generated__/Profit'
import to from 'await-to-js'
import ListTable from '@/components/ListTable'
import OrgCategoryAPI from '@/api/__generated__/OrgCategory'
import OrgAPI from '@/api/__generated__/Org'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'

import {
  ref,
  defineProps,
  defineEmits,
  reactive,
  nextTick,
  computed,
  watch,
  getCurrentInstance
} from 'vue'
import { ElMessage } from 'element-plus'

/**
 * 合并单元格逻辑：
 * - 策略组编码、策略组名称相同的行合并
 */
const spanMethod = ({ row, column, rowIndex, columnIndex }) => {
  if (
    column.property === 'strategyGroupCode' ||
    column.property === 'strategyGroupName'
  ) {
    // 找出相同编码的所有行
    const groupRows = tableData.value.filter(
      (item) => item.strategyGroupCode === row.strategyGroupCode
    )
    const groupSize = groupRows.length
    const firstIndex = tableData.value.findIndex(
      (item) => item.strategyGroupCode === row.strategyGroupCode
    )
    if (rowIndex === firstIndex) {
      return [groupSize, 1] // 合并 groupSize 行
    } else {
      return [0, 0] // 隐藏重复的单元格
    }
  }
}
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
  selectTypes: { type: Array, default: () => [] },
  // 利润表数据源
  profitFormData: {
    type: Object,
    default: () => {}
  }
})

const strategyQuoteType = ref([
  { code: 'firstStrategyTreeCode', name: '通用' },
  { code: 'collectStrategyTreeCode', name: '合拼' },
  { code: 'combStrategyTreeCode', name: '专版' },
  { code: 'proofStrategyTreeCode', name: '打样' }
])

const emit = defineEmits(['update:visible', 'confirm', 'cancel'])
const { getOrgList, delOrg } = OrgAPI
const {
  delStrategyCategory,
  getCategoryList,
  saveStrategyCategory,
  upStrategyCategory
} = OrgCategoryAPI

// 计算属性：控制对话框显示
const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

const queryForm = reactive({
  page: 1,
  pageSize: 9999,
  category: [],
  conditions: ''
})

const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const selectedDataMap = reactive(new Map())
const loading = ref(false)
const strategyType = ref([])
const cate = ref([])
const cateRef = ref(null)
const cateConditions = ref('')

/**
 * 树节点点击事件（点击选中/取消选中）
 */
const handleNodeClick = (node) => {
  if (!node) return

  // 收集当前节点及子节点 key
  const arr = [node.strategyGroupCateCode]
  if (node.children && node.children.length) {
    node.children.forEach((child) => arr.push(child.strategyGroupCateCode))
  }

  // 判断是否已全选，如果全选就取消，否则选中
  const allSelected = arr.every((k) => queryForm.category.includes(k))

  if (allSelected) {
    // 取消选中
    arr.forEach((k) => cateRef.value.setChecked(k, false, true))
    queryForm.category = queryForm.category.filter((k) => !arr.includes(k))
  } else {
    // 选中
    arr.forEach((k) => cateRef.value.setChecked(k, true, true))
    queryForm.category = Array.from(new Set([...queryForm.category, ...arr]))
  }
  getPolicyList()
}

/**
 * @description 当选择利润表时，更新编码和名称
 * @param {Object} row 当前行数据
 * @param {String} key 当前报价方式 (qt.code)
 * @param {String} val 选中的利润表编码
 */
// function handleProfitSheetChange(row, key, val) {
//   if (!row[key]) return
//   if (val == row[key].newProfitSheetCode) {
//     row[key].selectProfitSheetName = row[key].newProfitSheetName
//   } else {
//     row[key].selectProfitSheetName = selected.profitSheetName
//   }

//   // 更新全局 map
//   const rowKey = row.strategyGroupCode + '_' + row.strategyTypeCode
//   selectedDataMap.set(rowKey, JSON.parse(JSON.stringify(row)))
// }

function checkChange(row, key, val) {
  if (!row[key]) return
  // 如果勾选了新利润表
  if (val.includes(row[key].newProfitSheetName)) {
    row[key].selectProfitSheetCode = row[key].newProfitSheetCode
    row[key].selectProfitSheetName = [row[key].newProfitSheetName]
  } else {
    // 没选新利润表，回退成原利润表
    row[key].selectProfitSheetCode = row[key].profitSheetCode
    row[key].selectProfitSheetName = [row[key].profitSheetName]
  }

  // 更新全局 map
  const rowKey = row.strategyGroupCode + '_' + row.strategyTypeCode
  selectedDataMap.set(rowKey, JSON.parse(JSON.stringify(row)))
}

/**
 * @description 树节点勾选事件
 * @param {Array} checkedKeys 当前勾选节点 key 数组
 */
const selectDept = () => {
  const checkedKeys = cateRef.value.getCheckedKeys()
  queryForm.category = checkedKeys
  getPolicyList()
}

/**
 * @description 根据已选分类刷新策略组表格
 */

const loading2 = ref(false)

// 已选策略组（按组去重）
const selectedPolicyGroup = ref([])

const selectStrategyType = ref()
const selectStrategyQuoteType = ref()
const selectStrategyQuoteCols = ref([])
const selectStrategyQuoteTypeCols = ref([])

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

// 策略类型改变
const selectStrategyQuoteChange = async (val) => {
  if (!val || !val.length) {
    clearSelectStrategyType()
    return
  }

  // 设定需要显示的策略类型列
  selectStrategyQuoteCols.value = strategyType.value.filter((i) =>
    val.includes(i.strategyTypeCode)
  )

  // 先同步剪裁已选集合和缓存
  syncSelectedPolicyGroupWithTypes(val)

  // 清空表格已勾选（避免 reserve-selection 残留不属于当前类型的勾选）
  isRestoringSelection.value = true
  tableRef.value?.clearSelection()
  isRestoringSelection.value = false

  await getPolicyList()
  await nextTick()
  restorePolicyGroupSelection()
}

// 报价方式改变
const selectStrategyQuoteTypeChange = (val) => {
  if (!selectStrategyQuoteCols.value.length) {
    ElMessage.warning('请先选择策略类型')
    selectStrategyQuoteType.value = [] // 清空已选值
    return
  }
  selectStrategyQuoteTypeCols.value = strategyQuoteType.value.filter((i) =>
    val.includes(i.code)
  )

  const selections = tableRef.value.getSelectionRows() || []
  handleSelectionChange(selections)
  getPolicyList()
}

// 初始化数据
async function initData() {
  selectedPolicyGroup.value = []

  selectStrategyType.value = null
  selectStrategyQuoteType.value = null
  selectStrategyQuoteCols.value = []
  selectStrategyQuoteTypeCols.value = []
  selectedDataMap.clear()

  await getTypeList()
  await getPolicyType()
  await getPolicyList()
  await nextTick()
}

// 清空选择
function clearSelections() {
  selectedPolicyGroup.value = []
  tableRef.value?.clearSelection()
}

// 策略组报价类型
const getTypeList = async () => {
  const res = await RoleStrategyAPI.getStrategyPage({
    page: 1,
    pageSize: 10,
    code: '',
    conditions: '',
    category: [],
    type: '',
    required: ''
  })
  strategyType.value = res.data.records
}

async function handlePolicyTypePageChange(page) {
  queryForm.page = page
  await getPolicyList()
  await nextTick()
  restorePolicyGroupSelection()
}

async function handlePolicyTypeSizeChange(size) {
  queryForm.pageSize = size
  queryForm.page = 1
  await getPolicyList()
  await nextTick()
  restorePolicyGroupSelection()
}

// 行是否可选（如需限制可在此判断）
function selectable() {
  return true
}

// 点击行切换该行勾选
function handleRowClick(row) {
  const current = tableRef.value.getSelectionRows() || []
  const exists = current.some(
    (r) =>
      r.strategyGroupCode === row.strategyGroupCode &&
      r.strategyTypeCode === row.strategyTypeCode
  )
  tableRef.value.toggleRowSelection(row, !exists)
}

// 清空策略类型
function clearSelectStrategyType() {
  isRestoringSelection.value = true
  // 清空两个下拉的已选值与列
  selectStrategyType.value = []
  selectStrategyQuoteType.value = []
  selectStrategyQuoteCols.value = []
  selectStrategyQuoteTypeCols.value = []

  // 清空选中行与缓存
  selectedPolicyGroup.value = []
  selectedDataMap.clear()
  nextTick(() => {
    tableRef.value?.clearSelection()
    isRestoringSelection.value = false
  })

  // 刷新列表（回到未筛选的初始数据态）
  // getPolicyList()
}
const isRestoringSelection = ref(false)

// 按策略类型集合同步剪裁 selectedPolicyGroup 与 selectedDataMap
function syncSelectedPolicyGroupWithTypes(typeCodes) {
  const typeSet = new Set(typeCodes || [])
  // 1) 过滤标签区已选
  selectedPolicyGroup.value = selectedPolicyGroup.value.filter((g) =>
    typeSet.has(g.strategyTypeCode)
  )
  // 2) 剪裁缓存的行数据
  Array.from(selectedDataMap.keys()).forEach((key) => {
    const item = selectedDataMap.get(key)
    if (!typeSet.has(item?.strategyTypeCode)) {
      selectedDataMap.delete(key)
    }
  })
}

// 选中表格行
function handleSelectionChange(selection) {
  if (isRestoringSelection.value) return

  // 未选择策略类型时，提示并撤销勾选（避免二次触发）
  if (!selectStrategyQuoteCols?.value?.length) {
    isRestoringSelection.value = true
    nextTick(() => {
      tableRef.value?.clearSelection()
      isRestoringSelection.value = false
      ElMessage.warning('请选择策略类型')
    })
    return
  }

  const map = new Map()
  const selectedKeys = selection.map(
    (r) => r.strategyGroupCode + '_' + r.strategyTypeCode
  )

  // 更新已选策略组标签
  selection.forEach((r) => {
    const key = r.strategyGroupCode + '_' + r.strategyTypeCode
    // selectedDataMap.set(key, JSON.parse(JSON.stringify(r))) // 保存选择
    if (!map.has(key)) {
      map.set(key, {
        strategyGroupCode: r.strategyGroupCode,
        strategyGroupName: r.strategyGroupName,
        strategyTypeCode: r.strategyTypeCode,
        strategyTypeName: r.strategyTypeName
      })
    }
  })
  selectedPolicyGroup.value = Array.from(map.values())

  // 同步当前页 tableData 选中状态
  tableData.value.forEach((row) => {
    const key = row.strategyGroupCode + '_' + row.strategyTypeCode
    selectStrategyQuoteTypeCols.value.map((qt) => {
      if (selectedKeys.includes(key)) {
        row[qt.code].selectProfitSheetCode = row[qt.code].newProfitSheetCode
        row[qt.code].selectProfitSheetName = [row[qt.code].newProfitSheetName]
      } else {
        if (
          row[qt.code].selectProfitSheetCode == row[qt.code].profitSheetCode
        ) {
          return
        }
        row[qt.code].selectProfitSheetCode = row[qt.code].profitSheetCode
        row[qt.code].selectProfitSheetName = [row[qt.code].profitSheetName]
      }
    })
    selectedDataMap.set(key, JSON.parse(JSON.stringify(row)))
  })
}
// 恢复选中的策略组（按组码恢复当前页）
function restorePolicyGroupSelection() {
  if (!tableRef.value || !selectedPolicyGroup.value.length) return
  const groupCodes = new Set(
    selectedPolicyGroup.value.map(
      (g) => g.strategyGroupCode + '_' + g.strategyTypeCode
    )
  )
  tableData.value.forEach((row) => {
    const key = row.strategyGroupCode + '_' + row.strategyTypeCode
    if (groupCodes.has(key)) {
      tableRef.value.toggleRowSelection(row, true)
    }
  })
}

/**
 * 删除已选策略组（点击标签关闭时触发）
 * @param {Object} item - 被删除的策略组对象
 */
function removeSelectedGroup(item) {
  if (!item || !tableRef.value) return

  // 拼接全局唯一 key
  const key = item.strategyGroupCode + '_' + item.strategyTypeCode

  // 从已选列表里移除
  selectedPolicyGroup.value = selectedPolicyGroup.value.filter(
    (g) => g.strategyGroupCode + '_' + g.strategyTypeCode !== key
  )

  // 从缓存里移除
  if (selectedDataMap.has(key)) {
    selectedDataMap.delete(key)
  }

  // 取消表格选中状态
  tableData.value.forEach((row) => {
    const rowKey = row.strategyGroupCode + '_' + row.strategyTypeCode
    if (rowKey === key) {
      tableRef.value.toggleRowSelection(row, false)
    }
  })
}

// 确认
async function handleConfirm() {
  const body = buildRequestBody()
  const [err, res] = await to(ProfitAPI.batchRelOrg(body.profitOrgRelDTOs))
  if (!err) {
    ElMessage.success('绑定成功')
    emit('cancel')
    dialogVisible.value = false
  } else {
    console.log(err)
  }
}

// 取消
function handleCancel() {
  emit('cancel')
  dialogVisible.value = false
}

// 关闭
function handleDialogClose() {
  emit('cancel')
  dialogVisible.value = false
}

// 策略分类
async function getPolicyType() {
  loading2.value = true
  try {
    const res = await OrgCategoryAPI.getCategoryList()
    const tree = arrayToTree(res.data, 'strategyGroupCateCode')
    addPropertyToTree(tree, 'cateName', 'strategyGroupCateCode')
    let obj = [
      {
        cateName: '所有分类',
        isDel: 0,
        parentCateCode: null,
        sortNo: 1,
        strategyGroupCateCode: null,
        children: tree
      }
    ]
    cate.value = obj
  } finally {
    loading2.value = false
  }
}

// 策略组列表
async function getPolicyList() {
  loading.value = true
  try {
    const [err, res] = await to(OrgAPI.getOrgSheetList({ ...queryForm }))
    if (!err) {
      const data = res.data.records
      let result = buildStrategyTable(
        data,
        strategyType.value,
        strategyQuoteType.value
      )
      // 筛选策略类型
      if (selectStrategyQuoteCols.value.length) {
        const typeCodes = selectStrategyQuoteCols.value.map(
          (i) => i.strategyTypeCode
        )
        result = result.filter((r) => typeCodes.includes(r.strategyTypeCode))
      } else if (strategyType.value.length) {
        result = result.filter(
          (r) => r.strategyTypeCode == strategyType.value[0].strategyTypeCode
        )
      }

      // 合并已选择数据
      result = result.map((row) => {
        const key = row.strategyGroupCode + '_' + row.strategyTypeCode
        if (selectedDataMap.has(key)) {
          return JSON.parse(JSON.stringify(selectedDataMap.get(key)))
        } else {
          return row
        }
      })

      tableData.value = result
      total.value = res.data.total

      // 恢复 table 勾选状态
      nextTick(() => {
        restorePolicyGroupSelection()
      })
    }
  } finally {
    loading.value = false
  }
}

/**
 * 将策略组数组转成表格数据
 * @param {Array} strategyGroups 策略组数组
 * @param {Array} strategyType 策略类型数组（所有可能的报价类型）
 * @param {Array} strategyQuoteType 报价方式数组（通用、合拼、专版、打样）
 * @returns {Array} 格式化后的表格数据
 */
function buildStrategyTable(strategyGroups, strategyType, strategyQuoteType) {
  const result = []

  strategyGroups.forEach((group) => {
    const relList = group.orgSheetLinkRelList || []

    strategyType.forEach((st) => {
      // 初始化一行
      const row = {
        strategyGroupCode: group.strategyGroupCode,
        strategyGroupName: group.strategyGroupName,
        strategyGroupCateCode: group.strategyGroupCateCode,
        cateName: group.cateName,
        strategyTypeCode: st.strategyTypeCode,
        strategyTypeName: st.strategyTypeName
      }

      // 初始化所有报价方式为 null
      strategyQuoteType.forEach((qt) => {
        row[qt.code] = {
          profitSheetCode: null,
          profitSheetName: null,
          profitQuoteTag: qt.code,
          newProfitSheetCode: props.profitFormData.profitSheetCode,
          newProfitSheetName: props.profitFormData.profitSheetName,
          selectProfitSheetCode: null,
          selectProfitSheetName: []
        }
      })

      // 筛选对应 profitTag 的数据
      const matched = relList.filter(
        (item) => item.profitTag === st.strategyTypeCode
      )

      matched.forEach((m) => {
        row[m.profitQuoteTag] = {
          profitSheetCode: m.profitSheetCode,
          profitSheetName: m.profitSheetName,
          profitQuoteTag: m.profitQuoteTag,
          newProfitSheetCode: props.profitFormData.profitSheetCode,
          newProfitSheetName: props.profitFormData.profitSheetName,
          selectProfitSheetCode: m.profitSheetCode,
          selectProfitSheetName: [m.profitSheetName]
        }
      })
      result.push(row)
    })
  })

  return result
}

// 点击提交时调用
const buildRequestBody = () => {
  if (!selectStrategyQuoteCols.value.length) {
    ElMessage.error('未选择策略类型')
    return
  }

  if (!selectStrategyQuoteTypeCols.value.length) {
    ElMessage.error('未选择报价方式')
    return
  }

  // 当前页被选中的行
  const selectedRows = tableRef.value.getSelectionRows() || []

  if (!selectedRows.length) {
    ElMessage.error('未选择需要提交的内容')
    return
  }
  // 用 selectedDataMap 拿最新数据
  const grouped = {}

  selectedRows.forEach((row) => {
    const key = row.strategyGroupCode + '_' + row.strategyTypeCode
    const fullRow = selectedDataMap.get(key) || row // 优先取 selectedDataMap 的最新值
    const orgCode = fullRow.strategyGroupCode

    if (!grouped[orgCode]) grouped[orgCode] = []
    const selectStrategyQuoteTypeList = selectStrategyQuoteTypeCols.value.map(
      (item) => item.code
    )
    selectStrategyQuoteTypeList.forEach((key) => {
      const rel = row[key]
      if (rel && Array.isArray(rel.selectProfitSheetName)) {
        rel.selectProfitSheetName.forEach((name) => {
          let code = null

          // 根据选中的 name 找到对应的 code
          if (name === rel.profitSheetName) {
            code = rel.profitSheetCode
          } else if (name === rel.newProfitSheetName) {
            code = rel.newProfitSheetCode
          }
          if (code) {
            grouped[orgCode].push({
              profitSheetCode: code,
              profitSheetName: name,
              profitTag: row.strategyTypeCode,
              profitTagName: row.strategyTypeName,
              profitQuoteTag: rel.profitQuoteTag
            })
          }
        })
      }
    })
  })
  return {
    profitOrgRelDTOs: Object.keys(grouped).map((orgCode) => ({
      orgCode,
      orgSheetLinkRelList: grouped[orgCode]
    }))
  }
}
</script>
<style lang="scss" scoped>
:deep(.el-select__selection) {
  display: flex;
  flex-wrap: nowrap;
}
</style>
