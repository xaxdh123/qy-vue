<template>
  <qyDialog
    :model-value="props.open"
    width="1400px"
    top="20px"
    :title="props.title"
    destroy-on-close
    draggable
    @opened="init"
    @cancel="handleClosed"
    @confirm="confirm"
  >
    <el-row justify="end">
      <div>
        <el-button size="default" :loading="loading" @click="copySelection"
          >复制</el-button
        >
        <el-button size="default" :loading="loading" @click="dialogFlag = true"
          >粘贴</el-button
        >
        <el-button type="primary" :loading="loading" @click="addTableData"
          >新增</el-button
        >
        <el-button
          :loading="loading"
          type="danger"
          @click="delList"
          :disabled="selection.length == 0"
          >批量删除</el-button
        >
      </div>
    </el-row>

    <!-- 完全复制 addStrategyTree 的 tab 结构 -->
    <el-tabs
      v-model="editableTabsValue"
      type="border-card"
      class="mt-3"
      addable
      @edit="handleTabsEdit"
      @tab-change="handleTabsChange"
    >
      <!-- 默认 tab -->
      <el-tab-pane label="默认" name="DEFAULT" :closable="false">
        <el-table
          v-loading="loading"
          ref="multipleTableRef"
          :data="tableData2"
          style="width: 100%"
          @selection-change="handleSelectionChange"
          :border="true"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column label="起始值" property="startNum">
            <template #default="{ row }">
              <div>
                <div v-if="!row.isEdit">{{ row.startNum }}</div>
                <el-input v-model="row.num1" type="number" v-else />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="截止值" property="endNum">
            <template #default="{ row }">
              <div>
                <div v-if="!row.isEdit">{{ row.endNum }}</div>
                <el-input type="number" v-model="row.num2" v-else />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="利润率(%)" property="resultValue">
            <template #default="{ row }">
              <div>
                <div v-if="!row.isEdit">{{ row.resultValue }}</div>
                <el-input type="number" v-model="row.num3" v-else />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="固定值" property="fixedNum">
            <template #default="{ row }">
              <div>
                <div v-if="!row.isEdit">{{ row.fixedNum }}</div>
                <el-input type="number" v-model="row.num4" v-else />
              </div>
            </template>
          </el-table-column>
          <el-table-column label="结果处理类型" property="dealTypeValueValue">
            <template #default="{ row }">
              <div>
                <div v-if="!row.isEdit">{{ row.typeName }}</div>
                <el-select
                  v-model="row.num5"
                  @change="(val) => changeType(val, row)"
                  v-else
                >
                  <el-option
                    v-for="item in typeList"
                    :key="item.globalKey"
                    :label="item.globalValue"
                    :value="item.globalKey"
                  />
                </el-select>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="{ row, $index }">
              <div v-if="!row.isEdit">
                <span
                  class="text-blue-500 cursor-pointer mr-2"
                  @click="editTable(row, $index)"
                  >编辑</span
                >
                <span
                  class="text-blue-500 cursor-pointer mr-2"
                  @click="copyTable(row, $index)"
                  >复制</span
                >
                <span
                  @click="del(row, $index)"
                  class="cursor-pointer mr-2 text-red-500"
                  >删除</span
                >
              </div>
              <div v-else>
                <span
                  @click="saveTable(row)"
                  class="cursor-pointer mr-2 text-blue-500"
                  >确定</span
                >
                <span
                  @click="cancel(row, $index)"
                  class="cursor-pointer mr-2 text-red-500"
                  >取消</span
                >
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- 工艺 tabs - 完全复制 addStrategyTree 的结构 -->
      <template v-if="editableTabs?.[0]?.craftProfitItemList">
        <el-tab-pane
          :label="item.title"
          :name="item.name"
          :closable="true"
          v-for="item in editableTabs?.[0]?.craftProfitItemList"
          :key="item.name"
        >
          <el-table
            ref="multipleTableRef"
            :data="tableData2"
            style="width: 100%"
            @selection-change="handleSelectionChange"
            :border="true"
          >
            <!-- 相同的表格列定义 -->
            <el-table-column type="selection" width="55" />
            <el-table-column label="起始值" property="startNum">
              <template #default="{ row }">
                <div>
                  <div v-if="!row.isEdit">{{ row.startNum }}</div>
                  <el-input v-model="row.num1" type="number" v-else />
                </div>
              </template>
            </el-table-column>
            <el-table-column label="截止值" property="endNum">
              <template #default="{ row }">
                <div>
                  <div v-if="!row.isEdit">{{ row.endNum }}</div>
                  <el-input type="number" v-model="row.num2" v-else />
                </div>
              </template>
            </el-table-column>
            <el-table-column label="利润率(%)" property="resultValue">
              <template #default="{ row }">
                <div>
                  <div v-if="!row.isEdit">{{ row.resultValue }}</div>
                  <el-input type="number" v-model="row.num3" v-else />
                </div>
              </template>
            </el-table-column>
            <el-table-column label="固定值" property="fixedNum">
              <template #default="{ row }">
                <div>
                  <div v-if="!row.isEdit">{{ row.fixedNum }}</div>
                  <el-input type="number" v-model="row.num4" v-else />
                </div>
              </template>
            </el-table-column>
            <el-table-column label="结果处理类型" property="dealTypeValueValue">
              <template #default="{ row }">
                <div>
                  <div v-if="!row.isEdit">{{ row.typeName }}</div>
                  <el-select
                    v-model="row.num5"
                    @change="(val) => changeType(val, row)"
                    v-else
                  >
                    <el-option
                      v-for="item in typeList"
                      :key="item.globalKey"
                      :label="item.globalValue"
                      :value="item.globalKey"
                    />
                  </el-select>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template #default="{ row, $index }">
                <div v-if="!row.isEdit">
                  <span
                    class="text-blue-500 cursor-pointer mr-2"
                    @click="editTable(row, $index)"
                    >编辑</span
                  >
                  <span
                    class="text-blue-500 cursor-pointer mr-2"
                    @click="copyTable(row, $index)"
                    >复制</span
                  >
                  <span
                    @click="del(row, $index)"
                    class="cursor-pointer mr-2 text-red-500"
                    >删除</span
                  >
                </div>
                <div v-else>
                  <span
                    @click="saveTable(row)"
                    class="cursor-pointer mr-2 text-blue-500"
                    >确定</span
                  >
                  <span
                    @click="cancel(row, $index)"
                    class="cursor-pointer mr-2 text-red-500"
                    >取消</span
                  >
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </template>
    </el-tabs>

    <!-- 粘贴对话框 -->
    <qyDialog
      v-model="dialogFlag"
      title="粘贴数据"
      destroy-on-close
      draggable
      width="750px"
      @cancel="dialogFlag = false"
      @confirm="setSelection(stickData)"
    >
      <div>
        <el-input type="textarea" v-model="stickData" :rows="8"></el-input>
      </div>
    </qyDialog>

    <!-- 选择工艺对话框 -->
    <selectCraft
      v-if="dialogFlag3"
      :open="dialogFlag3"
      @close="dialogFlag3 = false"
      @save="saveCraft"
    />

    <!-- 在现有的 tab 结构后面添加选择策略树的部分 -->
    <div class="flex justify-end mt-5" v-if="!props.typeFlag">
      <el-button type="primary" @click="followFlag = true"
        >选择策略树</el-button
      >
    </div>

    <!-- 策略树关联表格 -->
    <el-table
      ref="multipleTableRef"
      :data="association"
      style="width: 100%; margin-top: 20px"
      :border="true"
      v-if="!props.typeFlag"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="策略树编码" property="strategyTreeCode" />
      <el-table-column property="strategyTreeName" label="策略树名称" />
      <el-table-column label="操作">
        <template #default="{ row, $index }">
          <div v-if="!row.flag">
            <span
              @click="del2(row, $index)"
              class="cursor-pointer mr-2 text-red-500"
              >删除</span
            >
          </div>
        </template>
      </el-table-column>
    </el-table>

    <!-- 选择策略树对话框 -->
    <Follow
      v-if="followFlag"
      :open="followFlag"
      @saveFollow="saveFollow"
      @close="followFlag = false"
      :defaultCodes="association.map((i) => i.strategyTreeCode)"
    />
  </qyDialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import qyDialog from '@qiyin/components/qyDialog'
