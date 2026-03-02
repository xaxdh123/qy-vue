<template>
  <div class="app-container">
    <!-- 头部返回与标题 -->
    <el-row>
      <el-col :span="22" style="margin: 0 auto">
        <div class="w-40 ml-20">
          <router-link
            to="policyGroupList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors ml-2"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>{{ pageTitle }}</h2>
          </router-link>
        </div>
      </el-col>
    </el-row>

    <!-- 基础信息表单 -->
    <el-form ref="formRef" :label-width="100" :rules="rules" :model="form">
      <el-row>
        <el-col :span="2"></el-col>
        <el-col :span="8">
          <el-form-item label="名称" prop="strategyGroupName">
            <el-input
              ref="formRefName"
              v-model="form.strategyGroupName"
              :disabled="onlyready"
              autofocus
              maxlength="28"
              show-word-limit
              @input="handleNameInput"
            />
          </el-form-item>

          <el-form-item label="分类" prop="strategyGroupCateCode">
            <el-tree-select
              v-model="form.strategyGroupCateCode"
              class="w-full"
              :data="cate"
              clearable
              placeholder="请选择分类"
              check-strictly
              :disabled="onlyready"
              :render-after-expand="false"
            />
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model.number="form.sortNo" :disabled="onlyready" />
          </el-form-item>
        </el-col>
        <el-col :span="2"></el-col>
        <el-col :span="8">
          <el-form-item label="编码" prop="strategyGroupCode">
            <el-input
              v-model="form.strategyGroupCode"
              :disabled="isCodeDisabled"
              placeholder="输入名称后自动填充"
              maxlength="28"
              show-word-limit
            >
              <template #prepend> SO- </template>
            </el-input>
          </el-form-item>

          <el-form-item label="说明" prop="strategyGroupDescription">
            <el-input
              v-model="form.strategyGroupDescription"
              :disabled="onlyready"
              type="textarea"
            />
          </el-form-item>
          <el-form-item label="是否启用" prop="curStatus">
            <el-radio-group v-model="form.curStatus" :disabled="onlyready">
              <el-radio :label="0"> 启用 </el-radio>
              <el-radio :label="-1"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <!-- 绑定的产品 -->
    <el-row class="-mb-6">
      <el-col :span="3"></el-col>
      <el-col :span="17">
        <div class="flex items-center justify-between">
          <h3>绑定的产品</h3>
          <div>
            <el-button
              type="primary"
              @click="associationFlag = true"
              :disabled="onlyready"
              >新增</el-button
            >
            <el-button
              type="danger"
              @click="handleBatchDeleteProduct"
              :disabled="onlyready"
              >批量删除</el-button
            >
          </div>
        </div>
      </el-col>
      <el-col :span="4"></el-col>
    </el-row>

    <!-- 关联的产品表格 -->
    <el-row>
      <el-col :span="3"></el-col>
      <el-col :span="17">
        <el-table
          ref="productTableRef"
          :data="association"
          style="width: 100%; margin-top: 20px"
          @selection-change="handleProductSelectionChange"
          border
        >
          <el-table-column type="selection" width="45" />
          <el-table-column label="产品编码" property="finishedProductCode" />
          <el-table-column property="finishedProductName" label="产品名称" />
        </el-table>
      </el-col>
    </el-row>

    <!-- ====================== 合并后的策略/利润表格 ====================== -->
    <el-row class="mt-10 -mb-6">
      <el-col :span="3"></el-col>
      <el-col :span="17">
        <div class="flex items-center justify-between">
          <h3>策略配置</h3>
          <div>
            <el-button
              type="primary"
              @click="handleAddMerged('strategyTree')"
              :disabled="onlyready"
            >
              新增策略树
            </el-button>
            <el-button
              type="primary"
              @click="handleAddMerged('costProfit')"
              :disabled="onlyready"
            >
              新增工厂利润
            </el-button>
            <el-button
              type="primary"
              @click="handleAddMerged('salesProfit')"
              :disabled="onlyready"
            >
              新增销售利润
            </el-button>
            <el-button
              type="danger"
              @click="handleBatchDeleteMerged"
              :disabled="onlyready"
            >
              批量删除
            </el-button>
          </div>
        </div>
      </el-col>
      <el-col :span="4"></el-col>
    </el-row>

    <el-row>
      <el-col :span="3"></el-col>
      <el-col :span="17">
        <el-table
          ref="mergeTableRef"
          :data="mergeTableData"
          :span-method="objectSpanMethod"
          style="width: 100%; margin-top: 20px"
          @selection-change="handleMergeSelectionChange"
          border
        >
          <el-table-column type="selection" width="45" />

          <!-- 策略类型 -->
          <el-table-column label="策略类型" width="130">
            <template #default="{ row, $index }">
              <div v-if="!row.isEdit">
                {{
                  row.tableType === 'strategyTree'
                    ? row.rules.type.strategyTypeName
                    : row.type.strategyTypeName
                }}
              </div>
              <div v-else>
                <!-- 修复：v-model 绑定到统一的 currentStrategyTypeCode -->
                <el-select
                  v-model="row.currentStrategyTypeCode"
                  placeholder="请选择类型"
                  @change="handleStrategyTypeChangeUnified(row, $event)"
                >
                  <el-option
                    v-for="item in getFilteredTypesByRow(row, $index)"
                    :disabled="item.disabled"
                    :key="item.strategyTypeCode"
                    :label="item.strategyTypeName"
                    :value="item.strategyTypeCode"
                  />
                </el-select>
              </div>
            </template>
          </el-table-column>

          <!-- 类型列：策略树 / 工厂利润 / 销售利润 -->
          <el-table-column label="类型" width="100">
            <template #default="{ row }">
              <!-- <el-tag disable-transitions :type="getTagType(row)"> -->
              {{ getRowTypeName(row) }}
              <!-- </el-tag> -->
            </template>
          </el-table-column>

          <!-- 通用 -->
          <el-table-column label="通用">
            <template #default="{ row }">
              <div class="flex flex-col items-start gap-1">
                <!-- 策略树 -->
                <template v-if="row.tableType === 'strategyTree'">
                  <el-tooltip
                    v-if="row.first?.strategyTreeName?.length > 12"
                    :content="row.first.strategyTreeName"
                    placement="top"
                  >
                    <el-tag
                      disable-transitions
                      :closable="row.isEdit"
                      class="tag-with-ellipsis"
                      @close="
                        handleTagClose(row, 'first', row.first.strategyTreeCode)
                      "
                    >
                      {{ row.first.strategyTreeName.slice(0, 12) + '...' }}
                    </el-tag>
                  </el-tooltip>
                  <el-tag
                    disable-transitions
                    v-else-if="row.first?.strategyTreeName"
                    :closable="row.isEdit"
                    @close="
                      handleTagClose(row, 'first', row.first.strategyTreeCode)
                    "
                  >
                    {{ row.first.strategyTreeName }}
                  </el-tag>
                </template>

                <!-- 利润 -->
                <template v-else>
                  <el-tag
                    disable-transitions
                    v-if="row.first?.profitSheetName"
                    :closable="row.isEdit"
                    @close="
                      handleProfitTagClose(
                        row,
                        'first',
                        row.first.profitSheetCode
                      )
                    "
                  >
                    {{ row.first.profitSheetName }}
                  </el-tag>
                </template>

                <div v-if="row.isEdit">
                  <!-- 修复：v-model 绑定到 row.first（移除三元） -->
                  <qySelectAdd
                    v-model="row.first"
                    placeholder="请输入..."
                    size="small"
                    :multi="false"
                    :dialog-cols="getSelectCols(row.tableType)"
                    :dialogTitle="getSelectTitle(row.tableType)"
                    :query-method="getSelectQuery(row.tableType)"
                    :select-name="getSelectName(row.tableType)"
                    :select-value="getSelectValue(row.tableType)"
                    :category-method="getSelectCategory(row.tableType)"
                    :category-name="getSelectCategoryName(row.tableType)"
                    :category-value="getSelectCategoryValue(row.tableType)"
                    @confirm-dialog="
                      (val) =>
                        row.tableType === 'strategyTree'
                          ? handleConfirmDialog(row, val, 'first')
                          : handleConfirmProfitDialog(row, val, 'first')
                    "
                  >
                    <template #btnText>选择</template>
                  </qySelectAdd>
                </div>
              </div>
            </template>
          </el-table-column>

          <!-- 合拼 -->
          <el-table-column label="合拼">
            <template #default="{ row }">
              <div class="flex flex-col items-start gap-1">
                <template v-if="row.tableType === 'strategyTree'">
                  <el-tooltip
                    v-if="
                      (row.isEdit
                        ? row.combinationOrCollect?.strategyTreeName
                        : row.combination?.strategyTreeName
                      )?.length > 12
                    "
                    :content="
                      row.isEdit
                        ? row.combinationOrCollect.strategyTreeName
                        : row.combination.strategyTreeName
                    "
                    placement="top"
                  >
                    <el-tag
                      disable-transitions
                      :closable="row.isEdit"
                      class="tag-with-ellipsis"
                      @close="
                        handleTagClose(
                          row,
                          'combination',
                          row.combination.strategyTreeCode
                        )
                      "
                    >
                      {{
                        (row.isEdit
                          ? row.combinationOrCollect.strategyTreeName
                          : row.combination.strategyTreeName
                        ).slice(0, 12) + '...'
                      }}
                    </el-tag>
                  </el-tooltip>
                  <el-tag
                    disable-transitions
                    v-else-if="
                      row.isEdit
                        ? row.combinationOrCollect?.strategyTreeName
                        : row.combination?.strategyTreeName
                    "
                    :closable="row.isEdit"
                    @close="
                      handleTagClose(
                        row,
                        'combination',
                        row.combination.strategyTreeCode
                      )
                    "
                  >
                    {{
                      row.isEdit
                        ? row.combinationOrCollect.strategyTreeName
                        : row.combination.strategyTreeName
                    }}
                  </el-tag>
                </template>
                <template v-else>
                  <el-tag
                    disable-transitions
                    v-if="
                      row.isEdit
                        ? row.combinationOrCollect?.profitSheetName
                        : row.collect?.profitSheetName
                    "
                    :closable="row.isEdit"
                    @click="
                      handleProfitTagClose(
                        row,
                        'collect',
                        row.collect.profitSheetCode
                      )
                    "
                  >
                    {{
                      row.isEdit
                        ? row.combinationOrCollect.profitSheetName
                        : row.collect.profitSheetName
                    }}
                  </el-tag>
                </template>
                <div v-if="row.isEdit">
                  <!-- 修复：v-model 绑定到统一的 combination/collect 字段（移除三元） -->
                  <qySelectAdd
                    v-model="row.combinationOrCollect"
                    placeholder="请输入..."
                    size="small"
                    :multi="false"
                    :dialog-cols="getSelectCols(row.tableType)"
                    :dialogTitle="getSelectTitle(row.tableType)"
                    :query-method="getSelectQuery(row.tableType)"
                    :select-name="getSelectName(row.tableType)"
                    :select-value="getSelectValue(row.tableType)"
                    @confirm-dialog="
                      (val) =>
                        row.tableType === 'strategyTree'
                          ? handleConfirmDialog(row, val, 'combination')
                          : handleConfirmProfitDialog(row, val, 'collect')
                    "
                  >
                    <template #btnText>选择</template>
                  </qySelectAdd>
                </div>
              </div>
            </template>
          </el-table-column>

          <!-- 专版 -->
          <el-table-column label="专版">
            <template #default="{ row }">
              <div class="flex flex-col items-start gap-1">
                <template v-if="row.tableType === 'strategyTree'">
                  <el-tooltip
                    v-if="
                      (row.isEdit
                        ? row.makeupOrComb?.strategyTreeName
                        : row.makeup?.strategyTreeName
                      )?.length > 12
                    "
                    :content="
                      row.isEdit
                        ? row.makeupOrComb.strategyTreeName
                        : row.makeup.strategyTreeName
                    "
                    placement="top"
                  >
                    <el-tag
                      disable-transitions
                      :closable="row.isEdit"
                      class="tag-with-ellipsis"
                      @close="
                        handleTagClose(
                          row,
                          'makeup',
                          row.makeup.strategyTreeCode
                        )
                      "
                    >
                      {{
                        (row.isEdit
                          ? row.makeupOrComb.strategyTreeName
                          : row.makeup.strategyTreeName
                        ).slice(0, 12) + '...'
                      }}
                    </el-tag>
                  </el-tooltip>
                  <el-tag
                    disable-transitions
                    v-else-if="
                      row.isEdit
                        ? row.makeupOrComb?.strategyTreeName
                        : row.makeup?.strategyTreeName
                    "
                    :closable="row.isEdit"
                    @close="
                      handleTagClose(row, 'makeup', row.makeup.strategyTreeCode)
                    "
                  >
                    {{
                      row.isEdit
                        ? row.makeupOrComb.strategyTreeName
                        : row.makeup.strategyTreeName
                    }}
                  </el-tag>
                </template>
                <template v-else>
                  <el-tag
                    disable-transitions
                    v-if="
                      row.isEdit
                        ? row.makeupOrComb?.profitSheetName
                        : row.comb?.profitSheetName
                    "
                    :closable="row.isEdit"
                    @close="
                      handleProfitTagClose(
                        row,
                        'comb',
                        row.comb.profitSheetCode
                      )
                    "
                  >
                    {{
                      row.isEdit
                        ? row.makeupOrComb.profitSheetName
                        : row.comb.profitSheetName
                    }}
                  </el-tag>
                </template>
                <div v-if="row.isEdit">
                  <!-- 修复：v-model 绑定到统一的 makeupOrComb 字段（移除三元） -->
                  <qySelectAdd
                    v-model="row.makeupOrComb"
                    placeholder="请输入..."
                    size="small"
                    :multi="false"
                    :dialog-cols="getSelectCols(row.tableType)"
                    :dialogTitle="getSelectTitle(row.tableType)"
                    :query-method="getSelectQuery(row.tableType)"
                    :select-name="getSelectName(row.tableType)"
                    :select-value="getSelectValue(row.tableType)"
                    @confirm-dialog="
                      (val) =>
                        row.tableType === 'strategyTree'
                          ? handleConfirmDialog(row, val, 'makeup')
                          : handleConfirmProfitDialog(row, val, 'comb')
                    "
                  >
                    <template #btnText>选择</template>
                  </qySelectAdd>
                </div>
              </div>
            </template>
          </el-table-column>

          <!-- 打样 -->
          <el-table-column label="打样" width="200">
            <template #default="{ row }">
              <div class="flex flex-col items-start gap-1">
                <template v-if="row.tableType === 'strategyTree'">
                  <el-tooltip
                    v-if="row.proof?.strategyTreeName?.length > 12"
                    :content="row.proof.strategyTreeName"
                    placement="top"
                  >
                    <el-tag
                      disable-transitions
                      :closable="row.isEdit"
                      class="tag-with-ellipsis"
                      @close="
                        handleTagClose(row, 'proof', row.proof.strategyTreeCode)
                      "
                    >
                      {{ row.proof.strategyTreeName.slice(0, 12) + '...' }}
                    </el-tag>
                  </el-tooltip>
                  <el-tag
                    disable-transitions
                    v-else-if="row.proof?.strategyTreeName"
                    :closable="row.isEdit"
                    @close="
                      handleTagClose(row, 'proof', row.proof.strategyTreeCode)
                    "
                  >
                    {{ row.proof.strategyTreeName }}
                  </el-tag>
                </template>
                <template v-else>
                  <el-tag
                    disable-transitions
                    v-if="row.proof?.profitSheetName"
                    :closable="row.isEdit"
                    @close="
                      handleProfitTagClose(
                        row,
                        'proof',
                        row.proof.profitSheetCode
                      )
                    "
                  >
                    {{ row.proof.profitSheetName }}
                  </el-tag>
                </template>
                <div v-if="row.isEdit">
                  <!-- 修复：v-model 直接绑定 row.proof（无三元，本身就是共用字段） -->
                  <qySelectAdd
                    v-model="row.proof"
                    placeholder="请输入..."
                    size="small"
                    :multi="false"
                    :dialog-cols="getSelectCols(row.tableType)"
                    :dialogTitle="getSelectTitle(row.tableType)"
                    :query-method="getSelectQuery(row.tableType)"
                    :select-name="getSelectName(row.tableType)"
                    :select-value="getSelectValue(row.tableType)"
                    @confirm-dialog="
                      (val) =>
                        row.tableType === 'strategyTree'
                          ? handleConfirmDialog(row, val, 'proof')
                          : handleConfirmProfitDialog(row, val, 'proof')
                    "
                  >
                    <template #btnText>选择</template>
                  </qySelectAdd>
                </div>
              </div>
            </template>
          </el-table-column>

          <!-- 操作 -->
          <el-table-column label="操作" width="140">
            <template #default="{ row, $index }">
              <div class="flex justify-center" v-if="!row.isEdit">
                <span
                  class="text-blue-500 cursor-pointer mr-2"
                  @click="handleEditMerged(row)"
                >
                  编辑
                </span>
                <span
                  class="text-blue-500 cursor-pointer mr-2"
                  @click="handleCopyMerged(row, $index)"
                >
                  复制
                </span>
                <span
                  class="text-red-500 cursor-pointer"
                  @click="handleDeleteMerged(row, $index)"
                >
                  删除
                </span>
              </div>
              <div class="flex justify-center" v-else>
                <span
                  class="text-blue-500 cursor-pointer mr-3"
                  @click="handleSuccessMerged(row)"
                >
                  完成
                </span>
                <span
                  class="text-red-500 cursor-pointer"
                  @click="handleCancelMerged(row, $index)"
                >
                  取消
                </span>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-col>
    </el-row>

    <!-- 工序表格 -->
    <el-row class="mt-4">
      <el-col :span="3"></el-col>
      <el-col :span="17">
        <el-table
          ref="processTableRef"
          :data="processData"
          style="width: 100%; margin-top: 20px"
          @selection-change="handleProcessSelectionChange"
          border
        >
          <el-table-column type="selection" width="45" />
          <el-table-column label="策略树" property="strategyTreeName" />
          <el-table-column label="工序类型">
            <template #default="{ row }">
              <div v-if="!row.flag">{{ row.processName }}</div>
              <el-select v-model="row.code" placeholder="请选择类型" v-else>
                <el-option
                  v-for="item in processList"
                  :key="item.code"
                  :label="item.name"
                  :value="item.code"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100px">
            <template #default="{ row }">
              <div class="flex" v-if="!row.flag">
                <span
                  :class="{ btn: !onlyready, no: onlyready }"
                  @click="handleEditProcess(row)"
                  >编辑</span
                >
              </div>
              <div class="flex" v-else>
                <span
                  class="text-blue-500 mr-3 cursor-pointer"
                  @click="handleSaveProcess(row)"
                  >确定</span
                >
                <span
                  class="text-red-500 cursor-pointer"
                  @click="row.flag = false"
                  >取消</span
                >
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-col>
    </el-row>

    <!-- 日志 -->
    <div style="margin-top: 180px" v-if="isDetailPage">
      <Log :code="route.query.code" :isGet="num"></Log>
    </div>

    <!-- 弹窗 -->
    <SaveData
      v-if="loadSetupDialog"
      :open="loadSetupDialog"
      @close="loadSetupDialog = false"
      name="policyGroup"
      @getData="handleLoadSetup"
    />

    <Product
      v-if="associationFlag"
      :open="associationFlag"
      :defaultCodes="association.map((i) => i.finishedProductCode)"
      table-type="multi"
      @close="associationFlag = false"
      @save="handleSaveAssociation"
    />

    <AddPolicyGroup
      v-if="copyFlag"
      :open="copyFlag"
      :data="DetailData"
      :tableData="tableData"
      @close="copyFlag = false"
      @saveCopy="handleSaveCopy"
    />
  </div>
