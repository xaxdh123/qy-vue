<template>
  <div class="app-container" v-loading="load">
    <el-row
      justify="space-between"
      style="width: 80%; margin: 0 auto; margin-bottom: 30px"
      ><el-col :span="8">
        <div>
          <router-link
            to="/formulaStrategy/policyGroup/strategyTree/strategyTreeList"
            style="display: flex; flex-wrap: nowrap"
            class="hover:text-blue-500 transition-colors ml-2"
          >
            <el-icon :size="24">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === 'AddStrategyTree'
                  ? '新增策略树'
                  : route.name === 'DetailStrategyTree'
                  ? '策略树详情'
                  : '编辑策略树'
              }}
            </h2>
          </router-link>
        </div> </el-col
      ><el-col :span="8">
        <el-button
          type="primary"
          plain
          @click="openProduct"
          :disabled="onlyready"
          ><span v-if="tableData.length == 0">请选择产品</span
          ><span :disabled="onlyready" @click="openProduct" v-else>{{
            tableData[0].finishedProductName
          }}</span></el-button
        >
        <el-button
          @click="bufferMemory"
          type="primary"
          plain
          :disabled="onlyready"
          >刷新缓存</el-button
        ></el-col
      ></el-row
    >
    <el-form
      ref="formRef"
      :label-width="100"
      :rules="rules"
      :model="strategyTree"
      style="width: 80%; margin: 0 auto"
    >
      <el-row>
        <el-col :span="10">
          <el-form-item label="名称" prop="strategyTreeName">
            <el-input
              ref="formRefName"
              v-model="strategyTree.strategyTreeName"
              :disabled="onlyready"
              autofocus
              maxlength="28"
              show-word-limit
              @input="capitalize"
            />
          </el-form-item>
          <el-form-item label="分类" prop="strategyTreeCateCode">
            <el-tree-select
              v-model="strategyTree.strategyTreeCateCode"
              class="w-full"
              :data="cateList"
              clearable
              placeholder="请选择分类"
              check-strictly
              :disabled="onlyready"
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="最大印数" prop="maxPrintNum">
            <el-input
              v-model="strategyTree.maxPrintNum"
              :disabled="onlyready"
            />
          </el-form-item>
          <el-form-item label="加工类型" prop="arrangeTypeCode">
            <el-select
              v-model="strategyTree.arrangeTypeCode"
              clearable
              @clear="strategyTree.arrangeTypeCode = ''"
              placeholder="请选择类型"
            >
              <el-option
                v-for="item in arrangeTypeList"
                :key="item.code"
                :label="item.name"
                :value="item.code"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="价格类型" prop="strategyTypesetType">
            <el-select
              v-model="strategyTree.strategyTypesetType"
              clearable
              @clear="strategyTree.strategyTypesetType = ''"
              placeholder="请选择类型"
            >
              <el-option
                v-for="item in priceTypeList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="2"></el-col>
        <el-col :span="10">
          <el-form-item label="编码" prop="strategyTreeCode">
            <el-input
              v-model="strategyTree.strategyTreeCode"
              :disabled="onlyCode"
              placeholder="输入名称后自动填充"
              maxlength="28"
              show-word-limit
            >
              <template #prepend> SR- </template>
            </el-input>
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="strategyTree.sortNo" :disabled="onlyready" />
          </el-form-item>
          <el-form-item label="说明" prop="strategyTreeDescription">
            <el-input
              v-model="strategyTree.strategyTreeDescription"
              :disabled="onlyready"
              type="textarea"
            />
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group
              v-model="strategyTree.curStatus"
              :disabled="onlyready"
            >
              <el-radio :label="0"> 启用 </el-radio>
              <el-radio :label="-1"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <!-- 策略树 -->
    <!-- <el-row class="mt-3">
      <el-col :span="3"></el-col>
      <el-col :span="17">
        <el-row justify="end">
          <div>
            <el-button
              size="default"
              @click="copySelection"
              :disabled="onlyready"
              >复制</el-button
            >
            <el-button
              size="default"
              @click="dialogFlag = true"
              :disabled="onlyready"
              >粘贴</el-button
            >

            <el-button
              type="primary"
              @click="addTableData"
              :disabled="onlyready"
              >新增</el-button
            >
            <el-button
              type="danger"
              @click="delList"
              :disabled="onlyready || selection.length == 0"
              >批量删除</el-button
            >
          </div>
        </el-row>
        <el-tabs
          v-model="editableTabsValue"
          type="border-card"
          class="mt-3"
          addable
          @edit="handleTabsEdit"
          @tab-change="handleTabsChange"
        >
          <el-tab-pane label="默认" name="DEFAULT" :closable="false">
            <el-table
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
              <el-table-column
                label="结果处理类型"
                property="dealTypeValueValue"
              >
                <template #default="{ row }">
                  <div>
                    <div v-if="!row.isEdit">{{ row.typeName }}</div>

                    <el-select
                      v-model="row.num5"
                      @change="
                        (val) => {
                          changeType(val, row)
                        }
                      "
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
                    ><span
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
                    ><span
                      @click="cancel(row, $index)"
                      class="cursor-pointer mr-2 text-red-500"
                      >取消</span
                    >
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>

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
                <el-table-column
                  label="结果处理类型"
                  property="dealTypeValueValue"
                >
                  <template #default="{ row }">
                    <div>
                      <div v-if="!row.isEdit">{{ row.typeName }}</div>

                      <el-select
                        v-model="row.num5"
                        @change="
                          (val) => {
                            changeType(val, row)
                          }
                        "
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
                      ><span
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
                      ><span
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
      </el-col>
      <el-col :span="4"></el-col>
    </el-row> -->

    <el-row class="mt-5">
      <el-col :span="3"></el-col>
      <el-col :span="17">
        <ProductFormula
          v-if="tableData.length"
          ref="productData"
          :isStrategyTree="true"
          :isEdit="onlyready"
          :defaultData="tableData[0]"
          :treeCode="'SR-' + strategyTree.strategyTreeCode"
          permission="quotation:strategyTree:"
        ></ProductFormula
      ></el-col>
    </el-row>
    <div style="margin-top: 180px" v-if="route.name == 'DetailStrategyTree'">
      <Log :code="route.query.code" :isGet="num"></Log>
    </div>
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
        <el-input type="textarea" v-model="stickData" :rows="8"> </el-input>
      </div>
    </qyDialog>
    <SaveData
      v-if="loadSetupDialog"
      :open="loadSetupDialog"
      @close="loadSetupDialog = false"
      name="strategyTree"
      @getData="loadSetup"
    ></SaveData>
    <SelectRadioProduct
      v-if="productFlag"
      :open="productFlag"
      :defaultCodes="tableData.map((i) => i.finishedProductCode)"
      @close="productFlag = false"
      @save="saveProduct"
    ></SelectRadioProduct>
    <selectCraft
      v-if="dialogFlag3"
      :open="dialogFlag3"
      @close="dialogFlag3 = false"
      @save="saveCraft"
    ></selectCraft>
    <SelectPolicyTypeAndProfitForm
      v-model:visible="SelectPolicyTypeAndProfitFormFlag"
      :policy-type-multi-select="false"
      :profit-form-multi-select="false"
      :select-types="selectProfitTags"
      :default-policy-type-codes="null"
      :default-profit-form-codes="null"
      @confirm="handleConfirm"
      @cancel="() => (SelectPolicyTypeAndProfitFormFlag = false)"
    />
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import qyDialog from '@qiyin/components/qyDialog'
import AbstractStrategyTreeAPI from '@/api/__generated__/AbstractStrategyTree'
import GlobalAPI from '@/api/__generated__/Global'
import { useClipboard } from '@vueuse/core'
import SaveData from '@/components/saveData/index.vue'
import SelectPolicyTypeAndProfitForm from '@/components/SelectPolicyTypeAndProfitForm'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import TreeCategoryAPI from '@/api/__generated__/TreeCategory'
import selectProfit from '@/components/selectProfit'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import ProductFormula from '@/components/ProductFormula/index.vue'
import SelectRadioProduct from '@/components/selectRadioProduct'
import Log from '@/components/Log'
import selectCraft from '../../commodity/profitForm/components/selectCraft.vue'
import { useRouter, useRoute } from 'vue-router'
import { customPinyin, pinyin } from 'pinyin-pro'
import { ElMessage, ElButton } from 'element-plus'
import { useBottomBar, usePinyin } from '@qiyin/hooks'
import ProductAPI from '@/api/__generated__/Product'
import afterSubmit from '@/hooks/afterSubmit'
import { CircleClose } from '@element-plus/icons-vue'