import { ElMessage } from 'element-plus'
import { useClipboard } from '@vueuse/core'
import GlobalAPI from '@/api/__generated__/Global'
import { AbstractStrategyTreeAPI } from '@/api/__generated__'
import to from 'await-to-js'
import selectCraft from '../../../commodity/profitForm/components/selectCraft.vue'
import Follow from '@/components/SelectStrategyTree'

const props = defineProps({
  open: { type: Boolean, default: false },
  data: { type: Array, default: [] },
  typeFlag: { type: Boolean, default: true },
  title: { type: String, default: '' }
})

const emit = defineEmits(['close', 'save'])

// 完全复制 addStrategyTree 的状态管理
const { copy } = useClipboard()
const tableData2 = ref([]) // 当前显示并编辑的利润项
const selection = ref([])
const dialogFlag = ref(false)
const dialogFlag3 = ref(false)
const stickData = ref('')
const loading = ref(false)
const typeList = ref([])
const followFlag = ref(false)
const association = ref([])

// 标签页相关 - 完全复制 addStrategyTree 的结构
const editableTabs = ref([]) // 储存所有 tab
const editableTabsValue = ref('DEFAULT') // 当前 tab type
const editableMenuValue = ref('DEFAULT') // 左侧 menu 当前项

// 完全复制 addStrategyTree 的工具函数
function formatProfitItem(item, typeListArr) {
  if (!item) return item

  item.code = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  item.resultValue = item.resultValue !== undefined ? item.resultValue / 100 : 0
  item.startNum = item.startNum !== undefined ? Number(item.startNum / 100) : 0
  item.endNum =
    item.endNum === 2147483647
      ? ''
      : item.endNum !== undefined
        ? item.endNum / 100
        : ''
  item.fixedNum = item.fixedNum !== undefined ? item.fixedNum / 100 : 0
  item.isEdit = false
  item.isCopy = false

  const tm = (typeListArr || []).find((i) => i.globalKey === item.dealTypeValue)
  if (tm) item.typeName = tm.globalValue

  return item
}