</template>

<script setup>
import {
  reactive,
  ref,
  computed,
  onMounted,
  watch,
  nextTick,
  getCurrentInstance
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElButton } from 'element-plus'
import { Back } from '@element-plus/icons-vue'
import { cloneDeep } from 'lodash-es'
import { pinyin } from 'pinyin-pro'
import to from 'await-to-js'

// API 导入
import OrgCategoryAPI from '@/api/__generated__/OrgCategory'
import RoleStrategyAPI from '@/api/__generated__/RoleStrategy'
import AbstractStrategyTreeAPI from '@/api/__generated__/AbstractStrategyTree'
import OrgAPI from '@/api/__generated__/Org'
import TreeCategoryAPI from '@/api/__generated__/TreeCategory'
import { ProfitAPI, ProfitCategoryAPI } from '@/api/__generated__'

// 组件导入
import SaveData from '@/components/saveData/index.vue'
import Product from '@/components/selectRadioProduct'
import Log from '@/components/Log'
import AddPolicyGroup from './components/AddPolicyGroup.vue'
import qySelectAdd from '@qiyin/components/qySelectAdd'
import AddStrategyTree from '@/components/AddStrategyTree/addStrategyTree.vue'

// 工具函数和hooks
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { useBottomBar, useReload } from '@qiyin/hooks'
import afterSubmit from '@/hooks/afterSubmit'