const useSubmit = afterSubmit()
const { getCategoryList } = TreeCategoryAPI
const { saveStrategyTree, getStrategyTree, upStrategyTree } =
  AbstractStrategyTreeAPI
const { getProductTemplateTree } = ProductAPI
const { copy } = useClipboard()

/* ========== 业务态数据 ========== */
const strategyTree = reactive({
  strategyTreeCode: '',
  strategyTreeName: '',
  strategyTreeCateCode: '',
  strategyTreeDescription: '',
  curStatus: 0,
  sortNo: 0,
  isDel: 0,
  updateVersion: 0,
  strategyTreeResultMul: 1,
  strategyTypesetType: 0,
  saleFinishedProductDetailsVo: {},
  maxPrintNum: 0,
  arrangeTypeCode: ''
})

const editData = ref(false)
const route = useRoute()
const router = useRouter()
const load = ref(false)
const num = ref(0)
const productFlag = ref(false)
const productData = ref(null)
const onlyCode = ref(false)
const submitLoading = ref(false)
const dialogFlag = ref(false)
const stickData = ref('')

/* 表格和 UI 状态 */
const tableData = ref([]) // 产品数据
const tableRef = ref(null)
const tableData2 = ref([]) // 当前显示并编辑的利润项（引用 editableTabs 中对应数组）
const multipleTableRef = ref(null)
const selection = ref([])
const loadSetupDialog = ref(false)

/* 列表 / 下拉数据 */
const cateList = ref([])
const profitList = ref([])
const arrangeTypeList = ref([])
const priceTypeList = ref([
  {
    label: '单版最优',
    value: 0
  },
  {
    label: '共板最优',
    value: 1
  }
])
const typeList = ref([])