function getCurrentTab() {
  let tab = null
  if (editableTabsValue.value == 'DEFAULT') {
    tab = editableTabs.value.find((t) => t.type === editableTabsValue.value)
  } else {
    tab = editableTabs.value?.[0]?.craftProfitItemList?.find(
      (t) => t.name === editableTabsValue.value
    )
  }
  return tab
}

function bindActiveTableData() {
  const tab = getCurrentTab()

  if (!tab) {
    tableData2.value = []
    return
  }

  tab.profitItemList = Array.isArray(tab.profitItemList)
    ? tab.profitItemList
    : []
  tab.craftProfitItemList = Array.isArray(tab.craftProfitItemList)
    ? tab.craftProfitItemList
    : []

  const menuKey = String(editableMenuValue.value || 'DEFAULT')

  if (menuKey.toUpperCase() === 'DEFAULT') {
    tableData2.value = tab.profitItemList
  } else {
    tableData2.value = tab.craftProfitItemList
  }
}

// 完全复制 addStrategyTree 的事件处理
function handleTabsChange(val) {
  editableTabsValue.value = val
  editableMenuValue.value = val
  bindActiveTableData()
}

function handleTabsEdit(targetName, action) {
  if (action === 'add') {
    dialogFlag3.value = true
  } else if (action === 'remove') {
    delTab(targetName)
    delMenu(targetName, targetName)
  }
}

function delTab(targetName) {
  const idx = editableTabs.value.findIndex((t) => t.name === targetName)
  if (idx === -1) return

  const isCurrentActive = editableTabsValue.value === targetName
  editableTabs.value.splice(idx, 1)

  if (isCurrentActive) {
    const newActiveTab = editableTabs.value[idx - 1] || editableTabs.value[0]
    editableTabsValue.value = newActiveTab ? newActiveTab.type : 'DEFAULT'
    editableMenuValue.value = 'DEFAULT'
    bindActiveTableData()
  }
}