// 常量定义
const PAGE_TITLES = {
  AddpolicyGroup: '新增策略组',
  EditpolicyGroup: '编辑策略组',
  DetailpolicyGroup: '策略组详情'
}

// 路由和基础hooks
const route = useRoute()
const router = useRouter()
const useSubmit = afterSubmit()

// API 方法解构
const { getCategoryList } = OrgCategoryAPI
const { getStrategyPage } = RoleStrategyAPI
const { getOrg, saveOrg, upOrg } = OrgAPI
const { getAllTypeList, upTreeArrangeType } = AbstractStrategyTreeAPI

// 响应式数据
const form = reactive({
  strategyGroupCode: '',
  strategyGroupName: '',
  strategyGroupCateCode: '',
  strategyGroupDescription: '',
  curStatus: 0,
  sortNo: 1,
  isDel: 0,
  updateVersion: 0,
  orgLimitVOList: [],
  limitCraftRelVOList: [],
  orgProductRels: [],
  treeArrangeMap: {}
})

const rules = reactive({
  strategyGroupName: [{ required: true, message: '缺少名称', trigger: 'blur' }],
  strategyGroupCateCode: [
    { required: true, message: '缺少分类', trigger: 'blur' }
  ],
  strategyGroupCode: [{ required: true, message: '缺少编码', trigger: 'blur' }]
})

// 计算属性
const onlyready = computed(() => route.name === 'DetailpolicyGroup')
const isDetailPage = computed(() => route.name === 'DetailpolicyGroup')
const isAddPage = computed(() => route.name === 'AddpolicyGroup')
const isEditPage = computed(() => route.name === 'EditpolicyGroup')
const pageTitle = computed(() => PAGE_TITLES[route.name] || '策略组详情')
const isCodeDisabled = computed(() => onlyready.value || isEditPage.value)

// 基础ref数据
const num = ref(0)
const loadSetupDialog = ref(false)
const DetailData = ref({})
const tableData = ref([]) // 策略树原始数据
const tableData1 = ref([]) // 销售利润原始数据
const tableData2 = ref([]) // 工厂利润原始数据
const associationFlag = ref(false)
const cate = ref([])
const association = ref([])
const formRef = ref(null)
const copyFlag = ref(false)
const processData = ref([])
const submitLoading = ref(false)
const strategyTypeList = ref([])
const processList = ref([])
const isSubmit = ref(false)
const isCopyValue = ref('')
const { proxy } = getCurrentInstance()