/* 标签页（editableTabs）相关 */
const editableTabs = ref([]) // 储存所有 tab（每个 tab 含 profitItemList / craftProfitItemList）
const editableTabsValue = ref('DEFAULT') // 当前 tab type
const editableMenuValue = ref('DEFAULT') // 左侧 menu 当前项（'DEFAULT' 或 craft.name）
const selectProfitTags = ref([]) // 已选 profit 标签（你用来标记哪些已加入过）
const menuRef = ref(null)

/* 已选项（对话框） */
const selectedPolicyTypes = ref([])
const selectedProfitForms = ref([])

/* 其他控制项 */
const dialogFlag3 = ref(false)
const onlyready = computed(() => {
  return route.name == 'DetailStrategyTree'
})

const formRef = ref(null)
const SelectPolicyTypeAndProfitFormFlag = ref(false)

onMounted(async () => {
  if (route.query.cate) {
    strategyTree.strategyTreeCateCode = route.query.cate
  }
  if (route.name == 'DetailStrategyTree' || route.name == 'EditStrategyTree') {
    onlyCode.value = true
  }
  if (route.query.code) {
    editData.value = true
    getEditData()
  } else {
    if (localStorage.getItem('strategyTree')) {
      loadSetupDialog.value = true
    }
    getEditData()
  }

  await getArrangeTypeList()
  await getTypeList()
  await getTreeCateList()
})

onActivated(() => {
  if (isCopyValue.value != route.query.code) {
    isCopyValue.value = route.query.code
    getEditData()
    getTreeCateList()
  } else {
    if (isSubmit.value) {
      getEditData()
      getTreeCateList()
    }
  }
})

/* ================== 工具函数 ================== */

/**
 * formatProfitItem - 处理单个利润项（就地修改并返回）
 * @param {Object} item - 单个利润项对象（会被修改并返回）
 * @param {Array} typeListArr - 类型列表，用于匹配 typeName
 * @returns {Object} 返回同一个 item（方便链式使用）
 */
function formatProfitItem(item, typeListArr) {
  // 保证字段存在，避免 undefined 报错
  if (!item) return item

  // 生成 code（唯一）
  item.code = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)

  // 数值换算（后端以 100 为单位）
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

  // 匹配 typeName（如果能找到）
  const tm = (typeListArr || []).find((i) => i.globalKey === item.dealTypeValue)
  if (tm) item.typeName = tm.globalValue

  return item
}

/**
 * getCurrentTab - 返回当前选中的 tab 对象（如果不存在返回 undefined）
 * @returns {Object|undefined}
 */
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

/**
 * bindActiveTableData - 核心：把 tableData2 指向当前 tab/menu 下的数组引用
 *
 * 规则：
 * - menu === 'DEFAULT' -> 指向 tab.profitItemList（确保为数组）
 * - menu !== 'DEFAULT' -> 在 tab.craftProfitItemList 中 find 对应 craft（按 name 或 craftCode），
 *   如果找到则指向 craft.craftProfitItemList（确保为数组），否则指向空数组 []
 *
 * 这样操作后对 tableData2 的 push / splice / 修改都会直接反映到 editableTabs 里（因为是同一引用）。
 */
function bindActiveTableData() {
  const tab = getCurrentTab()

  if (!tab) {
    tableData2.value = []
    return
  }

  // 确保基础字段存在且为数组
  tab.profitItemList = Array.isArray(tab.profitItemList)
    ? tab.profitItemList
    : []
  tab.craftProfitItemList = Array.isArray(tab.craftProfitItemList)
    ? tab.craftProfitItemList
    : []

  const menuKey = String(editableMenuValue.value || 'DEFAULT')

  if (menuKey.toUpperCase() === 'DEFAULT') {
    // 直接引用 profitItemList
    tableData2.value = tab.profitItemList
  } else {
    tableData2.value = tab.craftProfitItemList
  }
}

/* ================== 事件处理（和 template 绑定） ================== */

/**
 * handleTabsChange - tab 切换
 * @param {String} val - 新的 tab.type（你模板里 :name=item.name）
 */
function handleTabsChange(val) {
  // 更新当前 tab 类型并把左侧 menu 置为 DEFAULT
  editableTabsValue.value = val
  editableMenuValue.value = val
  // 重新绑定 tableData2 的引用
  bindActiveTableData()
}

/**
 * handleTabsInsideChange - 左侧 menu 切换（el-menu 的 select 回调）
 * @param {String} val - menu 的 index（'DEFAULT' 或 craftCode/name）
 */
function handleTabsInsideChange(val) {
  editableMenuValue.value = val
  bindActiveTableData()
}

/**
 * 删除当前 Tab
 */
function delTab(targetName) {
  const idx = editableTabs.value.findIndex((t) => t.name === targetName)
  const idx2 = selectProfitTags.value.findIndex((t) => t === targetName)

  if (idx === -1 && idx2 === -1) return

  const isCurrentActive = editableTabsValue.value === targetName
  editableTabs.value.splice(idx, 1)
  selectProfitTags.value.splice(idx2, 1)

  // 如果删的是当前激活 tab，需要切换到前一个或下一个
  if (isCurrentActive) {
    const newActiveTab = editableTabs.value[idx - 1] || editableTabs.value[0]
    editableTabsValue.value = newActiveTab ? newActiveTab.type : 'DEFAULT'
    editableMenuValue.value = 'DEFAULT'
    bindActiveTableData()
  }
}