async function delMenu(tabName, menuName) {
  const tab = editableTabs.value?.[0]?.craftProfitItemList?.find(
    (t) => t.name === tabName
  )
  const idx = editableTabs.value?.[0]?.craftProfitItemList?.findIndex(
    (t) => t.name === tabName
  )
  if (!tab && idx === -1) return

  editableTabs.value[0].craftProfitItemList.splice(idx, 1)

  let newActive =
    editableTabs.value?.[0]?.craftProfitItemList[idx - 1] ||
    editableTabs.value?.[0]
  if (!newActive) {
    newActive = { name: 'DEFAULT' }
  }
  await nextTick()
  editableMenuValue.value = newActive.name
  editableTabsValue.value = newActive.name

  bindActiveTableData()
}

// 完全复制 addStrategyTree 的工艺管理
function saveCraft(val) {
  dialogFlag3.value = false
  if (!val || !val.length) return

  const effectCraftCode = val[0].effectCraftCode
  const effectCraftName = val[0].effectCraftName

  // 确保 editableTabs 有默认结构
  if (!editableTabs.value.length) {
    editableTabs.value = [
      {
        profitItemList: [],
        craftProfitItemList: [],
        type: 'DEFAULT',
        title: '默认',
        name: 'DEFAULT'
      }
    ]
  }

  // 获取当前激活的 tab
  const currentTab =
    editableTabs.value.find(
      (tab) =>
        tab.type === editableTabsValue.value ||
        tab.name === editableTabsValue.value
    ) || editableTabs.value[0]

  // 确保 craftProfitItemList 存在
  currentTab.craftProfitItemList = Array.isArray(currentTab.craftProfitItemList)
    ? currentTab.craftProfitItemList
    : []

  // 检查是否已存在相同工艺
  const existingCraft = currentTab.craftProfitItemList.find(
    (c) => c.craftCode === effectCraftCode
  )

  if (!existingCraft) {
    // 添加新工艺
    currentTab.craftProfitItemList.push({
      craftCode: effectCraftCode,
      craftName: effectCraftName,
      craftProfitItemList: [],
      title: effectCraftName,
      name: effectCraftCode
    })

    // 切换到新添加的工艺 tab
    editableTabsValue.value = effectCraftCode
    editableMenuValue.value = effectCraftCode

    // 绑定表格数据到新工艺
    const newCraft = currentTab.craftProfitItemList.find(
      (c) => c.craftCode === effectCraftCode
    )
    tableData2.value = newCraft.craftProfitItemList

    ElMessage.success('工艺添加成功')
  } else {
    ElMessage.error('已添加相同工艺')
  }
}

// 完全复制 addStrategyTree 的表格操作
const addTableData = () => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  if (tableData2.value && tableData2.value.length) {
    const last = tableData2.value[tableData2.value.length - 1]
    const obj = {
      startNum: last?.startNum ?? 0,
      num1: last?.startNum ?? 0,
      endNum: last?.endNum ?? 0,
      num2: last?.endNum ?? 0,
      resultValue: last?.resultValue ?? 0,
      num3: last?.resultValue ?? 0,
      fixedNum: last?.fixedNum ?? 0,
      num4: last?.fixedNum ?? 0,
      dealTypeValue:
        last?.dealTypeValue ??
        typeList.value?.[typeList.value.length - 1]?.globalKey ??
        'GC_PROFIT_KEEP',
      num5:
        last?.dealTypeValue ??
        typeList.value?.[typeList.value.length - 1]?.globalKey ??
        'GC_PROFIT_KEEP',
      typeName:
        last?.typeName ??
        typeList.value?.[typeList.value.length - 1]?.globalValue ??
        '保持不变',
      num6:
        last?.typeName ??
        typeList.value?.[typeList.value.length - 1]?.globalValue ??
        '保持不变',
      isCopy: false,
      isEdit: true,
      code: id
    }
    tableData2.value.push(obj)
  } else {
    const obj = {
      startNum: 0,
      num1: 0,
      endNum: 0,
      num2: 0,
      resultValue: 0,
      num3: 0,
      fixedNum: 0,
      num4: 0,
      dealTypeValue: 'GC_PROFIT_KEEP',
      num5: 'GC_PROFIT_KEEP',
      typeName: '保持不变',
      num6: '保持不变',
      isCopy: false,
      isEdit: true,
      code: id
    }
    tableData2.value.push(obj)
  }
}