// 合并表格数据
const mergeTableData = ref([])
const selectedMergeRows = ref([])

// 表格ref
const mergeTableRef = ref(null)
const productTableRef = ref(null)
const processTableRef = ref(null)

// 选择数据ref
const selectedProducts = ref([])
const selectedProcess = ref([])

// qySelect配置（抽离成常量，减少重复代码）
const qySelectAddObj = ref({
  dialogOpen: false,
  label: '策略树',
  title: '选择策略树',
  appendDialog: true,
  appendDialogTitle: '新增策略树',
  appendComponent: AddStrategyTree,
  category: TreeCategoryAPI.getCategoryList,
  query: AbstractStrategyTreeAPI.getStrategyTreeList,
  multi: false,
  tagName: 'strategyTreeName',
  mainKey: 'strategyTreeCode',
  categoryName: 'cateName',
  categoryValue: 'strategyTreeCateCode',
  selectedValue: [],
  cols: [
    { label: '编码', prop: 'strategyTreeCode' },
    { label: '名称', prop: 'strategyTreeName' },
    { label: '说明', prop: 'strategyTreeDescription' }
  ]
})

const qySelectProfitObj = ref({
  dialogOpen: false,
  label: '利润表',
  title: '选择利润表',
  category: ProfitCategoryAPI.getCategoryList,
  query: ProfitAPI.getSheetPage,
  queryParams: {
    category: ['PC-LR']
  },
  multi: false,
  tagName: 'profitSheetName',
  mainKey: 'profitSheetCode',
  categoryName: 'cateName',
  categoryValue: 'cateProfitCode',
  selectedValue: [],
  cols: [
    {
      label: '编码',
      prop: 'profitSheetCode'
    },
    {
      label: '名称',
      prop: 'profitSheetName'
    },
    {
      label: '说明',
      prop: 'profitSheetDescription'
    }
  ]
})

const qySelectCostProfitObj = ref({
  dialogOpen: false,
  label: '成本表',
  title: '选择成本表',
  category: ProfitCategoryAPI.getCategoryList,
  query: ProfitAPI.getSheetPage,
  queryParams: {
    category: ['PC-CB']
  },
  multi: false,
  tagName: 'profitSheetName',
  mainKey: 'profitSheetCode',
  categoryName: 'cateName',
  categoryValue: 'cateProfitCode',
  selectedValue: [],
  cols: [
    {
      label: '编码',
      prop: 'profitSheetCode'
    },
    {
      label: '名称',
      prop: 'profitSheetName'
    },
    {
      label: '说明',
      prop: 'profitSheetDescription'
    }
  ]
})
const sortMergeTableData = () => {
  mergeTableData.value.sort((a, b) => {
    // 获取策略类型的编码或名称用于排序
    const getTypeKey = (row) => {
      if (row.tableType === 'strategyTree') {
        return row.rules?.type?.strategyTypeCode || ''
      } else {
        return row.type?.strategyTypeCode || ''
      }
    }

    const keyA = getTypeKey(a)
    const keyB = getTypeKey(b)

    // 按策略类型编码排序
    return keyA.localeCompare(keyB)
  })
}

// 存储每种策略类型的合并信息
const spanMap = ref({})

// 初始化 spanMap 并计算合并信息
const calculateSpanMap = () => {
  const map = {}
  let currentType = ''
  let startIndex = 0
  let count = 0

  mergeTableData.value.forEach((row, index) => {
    // 获取策略类型编码
    const key =
      row.tableType === 'strategyTree'
        ? row.rules?.type?.strategyTypeCode || ''
        : row.type?.strategyTypeCode || ''

    // 忽略无效数据
    if (!key) return

    if (key !== currentType) {
      // 结束上一个策略类型的统计
      if (count > 1) {
        map[startIndex] = { rowspan: count, colspan: 1 }
        for (let i = 1; i < count; i++) {
          map[startIndex + i] = { rowspan: 0, colspan: 0 }
        }
      }

      // 开始新的策略类型统计
      currentType = key
      startIndex = index
      count = 1
    } else {
      count++
    }
  })

  // 处理最后一个策略类型
  if (count > 1) {
    map[startIndex] = { rowspan: count, colspan: 1 }
    for (let i = 1; i < count; i++) {
      map[startIndex + i] = { rowspan: 0, colspan: 0 }
    }
  }

  spanMap.value = map
}

// el-table 的 span-method 方法
const objectSpanMethod = ({ row, column, rowIndex, columnIndex }) => {
  // 只对“策略类型”列进行合并
  if (column.label === '策略类型') {
    const spanInfo = spanMap.value[rowIndex]
    if (spanInfo) {
      return {
        rowspan: spanInfo.rowspan,
        colspan: spanInfo.colspan
      }
    }
  }
  return {
    rowspan: 1,
    colspan: 1
  }
}

const init = async () => {
  try {
    // 加载分类数据
    const res = await getCategoryList()
    const tree = arrayToTree(res.data, 'strategyGroupCateCode')
    addPropertyToTree(tree, 'cateName', 'strategyGroupCateCode')
    cate.value = tree

    // 加载策略类型列表
    await getStrategyTypeList()

    // 加载工序类型列表
    await getArrangeTypeList()

    // 设置分类默认值
    if (route.query.cate) {
      form.strategyGroupCateCode = route.query.cate
    }

    // 编辑/详情页加载数据
    if (route.query.code) {
      await fetchPolicyGroupData()
    } else if (localStorage.getItem('policyGroup')) {
      // 新增页加载缓存数据
      loadSetupDialog.value = true
    }
  } catch (error) {
    ElMessage.error('初始化数据失败：' + error.message)
    console.error('初始化失败:', error)
  }
}

// 获取策略类型列表
const getStrategyTypeList = async () => {
  try {
    const strategyTypeForm = {
      page: 1,
      pageSize: 10,
      code: '',
      conditions: '',
      category: [],
      type: '',
      required: ''
    }
    const { data } = await getStrategyPage(strategyTypeForm)
    strategyTypeList.value = data.records
  } catch (error) {
    ElMessage.error('获取策略类型失败：' + error.message)
    console.error('获取策略类型失败:', error)
  }
}

// 获取工序类型列表
const getArrangeTypeList = async () => {
  try {
    const res = await getAllTypeList()
    processList.value = Object.entries(res.data).map(([code, name]) => ({
      code,
      name
    }))
  } catch (error) {
    ElMessage.error('获取工序类型失败：' + error.message)
    console.error('获取工序类型失败:', error)
  }
}