/**
 * 删除某个菜单（craftProfitItemList 里的工艺）
 */
async function delMenu(tabName, menuName) {
  const tab = editableTabs.value?.[0]?.craftProfitItemList?.find(
    (t) => t.name === tabName
  )
  const idx = editableTabs.value?.[0]?.craftProfitItemList?.findIndex(
    (t) => t.name === tabName
  )
  if (!tab && idx === -1) return

  // const idx = tab.craftProfitItemList.findIndex(
  //   (c) => c.name === menuName || c.craftCode === menuName
  // )
  // if (idx === -1) return

  // const isCurrentMenu = editableMenuValue.value === menuName
  // tab.craftProfitItemList.splice(idx, 1)

  editableTabs.value[0].craftProfitItemList.splice(idx, 1)

  // 找到新的激活项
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

/* ========== 保存对话框 SelectPolicyTypeAndProfitForm 的回调处理 ========== */
/**
 * handleConfirm (来自 SelectPolicyTypeAndProfitForm 的选择结果)
 * 将选择的策略类型及利润表单加入 editableTabs，并确保最后添加的 tab 变为激活且 tableData2 正确绑定
 */
const handleConfirm = async (val) => {
  const { policyTypes, profitForms } = val
  if (!policyTypes?.length && !profitForms?.length) return

  // 逐个策略类型处理（你原来是 forEach push）
  for (const policy of policyTypes) {
    // 收集 profitSheetCode / profitSheetName / craft 列表
    const profitFormsName1 = []
    const profitFormsCode1 = []
    let profitFormsCraftList = []

    if (profitForms?.length) {
      profitForms?.forEach((pf) => {
        // 注意：模板里你用了 profitSheetCode / profitSheetName
        profitFormsCode1.push(pf.profitSheetCode)
        profitFormsName1.push(pf.profitSheetName)

        // craftProfitItemList 映射并把内部 item3 用 formatProfitItem 处理
        profitFormsCraftList = (pf.craftProfitItemList || []).map((item2) => ({
          // 把自定义字段写在前面，避免被 ...item2 覆盖
          name: item2.craftCode,
          title: item2.craftName,
          craftProfitItemList: (item2.craftProfitItemList || []).map((item3) =>
            formatProfitItem(item3, typeList.value)
          ),
          ...item2
        }))
      })
    }

    // push 一个新的 tab（保持原字段名）
    editableTabs.value.push({
      type: policy.strategyTypeCode,
      title: policy.strategyTypeName,
      name: policy.strategyTypeCode,
      profitItemList: [], // 默认空数组
      craftProfitItemList: profitFormsCraftList,
      profitSheetCode: profitFormsCode1.join(','),
      profitSheetName: profitFormsName1.join(','),
      profitTag: policy.strategyTypeCode,
      profitTagName: policy.strategyTypeName
    })

    // 标记已经加入过的标签（和你原来逻辑一致）
    selectProfitTags.value.push(policy.strategyTypeCode)
  }

  // 等 DOM / 响应式稳定后把最新 tab 激活并绑定 tableData2
  await nextTick()
  const last = editableTabs.value[editableTabs.value.length - 1]
  if (last) {
    editableTabsValue.value = last.type
    editableMenuValue.value = 'DEFAULT'
    bindActiveTableData()
  }
}

/* ========== 选择产品回显 & 编辑回显相关 ========== */

/**
 * getEditData - 编辑/查看时从后端读取并构建 editableTabs
 * 注意：这里构建 editableTabs 时确保 profitItemList / craftProfitItemList 都是数组引用
 */
const getEditData = async () => {
  if (route.name != 'AddStrategyTree') {
    num.value += 1
  } else {
    // 如果没有 tab，补一个默认
    if (!editableTabs.value.length) {
      editableTabs.value = [
        {
          profitItemList: [],
          craftProfitItemList: [],
          type: 'DEFAULT',
          title: '默认',
          name: 'DEFAULT',
          profitSheetCode: null,
          profitSheetName: null,
          profitTag: 'DEFAULT',
          profitTagName: '默认'
        }
      ]
    }

    // 把 DEFAULT 放到前面（保持原来排序逻辑）
    editableTabs.value.sort((a, b) =>
      a.type === 'DEFAULT' ? -1 : b.type === 'DEFAULT' ? 1 : 0
    )

    // 默认激活第一个 tab（或者你原来逻辑）
    editableTabsValue.value = editableTabs.value[0]?.type || 'DEFAULT'
    editableMenuValue.value = 'DEFAULT'

    // 绑定 tableData2 到当前 tab 的 profitItemList（引用）
    bindActiveTableData()
    return
  }
  // 省略一些与业务无关的 flag 操作（保持原样）
  isSubmit.value = false
  isCopyValue.value = route.query.code
  load.value = true
  const { data } = await getStrategyTree({ code: route.query.code })

  // 后端返回值换算
  data.strategyTreeResultMul = Number(data.strategyTreeResultMul) / 100
  Object.assign(strategyTree, data)
  strategyTree.strategyTreeCode = strategyTree.strategyTreeCode.substring(3)
  if (!strategyTree.strategyTypesetType) {
    strategyTree.strategyTypesetType = 0
  }
  // 产品回显
  tableData.value[0] = strategyTree.saleFinishedProductDetailsVo || {}

  // 清空现有 tabs（防止重复拼接）
  editableTabs.value = []
  selectProfitTags.value = []
  // 遍历后端的 treeProfitList 构建 editableTabs
  ;(data.treeProfit || [])
    .filter(Boolean) // 过滤掉 null/undefined
    .forEach((item) => {
      if (item.profitTag !== 'DEFAULT') return
      const val1 = (item.profitItemList || []).map((item2) =>
        formatProfitItem(item2, typeList.value)
      )
      item.profitTagName = '默认'
      const val2 = (item.craftProfitItemList || []).map((item2) => {
        const val3 = (item2.craftProfitItemList || []).map((item3) =>
          formatProfitItem(item3, typeList.value)
        )

        return {
          ...item2,
          craftProfitItemList: val3,
          title: item2.craftName,
          name: item2.craftCode
        }
      })

      // push tab
      editableTabs.value.push({
        profitItemList: val1,
        craftProfitItemList: val2,
        type: item.profitTag,
        title: item.profitTagName,
        name: item.profitTag,
        profitSheetCode: item.profitSheetCode,
        profitSheetName: item.profitSheetName,
        profitTag: item.profitTag,
        profitTagName: item.profitTagName
      })

      selectProfitTags.value.push(item.profitTag)
    })

  console.log(editableTabs.value)

  // 如果没有 tab，补一个默认
  if (!editableTabs.value.length) {
    editableTabs.value = [
      {
        profitItemList: [],
        craftProfitItemList: [],
        type: 'DEFAULT',
        title: '默认',
        name: 'DEFAULT',
        profitSheetCode: null,
        profitSheetName: null,
        profitTag: 'DEFAULT',
        profitTagName: '默认'
      }
    ]
  }

  // 把 DEFAULT 放到前面（保持原来排序逻辑）
  editableTabs.value.sort((a, b) =>
    a.type === 'DEFAULT' ? -1 : b.type === 'DEFAULT' ? 1 : 0
  )

  // 默认激活第一个 tab（或者你原来逻辑）
  editableTabsValue.value = editableTabs.value[0]?.type || 'DEFAULT'
  editableMenuValue.value = 'DEFAULT'

  // 绑定 tableData2 到当前 tab 的 profitItemList（引用）
  bindActiveTableData()

  load.value = false
}

/* ========== Craft 新增（模板 saveCraft） ========== */
/**
 * saveCraft - 在当前 tab 下新增 craft，并自动把 tableData2 绑定到新 craft 的 craftProfitItemList
 * 这段我基于你原来的逻辑做了防御、并保证 break 退出
 */
function saveCraft(val) {
  dialogFlag3.value = false
  if (!val || !val.length) return

  const effectCraftCode = val[0].effectCraftCode
  const effectCraftName = val[0].effectCraftName

  for (const item of editableTabs.value) {
    if (
      editableTabsValue.value === 'DEFAULT' ||
      item?.craftProfitItemList.find((i) => i.name == editableTabsValue.value)
    ) {
      // 确保 craftProfitItemList 存在
      item.craftProfitItemList = Array.isArray(item.craftProfitItemList)
        ? item.craftProfitItemList
        : []

      // 判断是否已存在相同 craftCode
      const existingCraft = item.craftProfitItemList.find(
        (c) => c.craftCode === effectCraftCode
      )

      if (!existingCraft) {
        // 不存在才 push
        item.craftProfitItemList.push({
          craftCode: effectCraftCode,
          craftName: effectCraftName,
          craftProfitItemList: [],
          title: effectCraftName,
          name: effectCraftCode
        })
      } else {
        ElMessage.error('已添加相同工艺')
      }

      // 无论是否新建 craft，都绑定表格到该 craft
      const craft = item.craftProfitItemList.find(
        (c) => c.craftCode === effectCraftCode
      )
      craft.craftProfitItemList = craft.craftProfitItemList || []
      tableData2.value = craft.craftProfitItemList

      // 更新菜单状态并退出循环
      editableMenuValue.value = effectCraftCode
      editableTabsValue.value = effectCraftCode
      break
    }
  }
}

/* ========== tableData2 的常用操作（增删改等） ========== */
/**
 * addTableData - 在当前显示的 tableData2（引用）中增加一行
 * 因为 tableData2 引用 editableTabs 的数组，所以变更会直接反映到 editableTabs
 */
const addTableData = () => {
  const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
  if (tableData2.value && tableData2.value.length) {
    const last = tableData2.value[tableData2.value.length - 1]
    const obj = {
      // 如果 last.endNum 为空，默认 0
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
    // 空表格时，给默认值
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

/* 编辑/复制/删除等操作（保持你原来的逻辑，但作用于 tableData2，这样会修改 editableTabs） */
const editTable = (val, i) => {
  if (onlyready.value) return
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

/**
 * 批量删除
 */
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

  // 清空选择并刷新表格
  selection.value = []
  bindActiveTableData()
  ElMessage.success('批量删除成功')
}

// const delList = () => {
//   selection.value.map((item) => {
//     tableData2.value = tableData2.value.filter((i) => i.code != item.code)
//   })
// }

const cancel = (val, i) => {
  if (onlyready.value) return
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

/**
 * 单个删除
 * @param {Object} row - 当前行数据
 * @param {Number} index - 行索引
 */
function del(row, index) {
  const tab = getCurrentTab()
  if (!tab) return

  if (editableMenuValue.value === 'DEFAULT') {
    // 删除 profitItemList
    tab.profitItemList.splice(index, 1)
  } else {
    tab.craftProfitItemList.splice(index, 1)
  }

  // 强制刷新表格
  bindActiveTableData()
  ElMessage.success('删除成功')
}

const copyTable = (val, i) => {
  if (onlyready.value) return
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

/* 拷贝 / 粘贴 */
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

/* ========== 其他辅助请求 ========== */
async function getTreeCateList() {
  const { data } = await getCategoryList()
  const tree = arrayToTree(data, 'strategyTreeCateCode')
  addPropertyToTree(tree, 'cateName', 'strategyTreeCateCode')
  cateList.value = tree
}

async function getTypeList() {
  const res = await GlobalAPI.getGlobalList([16])
  typeList.value = res.data || []
}

async function getArrangeTypeList() {
  const res = await AbstractStrategyTreeAPI.getAllTypeList()
  const arr = []
  Object.keys(res.data || {}).forEach((item) => {
    arr.push({ code: item, name: res.data[item] })
  })
  arrangeTypeList.value = arr
}

// 新增策略树
const handleTabsEdit = (targetName, action) => {
  if (action === 'add') {
    // SelectPolicyTypeAndProfitFormFlag.value = true
    dialogFlag3.value = true
  } else if (action === 'remove') {
    delTab(targetName)
    delMenu(targetName, targetName)
  }
}

/* ========== 数据保存（你后面构造 body 使用 editableTabs，已是最合理来源） ========== */
const add = async () => {
  isSubmit.value = true
  const valid = await formRef.value.validate()
  if (!valid) return false

  // if (tableData2.value.length === 0)
  //   return ElMessage.error('结果倍数列表不能为空')
  submitLoading.value = true
  if (productData.value && productData.value.tableData.length) {
    // profitItemList: JSON.parse(JSON.stringify(tableData2.value)),
    const body = {
      ...strategyTree,
      strategyTreeProfitList: [],
      saleFinishedProductDetailsVo: JSON.parse(
        JSON.stringify(productData.value.tableData[0])
      )
    }

    const returnArr = (arr) => {
      return arr.map((item) => {
        let obj = {
          primeCode:
            item.formulaCode ||
            item.publicVariableCode ||
            item.inputParamGroupCode,
          replacedCode:
            item?.tempParamGroupVO?.inputParamGroupCode ||
            item?.tempVariable?.publicVariableCode ||
            item?.tempFormulaTogetherVO?.formulaCode,
          formulaCode: item.parentCode,
          replacedName:
            item?.tempParamGroupVO?.inputParamGroupName ||
            item?.tempVariable?.publicVariableName ||
            item?.tempFormulaTogetherVO?.formulaName
        }
        return obj
      })
    }
    const extractWidgets = (widgets) => {
      let result = []
      widgets.forEach((widget) => {
        result.push(widget)
        if (widget.widgetList && widget.widgetList.length > 0) {
          result = result.concat(extractWidgets(widget.widgetList))
        }
      })
      return result
    }
    let obj = {}
    let widgetList = extractWidgets(
      body.saleFinishedProductDetailsVo.widgetList
    )
    widgetList.map((item) => {
      obj[item.finishedProductCode] = extractProperties(item)
    })
    // 递归提取所有部件

    delete body.saleFinishedProductDetailsVo.widgetList
    let arr = extractProperties(body.saleFinishedProductDetailsVo)
    body.productCode = body.saleFinishedProductDetailsVo.finishedProductCode
    body.replaceInfoDTOS = []
    body.strategyReplaceList = []
    if (body.saleFinishedProductDetailsVo.strategyVO) {
      let obj2 = {
        strategyCode: body.saleFinishedProductDetailsVo.strategyVO.strategyCode,
        replaceFormulaDTOList: []
      }
      if (body.saleFinishedProductDetailsVo.strategyVO.tempStrategyCode) {
        let obj8 = {
          strategyCode:
            body.saleFinishedProductDetailsVo.strategyVO.strategyCode,
          tempStrategyCode:
            body.saleFinishedProductDetailsVo.strategyVO.tempStrategyCode
        }
        obj2.strategyCode =
          body.saleFinishedProductDetailsVo.strategyVO.tempStrategyCode
        body.strategyReplaceList.push(obj8)
      }
      obj2.replaceFormulaDTOList.push(...returnArr(arr))
      body.replaceInfoDTOS.push(obj2)
    }

    widgetList.map((item) => {
      if (item.strategyVO) {
        for (let key in obj) {
          if (item.finishedProductCode == key) {
            let obj5 = {
              strategyCode: item.strategyVO.tempStrategyCode
                ? item.strategyVO.tempStrategyCode
                : item.strategyVO.strategyCode,
              replaceFormulaDTOList: []
            }

            obj5.replaceFormulaDTOList.push(...returnArr(obj[key]))
            body.replaceInfoDTOS.push(obj5)
          }
        }
        if (item.strategyVO.tempStrategyCode) {
          let obj9 = {
            strategyCode: item.strategyVO.strategyCode,
            tempStrategyCode: item.strategyVO.tempStrategyCode
          }
          body.strategyReplaceList.push(obj9)
        }
      }
    })

    body.strategyReplaceList = body.strategyReplaceList.filter(
      (item, index, self) =>
        index === self.findIndex((t) => t.strategyCode === item.strategyCode)
    )

    delete body.saleFinishedProductDetailsVo
    delete body.treeProfitList
    if (body.strategyTreeCode.includes('SR-')) {
    } else {
      body.strategyTreeCode = 'SR-' + strategyTree.strategyTreeCode
    }
    body.strategyTreeProfit = null
    editableTabs.value.forEach((tab) => {
      const profitItems = []
      // 顶层 profitItemList
      if (tab.profitItemList?.length) {
        tab.profitItemList.forEach((pi) => {
          if (pi.isEdit) return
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

      // 遍历 craftProfitItemList，如果里面还有 profitItemList
      const flattenCraftProfit = (craftList) => {
        craftList.forEach((craft) => {
          if (craft.craftProfitItemList?.length) {
            craft.craftProfitItemList.forEach((pi) => {
              if (pi.isEdit) return
              profitItems.push({
                id: pi.id ?? null,
                profitFormCode: pi.profitFormCode ?? null,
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

      body.strategyTreeProfit = {
        profitSheetCode: tab.profitSheetCode ?? '',
        profitTag: tab.profitTag ?? '',
        profitTagName: tab.profitTagName ?? '',
        profitItemList: profitItems
      }
    })

    try {
      // console.log(body, editableTabs.value, productData.value)
      if (route.name != 'AddStrategyTree') {
        const data = await upStrategyTree(body)
        if (data.code == 200) {
          ElMessage({
            message: '编辑策略树成功',
            type: 'success'
          })
          router.push({ path: 'strategyTreeList' })
        }
      } else {
        const data = await saveStrategyTree(body)
        if (data.code == 200) {
          useSubmit({ to: 'StrategyTreeList' })
          ElMessage({
            message: '新增策略树成功',
            type: 'success'
          })
        }
      }
      submitLoading.value = false
    } catch (err) {
      submitLoading.value = false
    }
  } else {
    ElMessage.error('请选择产品')
    submitLoading.value = false
  }
}

/* ========== watch（保持当 editableTabs 修改或切换时保持 tableData2 绑定） ========== */
/**
 * 监控 editableTabsValue（tab 切换）和 editableMenuValue（menu 切换）
 * 以及 editableTabs 本身长度变化（新增/删除 tab 后重新绑定）
 */
watch([() => editableTabsValue.value, () => editableMenuValue.value], () => {
  bindActiveTableData()
})

watch(
  () => editableTabs.value.length,
  () => {
    // 可能新增了 tab，重新绑定到当前激活的 tab
    bindActiveTableData()
  }
)

const openProduct = () => {
  productFlag.value = true
}

const saveProduct = async (selection) => {
  if (selection.length) {
    const res = await getProductTemplateTree({
      code: selection[0].finishedProductCode
    })
    tableData.value[0] = res.data
  } else {
    tableData.value = selection
  }
  productFlag.value = false
}

const rules = reactive({
  strategyTreeName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  strategyTreeCateCode: [
    {
      required: true,
      message: '缺少分类',
      trigger: 'blur'
    }
  ],
  strategyTreeCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],

  maxPrintNum: [
    {
      required: true,
      message: '缺少最大印数',
      trigger: 'blur'
    }
  ],
  strategyTypesetType: [
    {
      required: true,
      message: '缺少类型',
      trigger: 'blur'
    }
  ]
})

const capitalize = (val) => {
  if (!onlyCode.value) {
    let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')

    strategyTree.strategyTreeCode = pinyin(code, {
      toneType: 'none'
    })
      .replace(/\s/g, '')
      .toUpperCase()
  }
}
//更新缓存
const bufferMemory = async () => {
  const data = await RefreshCacheAPI.synRegisterAll()
  ElMessage({
    message: '刷新缓存成功',
    type: 'success'
  })
}

const saveData = () => {
  if (tableData.value.length) {
    strategyTree.saleFinishedProductDetailsVo = tableData.value[0]
  }

  localStorage.setItem('strategyTree', JSON.stringify(strategyTree))
  ElMessage({
    message: '保存成功',
    type: 'success'
  })
}

const loadSetup = (data) => {
  strategyTree.strategyTreeCode = data.strategyTreeCode
  strategyTree.strategyTreeName = data.strategyTreeName
  strategyTree.strategyTreeCateCode = data.strategyTreeCateCode
  strategyTree.strategyTreeDescription = data.strategyTreeDescription
  strategyTree.curStatus = data.curStatus
  strategyTree.sortNo = data.sortNo
  strategyTree.updateVersion = data.updateVersion
  strategyTree.strategyTreeResultMul = data.strategyTreeResultMul
  strategyTree.saleFinishedProductDetailsVo = data.saleFinishedProductDetailsVo
  if (strategyTree.saleFinishedProductDetailsVo.finishedProductCode) {
    tableData.value[0] = strategyTree.saleFinishedProductDetailsVo
  }

  loadSetupDialog.value = false
}
//提取出产品或部件的材质和工艺
const chgeData = (obj) => {
  if (obj.materialAttrList) {
    obj.material = []
    obj.materialAttrList.forEach((item) => {
      if (item.spuVoList) {
        item.spuVoList.forEach((item2) => {
          item2.parent = item.attrCode
          obj.material.push(item2)
        })
      }
    })
  }
  if (obj.craftAttrList) {
    obj.craft = []
    obj.craftAttrList.forEach((item) => {
      if (item.craftVoList) {
        item.craftVoList.forEach((item2) => {
          item2.parent = item.attrCode
          obj.craft.push(item2)
        })
      }
    })
    obj.craft.forEach((item) => {
      item.widgetList = []
      if (item.proprietaryCraftAttrRels) {
        item.proprietaryCraftAttrRels.forEach((item2) => {
          if (item2.productVoList) {
            item2.productVoList.forEach((item3) => {
              item.widgetList.push(item3)
            })
          }
        })
      }
      if (item.materialCraftAttrRels) {
        item.material = []
        item.materialCraftAttrRels.forEach((item3) => {
          item3.spuVoList.forEach((item4) => {
            item.material.push(item4)
          })
        })
      }
    })
  }
  if (obj.widgetList && obj.widgetList.length) {
    obj.widgetList.forEach((item) => {
      chgeData(item)
    })
  }
}

useBottomBar((h) => {
  return route.name === 'DetailStrategyTree'
    ? null
    : h('div', {}, [
        h(
          ElButton,
          {
            type: 'primary',
            loading: submitLoading.value,
            onClick() {
              add()
            }
          },
          { default: () => '提交' }
        ),
        h(
          ElButton,
          {
            onClick() {
              saveData()
            }
          },
          { default: () => '保存' }
        )
      ])
})

const isSubmit = ref(false)
const isCopyValue = ref()

//将替换过的公式提取出来
function extractProperties(obj) {
  const arr = []
  if (obj.material) {
    obj.material.map((item) => {
      if (item.formulaTogetherVO) {
        let arr4 = []
        replaceTempFormula(item.formulaTogetherVO, arr4)
        arr4.map((item2) => {
          item2.parentCode = item.formulaTogetherVO.formulaCode
          arr.push(item2)
        })
      }
    })
  }
  if (obj.craft) {
    obj.craft.map((item) => {
      if (item.formulaTogetherVO) {
        let arr4 = []
        replaceTempFormula(item.formulaTogetherVO, arr4)
        arr4.map((item2) => {
          item2.parentCode = item.formulaTogetherVO.formulaCode
          arr.push(item2)
        })
      }
    })
  }

  let arr2 = []
  arr.map((item) => {
    let arr3 = arr2.filter((i) => {
      if (
        i.formulaCode &&
        item.formulaCode &&
        i.formulaCode == item.formulaCode
      ) {
        return i
      } else if (
        i.publicVariableCode &&
        item.publicVariableCode &&
        i.publicVariableCode == item.publicVariableCode
      ) {
        return i
      } else if (
        i.inputParamGroupCode &&
        item.inputParamGroupCode &&
        i.inputParamGroupCode == item.inputParamGroupCode
      ) {
        return i
      }
    })
    if (arr3.length == 0) {
      arr2.push(item)
    }
  })
  arr2.map((item) => {
    item.product = obj.finishedProductCode
    item.strategyCode = obj.strategyVO.strategyCode
  })

  return arr2
}
//找出替换过的数据
function replaceTempFormula(obj, arr) {
  if (obj.tempFormulaTogetherVO) {
    arr.push(obj)
    replaceTempFormula(obj.tempFormulaTogetherVO, arr)
  } else {
    obj?.formulaCombinationVOList?.map((item) => {
      replaceTempFormula(item, arr)
    })
  }
  obj.inputParamGroupList.map((item) => {
    if (item.tempParamGroupVO) {
      arr.push(item)
    }
  })
  obj.variableList.map((item) => {
    if (item.tempVariable) {
      arr.push(item)
    }
  })
}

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
</script>
<style scoped lang="scss">
.btn {
  cursor: pointer;
  color: #165dff;
  span {
    margin-right: 10px;
  }
}
:deep(.el-tabs--border-card > .el-tabs__header) {
  background-color: #f8f8f9;
  padding-right: 5px;
}

:deep(.el-tabs__new-tab) {
  margin: 0px;
}
.button {
  position: fixed;
  bottom: 0;
  left: 230px;
  z-index: 10;
  border-top: 10px solid #f0f0f0;
  width: 100%;
  padding: 20px 0;
  background-color: #fff;
}
h2 {
  display: inline-block;
  margin: 0;
}
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
:deep(.el-tabs__content) {
  padding: 0px !important;
}
:deep(.el-menu-item) {
  padding: 0px 10px;
  overflow: hidden;
  height: 35px;
}

:deep(.el-menu) {
  border-right: none;
}
</style>