const editTable = (val, i) => {
  val.isEdit = true
  val.isCopy = false
  val.num1 = val.startNum
  val.num2 = val.endNum
  val.num3 = val.resultValue
  val.num4 = val.fixedNum
  val.num5 = val.dealTypeValue
  val.num6 = val.typeName
}

const handleSelectionChange = (val) => {
  selection.value = val
}

function delList() {
  const tab = getCurrentTab()
  if (!tab || selection.value.length === 0) return

  if (editableMenuValue.value === 'DEFAULT') {
    tab.profitItemList = tab.profitItemList.filter(
      (item) => !selection.value.includes(item)
    )
  } else {
    tab.craftProfitItemList = tab.craftProfitItemList.filter(
      (item) => !selection.value.includes(item)
    )
  }

  selection.value = []
  bindActiveTableData()
  ElMessage.success('批量删除成功')
}

const cancel = (val, i) => {
  if (val.isEdit) {
    if (val.isCopy) {
      tableData2.value.splice(i, 1)
    } else {
      val.isEdit = false
      val.isCopy = false
    }
  } else {
    tableData2.value.splice(i, 1)
  }
}

const saveTable = (val) => {
  val.startNum = val.num1
  val.endNum = val.num2
  val.resultValue = val.num3
  val.fixedNum = val.num4
  val.dealTypeValue = val.num5
  val.typeName = val.num6
  val.isEdit = false
  val.isCopy = false
}

function del(row, index) {
  const tab = getCurrentTab()
  if (!tab) return

  if (editableMenuValue.value === 'DEFAULT') {
    tab.profitItemList.splice(index, 1)
  } else {
    tab.craftProfitItemList.splice(index, 1)
  }

  bindActiveTableData()
  ElMessage.success('删除成功')
}

const copyTable = (val, i) => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  const obj = JSON.parse(JSON.stringify(val))
  obj.code = id
  obj.isCopy = true
  obj.isEdit = true
  obj.num1 = obj.startNum
  obj.num2 = obj.endNum
  obj.num3 = obj.resultValue
  obj.num4 = obj.fixedNum
  obj.num5 = obj.dealTypeValue
  obj.num6 = obj.typeName
  delete obj.id
  tableData2.value.splice(i + 1, 0, obj)
}

function copySelection() {
  copy(JSON.stringify(tableData2.value))
  ElMessage.success('复制成功')
}

function setSelection(data) {
  try {
    if (typeof data === 'string') data = JSON.parse(data)
  } catch (e) {
    ElMessage.error(`粘贴错误: ${e.message}`)
    return
  }

  for (const item of data) {
    const index = tableData2.value.findIndex((i) => i.code === item.code)
    if (index === -1) tableData2.value.push(item)
  }
  dialogFlag.value = false
}

// 初始化 - 完全复制 addStrategyTree 的逻辑
const init = async () => {
  // 确保 editableTabs 有默认结构
  if (!editableTabs.value.length) {
    editableTabs.value = [
      {
        profitItemList: [],
        craftProfitItemList: [],
        type: 'DEFAULT',
        title: '默认',
        name: 'DEFAULT'
      }
    ]
  }

  if (props.typeFlag) {
    loading.value = true
    const [err, res] = await to(
      AbstractStrategyTreeAPI.getTreeProfit({
        treeCode: props.data.strategyTreeCode
      })
    )
    if (!err) {
      // 处理默认数据
      const defaultTab = {
        profitItemList: (res.data.profitItemList || []).map((item) =>
          formatProfitItem(item, typeList.value)
        ),
        craftProfitItemList: (res.data.craftProfitItemList || []).map(
          (craft) => ({
            ...craft,
            title: craft.craftName,
            name: craft.craftCode,
            craftProfitItemList: (craft.craftProfitItemList || []).map((item) =>
              formatProfitItem(item, typeList.value)
            )
          })
        ),
        type: 'DEFAULT',
        title: '默认',
        name: 'DEFAULT',
        profitSheetCode: res.data.profitSheetCode,
        profitSheetName: res.data.profitSheetName,
        profitTag: 'DEFAULT',
        profitTagName: '默认'
      }

      editableTabs.value = [defaultTab]
    }
    loading.value = false
  }

  // 设置默认值
  editableTabsValue.value = 'DEFAULT'
  editableMenuValue.value = 'DEFAULT'
  bindActiveTableData()
}