// 获取策略组详情数据
const fetchPolicyGroupData = async () => {
  try {
    isSubmit.value = false
    isCopyValue.value = route.query.code

    if (!isAddPage.value) {
      num.value += 1
    }

    const { data } = await getOrg({ code: route.query.code })
    Object.assign(form, data)

    // 处理编码（去掉SO-前缀）
    if (form.strategyGroupCode) {
      form.strategyGroupCode = form.strategyGroupCode.substring(3)
    }

    // 绑定产品数据
    association.value = data.orgProductRels || []

    // 处理策略树数据
    tableData.value = formatStrategyTreeData(data.orgLimitVOList || [])

    // 处理利润表数据
    tableData1.value = normalizeProfitData(
      (data.orgSheetLinkRelList || []).filter(
        (item) => item.profitSheetType === 'ORG'
      )
    )

    tableData2.value = normalizeProfitData(
      (data.orgSheetLinkRelList || []).filter(
        (item) => item.profitSheetType === 'COST'
      )
    )

    // 合并到 mergeTableData（初始化统一字段）
    mergeTableData.value = [
      ...tableData.value.map((item) => ({
        ...item,
        tableType: 'strategyTree',
        currentStrategyTypeCode: item.rules.type.strategyTypeCode || '',
        combinationOrCollect: item.combination || null,
        makeupOrComb: item.makeup || null
      })),
      ...tableData2.value.map((item) => ({
        ...item,
        tableType: 'costProfit',
        currentStrategyTypeCode: item.type.strategyTypeCode || '',
        combinationOrCollect: item.collect || null,
        makeupOrComb: item.comb || null
      })),
      ...tableData1.value.map((item) => ({
        ...item,
        tableType: 'salesProfit',
        currentStrategyTypeCode: item.type.strategyTypeCode || '',
        combinationOrCollect: item.collect || null,
        makeupOrComb: item.comb || null
      }))
    ]

    sortMergeTableData()
    calculateSpanMap()
    // 处理工序数据
    nextTick(() => {
      Object.entries(form.treeArrangeMap || {}).forEach(
        ([code, arrangeTypeCode]) => {
          const processItem = processData.value.find(
            (item) => item.strategyTreeCode === code
          )
          if (processItem) {
            processItem.process = arrangeTypeCode
            const processInfo = processList.value.find(
              (i) => i.code === arrangeTypeCode
            )
            processItem.processName = processInfo?.name || ''
          }
        }
      )
    })
  } catch (error) {
    ElMessage.error('获取策略组详情失败：' + error.message)
    console.error('获取详情失败:', error)
  }
}

// 格式化策略树数据
const formatStrategyTreeData = (list) => {
  return list.map((item) => {
    const obj = {
      first: null,
      rules: {
        type: {
          strategyTypeCode: item.strategyTypeCode,
          strategyTypeName: item.strategyTypeName
        }
      },
      isEdit: false
    }

    // 处理通用策略树
    if (item.firStrategyTreeMap) {
      Object.entries(item.firStrategyTreeMap).forEach(([code, name]) => {
        obj.first = {
          strategyTreeCode: code,
          strategyTreeName: name,
          type: {
            globalKey: item.firstStrategyTreeRule,
            globalValue: item.firstTreeRuleName
          }
        }
      })
    }

    // 处理专版策略树
    if (item.combStrategyTreeCode) {
      obj.makeup = {
        strategyTreeCode: item.combStrategyTreeCode,
        strategyTreeName: item.combStrategyTreeName
      }
    }

    // 处理合拼策略树
    if (item.collectStrategyTreeCode) {
      obj.combination = {
        strategyTreeCode: item.collectStrategyTreeCode,
        strategyTreeName: item.collectStrategyTreeName
      }
    }

    // 处理打样策略树
    if (item.proofStrategyTreeCode) {
      obj.proof = {
        strategyTreeCode: item.proofStrategyTreeCode,
        strategyTreeName: item.proofStrategyTreeName
      }
    }

    return obj
  })
}

// 格式化利润表数据
const normalizeProfitData = (list) => {
  const map = {}

  list.forEach((item) => {
    if (!map[item.profitTag]) {
      map[item.profitTag] = {
        type: {
          strategyTypeCode: item.profitTag,
          strategyTypeName: item.profitTagName
        },
        first: null,
        collect: null,
        comb: null,
        proof: null,
        isEdit: false
      }
    }

    const profitItem = {
      profitSheetCode: item.profitSheetCode,
      profitSheetName: item.profitSheetName
    }

    switch (item.profitQuoteTag) {
      case 'firstStrategyTreeCode':
        map[item.profitTag].first = profitItem
        break
      case 'combStrategyTreeCode':
        map[item.profitTag].comb = profitItem
        break
      case 'collectStrategyTreeCode':
        map[item.profitTag].collect = profitItem
        break
      case 'proofStrategyTreeCode':
        map[item.profitTag].proof = profitItem
        break
    }
  })

  return Object.values(map)
}

// 名称输入处理（自动生成编码）
const handleNameInput = (val) => {
  if (isAddPage.value && val) {
    // 生成首字母缩写并转大写
    const code = pinyin(val, { pattern: 'first', type: 'array' })
      .join('')
      .replace(/\s/g, '')
      .toUpperCase()
    form.strategyGroupCode = code
  }
}

// 过滤已使用的策略类型
const getFilteredStrategyTypes = (currentRow) => {
  const usedTypes = mergeTableData.value
    .filter((row) => row.tableType === 'strategyTree' && row !== currentRow)
    .map((row) => row.rules.type.strategyTypeCode)

  return strategyTypeList.value.map((item) => ({
    ...item,
    disabled: usedTypes.includes(item.strategyTypeCode) || item.disabled
  }))
}

// 过滤已使用的利润表策略类型
const getFilteredProfitTypes = (currentRow) => {
  const usedTypes = mergeTableData.value
    .filter((row) => row.tableType === 'salesProfit' && row !== currentRow)
    .map((row) => row.type.strategyTypeCode)

  return strategyTypeList.value.map((item) => ({
    ...item,
    disabled: usedTypes.includes(item.strategyTypeCode) || item.disabled
  }))
}

const getFilteredCostProfitTypes = (currentRow) => {
  const usedTypes = mergeTableData.value
    .filter((row) => row.tableType === 'costProfit' && row !== currentRow)
    .map((row) => row.type.strategyTypeCode)

  return strategyTypeList.value.map((item) => ({
    ...item,
    disabled: usedTypes.includes(item.strategyTypeCode) || item.disabled
  }))
}

// 根据行获取过滤后的类型
const getFilteredTypesByRow = (row, index) => {
  if (row.tableType === 'strategyTree') {
    return getFilteredStrategyTypes(row)
  } else if (row.tableType === 'salesProfit') {
    return getFilteredProfitTypes(row)
  } else if (row.tableType === 'costProfit') {
    return getFilteredCostProfitTypes(row)
  }
  return []
}

// 提交表单
const handleSubmit = async () => {
  try {
    // 表单验证
    const valid = await formRef.value.validate()
    if (!valid) return

    submitLoading.value = true

    // 从合并表格拆分回三套数据
    const strategyTreeData = mergeTableData.value.filter(
      (row) => row.tableType === 'strategyTree'
    )
    const costProfitData = mergeTableData.value.filter(
      (row) => row.tableType === 'costProfit'
    )
    const salesProfitData = mergeTableData.value.filter(
      (row) => row.tableType === 'salesProfit'
    )

    // 构建提交数据
    const submitData = {
      ...form,
      strategyGroupCode: form.strategyGroupCode.includes('SO-')
        ? form.strategyGroupCode
        : `SO-${form.strategyGroupCode}`,
      orgLimitVOList: formatStrategyTreeSubmitData(strategyTreeData),
      orgProductRels: formatProductSubmitData(),
      orgSheetLinkRelList: [
        ...formatProfitSubmitData(salesProfitData, 'ORG'),
        ...formatProfitSubmitData(costProfitData, 'COST')
      ]
    }

    // 提交数据
    if (isEditPage.value || isDetailPage.value) {
      await upOrg(submitData)
      ElMessage.success('修改成功')
    } else {
      const { code } = await saveOrg(submitData)
      if (code === 200) {
        useSubmit({ to: 'PolicyGroupList' })
        ElMessage.success('新增成功')
      }
    }
    isSubmit.value = true
    proxy.$tab.closePage().then(() => {
      proxy.$tab.openPage({
        path: '/formulaStrategy/policyGroup/policyGroupList'
      })
    })
  } catch (error) {
    ElMessage.error('提交失败：' + error.message)
    console.error('提交失败:', error)
  } finally {
    submitLoading.value = false
  }
}

// 格式化策略树提交数据
const formatStrategyTreeSubmitData = (data) => {
  return data.map((item) => ({
    strategyGroupCode: form.strategyGroupCode.includes('SO-')
      ? form.strategyGroupCode
      : `SO-${form.strategyGroupCode}`,
    strategyTypeCode: item.rules.type.strategyTypeCode,
    firstStrategyTreeCode: item.first?.strategyTreeCode?.trim()
      ? item.first.strategyTreeCode
      : null,
    strategyTypeName: item.rules.type.strategyTypeName?.trim()
      ? item.rules.type.strategyTypeName
      : null,
    combStrategyTreeCode: item.makeup?.strategyTreeCode?.trim()
      ? item.makeup.strategyTreeCode
      : null,
    collectStrategyTreeCode: item.combination?.strategyTreeCode?.trim()
      ? item.combination.strategyTreeCode
      : null,
    proofStrategyTreeCode: item.proof?.strategyTreeCode?.trim()
      ? item.proof.strategyTreeCode
      : null
  }))
}

// 格式化产品提交数据
const formatProductSubmitData = () => {
  return association.value.map((item) => ({
    finishedProductCode: item.finishedProductCode,
    finishedProductName: item.finishedProductName,
    strategyGroupCode: form.strategyGroupCode.includes('SO-')
      ? form.strategyGroupCode
      : `SO-${form.strategyGroupCode}`
  }))
}

// 格式化利润表提交数据
const formatProfitSubmitData = (data, type) => {
  const profitData = []

  data.forEach((item) => {
    // 通用利润表
    if (item.first?.profitSheetCode) {
      profitData.push({
        profitSheetCode: item.first.profitSheetCode,
        profitSheetName: item.first.profitSheetName,
        profitTag: item.type.strategyTypeCode,
        profitSheetType: type,
        profitQuoteTag: 'firstStrategyTreeCode'
      })
    }

    // 专版利润表
    if (item.comb?.profitSheetCode) {
      profitData.push({
        profitSheetCode: item.comb.profitSheetCode,
        profitSheetName: item.comb.profitSheetName,
        profitTag: item.type.strategyTypeCode,
        profitSheetType: type,
        profitQuoteTag: 'combStrategyTreeCode'
      })
    }

    // 合拼利润表
    if (item.collect?.profitSheetCode) {
      profitData.push({
        profitSheetCode: item.collect.profitSheetCode,
        profitSheetName: item.collect.profitSheetName,
        profitTag: item.type.strategyTypeCode,
        profitSheetType: type,
        profitQuoteTag: 'collectStrategyTreeCode'
      })
    }

    // 打样利润表
    if (item.proof?.profitSheetCode) {
      profitData.push({
        profitSheetCode: item.proof.profitSheetCode,
        profitSheetName: item.proof.profitSheetName,
        profitTag: item.type.strategyTypeCode,
        profitSheetType: type,
        profitTagName: item.type.strategyTypeName,
        profitQuoteTag: 'proofStrategyTreeCode'
      })
    }
  })

  return profitData
}

// ========== 合并表格相关方法 ==========
const TYPE_ORDER = ['strategyTree', 'costProfit', 'salesProfit']

// 获取行类型名称
const getRowTypeName = (row) => {
  const typeMap = {
    strategyTree: '策略树',
    costProfit: '工厂利润',
    salesProfit: '销售利润'
  }
  return typeMap[row.tableType] || '未知类型'
}

// 获取标签类型
const getTagType = (row) => {
  const typeMap = {
    strategyTree: 'primary',
    costProfit: 'success',
    salesProfit: 'warning'
  }
  return typeMap[row.tableType] || 'info'
}

// 获取选择器配置
const getSelectCols = (type) => {
  if (type === 'strategyTree') {
    return qySelectAddObj.value.cols
  } else {
    return qySelectProfitObj.value.cols
  }
}

const getSelectTitle = (type) => {
  if (type === 'strategyTree') {
    return qySelectAddObj.value.title
  } else if (type === 'costProfit') {
    return qySelectCostProfitObj.value.title
  } else {
    return qySelectProfitObj.value.title
  }
}

const getSelectQuery = (type) => {
  if (type === 'strategyTree') {
    return qySelectAddObj.value.query
  } else if (type === 'costProfit') {
    return qySelectCostProfitObj.value.query
  } else {
    return qySelectProfitObj.value.query
  }
}

const getSelectName = (type) => {
  if (type === 'strategyTree') {
    return qySelectAddObj.value.tagName
  } else {
    return qySelectProfitObj.value.tagName
  }
}

const getSelectValue = (type) => {
  if (type === 'strategyTree') {
    return qySelectAddObj.value.mainKey
  } else {
    return qySelectProfitObj.value.mainKey
  }
}

const getSelectCategory = (type) => {
  if (type === 'strategyTree') {
    return qySelectAddObj.value.category
  } else {
    return qySelectProfitObj.value.category
  }
}

const getSelectCategoryName = (type) => {
  if (type === 'strategyTree') {
    return qySelectAddObj.value.categoryName
  } else {
    return qySelectProfitObj.value.categoryName
  }
}

const getSelectCategoryValue = (type) => {
  if (type === 'strategyTree') {
    return qySelectAddObj.value.categoryValue
  } else {
    return qySelectProfitObj.value.categoryValue
  }
}

// 新增行（初始化统一字段）
const handleAddMerged = (type) => {
  // 检查数量上限
  const typeCount = mergeTableData.value.filter(
    (row) => row.tableType === type
  ).length
  if (typeCount >= strategyTypeList.value.length) {
    ElMessage.warning(
      `${getRowTypeName({ tableType: type })}数量已达上限，无法新增`
    )
    return
  }

  let newRow
  if (type === 'strategyTree') {
    newRow = {
      isEdit: true,
      isCopy: false,
      isNew: true,
      tableType: 'strategyTree',
      currentStrategyTypeCode: '', // 统一策略类型绑定字段
      combinationOrCollect: null, // 合拼/collect 统一绑定字段
      makeupOrComb: null, // 专版/comb 统一绑定字段
      rules: {
        type: { strategyTypeCode: '', strategyTypeName: '' }
      },
      first: null,
      combination: null,
      makeup: null,
      proof: null
    }
  } else {
    newRow = {
      isEdit: true,
      isCopy: false,
      isNew: true,
      tableType: type,
      currentStrategyTypeCode: '', // 统一策略类型绑定字段
      combinationOrCollect: null, // 合拼/collect 统一绑定字段
      makeupOrComb: null, // 专版/comb 统一绑定字段
      type: { strategyTypeCode: '', strategyTypeName: '' },
      first: null,
      collect: null,
      comb: null,
      proof: null
    }
  }

  // 查找当前类型的最后一行索引
  const lastIndex = mergeTableData.value.reduce((lastIndex, row, index) => {
    if (row.tableType === type) {
      return index
    }
    return lastIndex
  }, -1)

  // 如果找到了当前类型的行，则插入到最后一个该类型行的后面；否则插入到开头
  if (lastIndex !== -1) {
    mergeTableData.value.splice(lastIndex + 1, 0, newRow)
  } else {
    mergeTableData.value.unshift(newRow)
  }

  // 重新排序并计算合并行
  sortMergeTableData()
  calculateSpanMap()

  // 新增行始终插入到最顶行，方便编辑
  // mergeTableData.value.unshift(newRow)
}

// 统一处理策略类型变更（替代原来的三个分开的方法）
const handleStrategyTypeChangeUnified = (row, val) => {
  const typeItem = strategyTypeList.value.find(
    (item) => item.strategyTypeCode === val
  )
  if (!typeItem) return

  // 更新显示用的 currentStrategyTypeCode
  row.currentStrategyTypeCode = val

  // 根据类型同步到对应的字段
  if (row.tableType === 'strategyTree') {
    row.rules.type = {
      strategyTypeCode: typeItem.strategyTypeCode,
      strategyTypeName: typeItem.strategyTypeName
    }
  } else {
    row.type = {
      strategyTypeCode: typeItem.strategyTypeCode,
      strategyTypeName: typeItem.strategyTypeName
    }
  }
}