const handleClosed = () => {
  emit('close')
}

const saveFollow = (val) => {
  association.value = val
  followFlag.value = false
}

const del2 = (val, i) => {
  association.value = association.value.filter(
    (i) => i.strategyTreeCode !== val.strategyTreeCode
  )
}

// 修改 profit.vue 的 confirm 方法
const confirm = () => {
  const profitItems = []

  // 遍历所有 tab 的数据
  editableTabs.value.forEach((tab) => {
    // 处理顶层的 profitItemList
    if (tab.profitItemList?.length) {
      tab.profitItemList.forEach((pi) => {
        if (pi.isEdit) return // 跳过正在编辑的项
        profitItems.push({
          id: pi.id ?? null,
          profitFormCode: pi.profitFormCode ?? null,
          effectCraftCode: pi.effectCraftCode ?? null,
          startNum: (pi.startNum ?? 0) * 100,
          endNum: pi.endNum != null ? pi.endNum * 100 : 2147483647,
          resultValue: (pi.resultValue ?? 0) * 100,
          fixedNum: (pi.fixedNum ?? 0) * 100,
          dealType: pi.dealType ?? 0,
          dealTypeValue: pi.dealTypeValue ?? null
        })
      })
    }

    // 处理工艺的 craftProfitItemList
    const flattenCraftProfit = (craftList) => {
      craftList.forEach((craft) => {
        if (craft.craftProfitItemList?.length) {
          craft.craftProfitItemList.forEach((pi) => {
            if (pi.isEdit) return // 跳过正在编辑的项
            profitItems.push({
              id: null,
              profitFormCode: null,
              effectCraftCode: pi.effectCraftCode ?? craft.craftCode ?? null,
              startNum: (pi.startNum ?? 0) * 100,
              endNum: pi.endNum != null ? pi.endNum * 100 : 2147483647,
              resultValue: (pi.resultValue ?? 0) * 100,
              fixedNum: (pi.fixedNum ?? 0) * 100,
              dealType: pi.dealType ?? 0,
              dealTypeValue: pi.dealTypeValue ?? null
            })
          })
        }
        // 递归处理多层嵌套
        if (craft.craftProfitItemList?.length) {
          flattenCraftProfit(craft.craftProfitItemList)
        }
      })
    }

    if (tab.craftProfitItemList?.length) {
      flattenCraftProfit(tab.craftProfitItemList)
    }
  })
  // 返回符合接口要求的数据结构
  emit('save', {
    strategyTreeProfit: {
      profitSheetCode: null,
      profitTag: editableTabs.value[0]?.profitTag ?? '',
      profitTagName: editableTabs.value[0]?.profitTagName ?? '',
      profitQuoteTag: editableTabs.value[0]?.profitQuoteTag ?? '',
      profitItemList: profitItems
    },
    strategyTreeCodeList: props.typeFlag
      ? [props.data.strategyTreeCode]
      : association.value.map((item) => item.strategyTreeCode)
  })
}

// 监听器 - 完全复制 addStrategyTree
watch([() => editableTabsValue.value, () => editableMenuValue.value], () => {
  bindActiveTableData()
})

watch(
  () => editableTabs.value.length,
  () => {
    bindActiveTableData()
  }
)

watch(
  () => dialogFlag.value,
  () => {
    stickData.value = ''
  }
)

const changeType = (val, row) => {
  typeList.value.forEach((i) => {
    if (i.globalKey === val) {
      row.num6 = i.globalValue
    }
  })
}

const getTypeList = async () => {
  const res = await GlobalAPI.getGlobalList([16])
  typeList.value = res.data
}

getTypeList()
</script>

<style scoped lang="scss">
:deep(.el-dialog) {
  top: 15vh;
}
:deep(.el-tabs__content) {
  padding: 0px !important;
}
</style>