// 删除行
const handleDeleteMerged = async (row, index) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除选中的行吗？此操作不可恢复',
      '批量删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    if (typeof index === 'number') {
      mergeTableData.value.splice(index, 1)
    } else {
      const selectedRows = selectedMergeRows.value
      mergeTableData.value = mergeTableData.value.filter(
        (item) => !selectedRows.includes(item)
      )
    }

    // 清空选择
    mergeTableRef.value?.clearSelection()
    // ElMessage.success('删除成功')
  } catch {
    // ElMessage.info('已取消删除')
  }
}

// 批量删除
const handleBatchDeleteMerged = () => {
  handleDeleteMerged(null, null)
}

// 编辑行
const handleEditMerged = (row) => {
  row.isEdit = true
  row.originData = cloneDeep(row)
  // 编辑时同步统一字段到临时绑定值
  if (row.tableType === 'strategyTree') {
    row.combinationOrCollect = row.combination
    row.makeupOrComb = row.makeup
  } else {
    row.combinationOrCollect = row.collect
    row.makeupOrComb = row.comb
  }
}

// 复制行
const handleCopyMerged = (row, index) => {
  const typeCount = mergeTableData.value.filter(
    (r) => r.tableType === row.tableType
  ).length
  if (typeCount >= strategyTypeList.value.length) {
    ElMessage.warning(`${getRowTypeName(row)}数量已达上限`)
    return
  }

  const newRow = cloneDeep(row)
  newRow.isEdit = true
  newRow.isCopy = true
  newRow.currentStrategyTypeCode = '' // 复制行需要重新选择策略类型
  if (row.tableType === 'strategyTree') {
    // 复制时清空策略类型，但保留已选的策略树配置
    newRow.rules.type = { strategyTypeCode: '', strategyTypeName: '' }
    // 让编辑态下的 tag 立刻显示复制来的值
    newRow.combinationOrCollect = newRow.combination || null
    newRow.makeupOrComb = newRow.makeup || null
  } else {
    // 成本/销售利润同理：清空类型，保留具体利润表
    newRow.type = { strategyTypeCode: '', strategyTypeName: '' }
    newRow.combinationOrCollect = newRow.collect || null
    newRow.makeupOrComb = newRow.comb || null
  }

  mergeTableData.value.splice(index + 1, 0, newRow)
}

// 完成编辑（同步统一字段回原字段）
const handleSuccessMerged = (row) => {
  const wasNew = row.isNew

  if (row.tableType === 'strategyTree') {
    if (!row.rules.type.strategyTypeCode) {
      ElMessage.warning('请选择策略类型')
      return
    }
    // 同步统一字段回原字段
    row.combination = row.combinationOrCollect
    row.makeup = row.makeupOrComb
  } else {
    if (!row.type.strategyTypeCode) {
      ElMessage.warning('请选择策略类型')
      return
    }
    // 同步统一字段回原字段
    row.collect = row.combinationOrCollect
    row.comb = row.makeupOrComb
  }
  row.isEdit = false
  row.isCopy = false
  // 标记新行已完成
  row.isNew = false

  // 如果是新增行，完成后根据类型规则重新排位置
  if (wasNew) {
    const data = mergeTableData.value
    const currentIndex = data.findIndex((r) => r === row)
    if (currentIndex !== -1) {
      data.splice(currentIndex, 1)
    }

    const type = row.tableType
    // 先尝试放到当前类型的最后一行之后
    let lastSameTypeIndex = -1
    data.forEach((r, idx) => {
      if (r.tableType === type) lastSameTypeIndex = idx
    })

    if (lastSameTypeIndex !== -1) {
      data.splice(lastSameTypeIndex + 1, 0, row)
    } else {
      // 该类型之前不存在，根据类型顺序插入
      const typeIdx = TYPE_ORDER.indexOf(type)
      let inserted = false
      for (let i = typeIdx + 1; i < TYPE_ORDER.length; i++) {
        const nextType = TYPE_ORDER[i]
        const idx = data.findIndex((r) => r.tableType === nextType)
        if (idx !== -1) {
          data.splice(idx, 0, row)
          inserted = true
          break
        }
      }
      // 如果后面类型都不存在，直接放到最后
      if (!inserted) {
        data.push(row)
      }
    }
  }

  // 关键：编辑完成后立即更新processData
  nextTick(() => {
    updateProcessData()
  })
}

// 取消编辑
const handleCancelMerged = (row, index) => {
  if (row.isCopy) {
    mergeTableData.value.splice(index, 1)
  } else if (row.isNew) {
    mergeTableData.value.splice(index, 1)
  } else {
    // 恢复原始数据：直接用快照整体替换当前行，避免残留临时字段
    const original = cloneDeep(row.originData)
    mergeTableData.value.splice(index, 1, original)
    mergeTableData.value[index].isEdit = false
  }

  // 取消编辑后也更新processData（移除临时数据）
  nextTick(() => {
    updateProcessData()
  })
}

// ========== 标签操作相关方法 ==========
const handleTagClose = (row, type, code) => {
  // 处理单个对象的情况（策略树的所有类型）
  if (['first', 'combination', 'makeup', 'proof'].includes(type)) {
    if (row[type] && row[type].strategyTreeCode === code) {
      row[type] = null
      // 同步到统一绑定字段
      if (type === 'combination') row.combinationOrCollect = null
      if (type === 'makeup') row.makeupOrComb = null
    }
  } else {
    // 处理数组的情况（保留兼容性）
    row[type] = row[type].filter((item) => item.strategyTreeCode !== code)
  }
}

const handleProfitTagClose = (row, type, code) => {
  // 处理单个对象的情况（利润表的所有类型）
  if (['first', 'collect', 'comb', 'proof'].includes(type)) {
    if (row[type] && row[type].profitSheetCode === code) {
      row[type] = null
      // 同步到统一绑定字段
      if (type === 'collect') row.combinationOrCollect = null
      if (type === 'comb') row.makeupOrComb = null
    }
  } else {
    // 处理数组的情况（保留兼容性）
    row[type] = row[type].filter((item) => item.profitSheetCode !== code)
  }
}

const handleConfirmDialog = (row, val, type) => {
  const selected = val.selection?.[0]
  if (selected) {
    // 处理单个对象的情况（策略树的所有类型）
    if (['first', 'combination', 'makeup', 'proof'].includes(type)) {
      row[type] = {
        strategyTreeCode: selected.strategyTreeCode,
        strategyTreeName: selected.strategyTreeName
      }
      // 同步到统一绑定字段
      if (type === 'combination') row.combinationOrCollect = row[type]
      if (type === 'makeup') row.makeupOrComb = row[type]
    } else {
      // 处理数组的情况（保留兼容性）
      row[type] = [
        {
          strategyTreeCode: selected.strategyTreeCode,
          strategyTreeName: selected.strategyTreeName
        }
      ]
    }
  }
}

const handleConfirmProfitDialog = (row, val, type) => {
  const selected = val.selection?.[0]
  if (selected) {
    // 处理单个对象的情况（利润表的所有类型）
    if (['first', 'collect', 'comb', 'proof'].includes(type)) {
      row[type] = {
        profitSheetCode: selected.profitSheetCode,
        profitSheetName: selected.profitSheetName
      }
      // 同步到统一绑定字段
      if (type === 'collect') row.combinationOrCollect = row[type]
      if (type === 'comb') row.makeupOrComb = row[type]
    } else {
      // 处理数组的情况（保留兼容性）
      row[type] = [
        {
          profitSheetCode: selected.profitSheetCode,
          profitSheetName: selected.profitSheetName
        }
      ]
    }
  }
}

const handleSelectChange = async (row, val, type) => {
  // 预留扩展
}
const handleSelectProfitChange = async (row, val, type) => {
  // 预留扩展
}

// ========== 产品相关方法 ==========
const handleSaveAssociation = (selection) => {
  associationFlag.value = false
  association.value = selection
}

const handleBatchDeleteProduct = () => {
  association.value = association.value.filter(
    (item) => !selectedProducts.value.includes(item)
  )
}

const handleProductSelectionChange = (val) => {
  selectedProducts.value = val
}

// ========== 工序相关方法 ==========
const handleEditProcess = (row) => {
  row.flag = true
  row.code = row.process
}

const handleSaveProcess = async (row) => {
  try {
    const res = await upTreeArrangeType({
      strategyTreeCode: row.strategyTreeCode,
      arrangeTypeCode: row.code
    })

    if (res.code === 200) {
      const processInfo = processList.value.find((i) => i.code === row.code)
      row.processName = processInfo?.name || ''
      row.process = processInfo?.code || ''
      row.flag = false
      ElMessage.success('保存成功')
    }
  } catch (error) {
    ElMessage.error('保存工序失败：' + error.message)
    console.error('保存工序失败:', error)
  }
}

// ========== 选择事件处理 ==========
const handleMergeSelectionChange = (val) => {
  selectedMergeRows.value = val
}

const handleProcessSelectionChange = (val) => {
  selectedProcess.value = val
}

// ========== 缓存相关方法 ==========
const handleSaveData = () => {
  const saveData = {
    ...form,
    tableData: mergeTableData.value.filter(
      (row) => row.tableType === 'strategyTree'
    ),
    tableData1: mergeTableData.value.filter(
      (row) => row.tableType === 'salesProfit'
    ),
    tableData2: mergeTableData.value.filter(
      (row) => row.tableType === 'costProfit'
    ),
    association: association.value
  }

  localStorage.setItem('policyGroup', JSON.stringify(saveData))
  ElMessage.success('保存成功')
}

const handleLoadSetup = (data) => {
  Object.assign(form, {
    strategyGroupCode: data.strategyGroupCode,
    strategyGroupName: data.strategyGroupName,
    strategyGroupCateCode: data.strategyGroupCateCode,
    strategyGroupDescription: data.strategyGroupDescription,
    curStatus: data.curStatus,
    sortNo: data.sortNo,
    updateVersion: data.updateVersion
  })

  mergeTableData.value = [
    ...(data.tableData || []).map((item) => ({
      ...item,
      tableType: 'strategyTree',
      currentStrategyTypeCode: item.rules.type.strategyTypeCode || '',
      combinationOrCollect: item.combination || null,
      makeupOrComb: item.makeup || null
    })),
    ...(data.tableData2 || []).map((item) => ({
      ...item,
      tableType: 'costProfit',
      currentStrategyTypeCode: item.type.strategyTypeCode || '',
      combinationOrCollect: item.collect || null,
      makeupOrComb: item.comb || null
    })),
    ...(data.tableData1 || []).map((item) => ({
      ...item,
      tableType: 'salesProfit',
      currentStrategyTypeCode: item.type.strategyTypeCode || '',
      combinationOrCollect: item.collect || null,
      makeupOrComb: item.comb || null
    }))
  ]
  association.value = data.association
  loadSetupDialog.value = false
}

// ========== 复制相关方法 ==========
const handleSaveCopy = (val1, val2, val3, val4) => {
  copyFlag.value = false

  const newRow = {
    first: val1,
    rules: val3,
    profit: val4,
    currentStrategyTypeCode: '',
    combinationOrCollect: null,
    makeupOrComb: null
  }

  mergeTableData.value.push(newRow)
}

// ========== 数据合并去重（修复版） ==========
const mergeAndUnique = (arr1, arr2) => {
  // 第一步：深度清洗两份数据（过滤空数组/空对象/无标识数据）
  const cleanData = (data) => {
    if (Array.isArray(data)) {
      return data
        .map((item) => cleanData(item)) // 递归处理嵌套数组
        .filter((item) => {
          if (!item) return false
          if (Array.isArray(item)) return item.length > 0
          if (typeof item === 'object') {
            return (
              !!item.strategyTreeCode && item.strategyTreeCode.trim() !== ''
            )
          }
          return false
        })
    }
    // 非数组直接校验
    if (typeof data === 'object' && data !== null) {
      return !!data.strategyTreeCode && data.strategyTreeCode.trim() !== ''
        ? data
        : null
    }
    return null
  }

  // 清洗原始数据和新数据
  const cleanedArr1 = cleanData([...arr1]).filter(Boolean)
  const cleanedArr2 = cleanData([...arr2]).filter(Boolean)

  // 第二步：合并并基于strategyTreeCode去重
  const merged = [...cleanedArr1, ...cleanedArr2]
  const uniqueMap = new Map()

  merged.forEach((item) => {
    if (item.strategyTreeCode) {
      // 保留最新的完整数据（后出现的覆盖先出现的）
      uniqueMap.set(item.strategyTreeCode, {
        ...item,
        // 标准化字段，避免undefined
        process: item.process || '',
        processName: item.processName || '',
        arrangeTypeCode: item.arrangeTypeCode || '',
        type: item.type || {}
      })
    }
  })

  return Array.from(uniqueMap.values())
}

// 手动触发processData更新的方法
function updateProcessData() {
  const strategyTreeCodes = []

  // 只处理非编辑状态的行数据
  mergeTableData.value.forEach((item) => {
    if (item.isEdit || item.tableType !== 'strategyTree') return

    // 通用策略树（数组，直接遍历）
    if (Array.isArray(item.first)) {
      item.first.forEach((item2) => {
        if (item2 && item2.strategyTreeCode) {
          strategyTreeCodes.push(item2)
        }
      })
    }

    // 专版/合拼/打样（单对象，需校验）
    const handleSingleItem = (itemData) => {
      if (Array.isArray(itemData) && itemData.length > 0) {
        // 兼容数组格式（如 [{}]）
        const realItem = itemData[0]
        if (realItem && realItem.strategyTreeCode) {
          strategyTreeCodes.push(realItem)
        }
      } else if (itemData && itemData.strategyTreeCode) {
        // 纯对象格式
        strategyTreeCodes.push(itemData)
      }
    }

    handleSingleItem(item.makeup)
    handleSingleItem(item.combination)
    handleSingleItem(item.proof)
  })

  // 合并去重（使用修复后的方法）
  processData.value = mergeAndUnique(processData.value, strategyTreeCodes)
  console.log('strategyTreeCodes', strategyTreeCodes, processData.value)

  // 更新工序名称
  processData.value.forEach((item) => {
    if (item.arrangeTypeCode) {
      item.process = item.arrangeTypeCode
      const processInfo = processList.value.find(
        (i) => i.code === item.arrangeTypeCode
      )
      item.processName = processInfo?.name || ''
    }
  })
}

// ========== 监听策略树数据变化 ==========
watch(
  () => mergeTableData.value,
  () => {
    // 如果有行正在编辑，则不执行排序
    const isEditing = mergeTableData.value.some((row) => row.isEdit)
    if (isEditing) return
    sortMergeTableData()
    calculateSpanMap()
    updateProcessData()
  },
  { immediate: true, deep: true }
)

// ========== 底部按钮配置 ==========
useBottomBar((h) => {
  return onlyready.value
    ? null
    : h('div', {}, [
        h(
          ElButton,
          {
            type: 'primary',
            loading: submitLoading.value,
            onClick: handleSubmit
          },
          { default: () => '提交' }
        ),
        h(ElButton, { onClick: handleSaveData }, { default: () => '保存' })
      ])
})

// ========== 页面刷新逻辑 ==========
useReload('code', init, { immediate: true })
</script>

<style scoped lang="scss">
.app-container {
  padding: 16px;
}

.no {
  cursor: no-drop;
  margin-right: 5px;
  color: #999;
}

.del {
  cursor: pointer;
  color: #f56c6c;
  transition: color 0.2s;

  &:hover {
    color: #e53935;
  }
}

// 表格样式优化
:deep(.el-table) {
  --el-table-header-text-color: #303133;
  --el-table-row-hover-bg-color: #f8f9fa;
}

// 选择器样式优化
:deep(.el-select) {
  width: 100%;
}
</style>
