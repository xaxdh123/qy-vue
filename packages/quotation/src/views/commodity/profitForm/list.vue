<template>
  <el-container class="attribute-wrapper">
    <el-aside class="override-aside">
      <Category
        :get-api="ProfitCategoryAPI.getCategoryList"
        :delete-api="ProfitCategoryAPI.delStrategyCategory"
        :update-api="ProfitCategoryAPI.updateCategory"
        :create-api="ProfitCategoryAPI.saveStrategyCategory"
        :search-api="ProfitCategoryAPI.getCategoryList"
        :code="'cateProfitCode'"
        :name="'cateName'"
        :prefix="'PC'"
        :showSearchBox="false"
        :showCheckbox="false"
        @change="handleNodeClick"
        ref="categoryComp"
      />
    </el-aside>

    <el-main>
      <div class="flex items-center justify-between">
        <div class="text-3xl">利润表</div>
      </div>
      <div class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              clearable
              placeholder="编码/名称"
              @keydown.enter.prevent="getpolicyType({ page: 1 })"
              @clear="getpolicyType({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getpolicyType({ page: 1 })"> 查询 </el-button>
            <el-button type="primary" @click="freshCache"> 更新缓存 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <!-- <el-button
              v-hasPermi="['quotation:profit:edit']"
              style="margin-left: 8px"
              type="primary"
              :disabled="selection.length === 0"
              @click="batchUser(true)"
            >
              批量绑定用户
            </el-button>
            <el-button
              v-hasPermi="['quotation:profit:edit']"
              style="margin-left: 8px"
              type="primary"
              :disabled="selection.length === 0"
              @click="batchUser(false)"
            >
              批量解绑用户
            </el-button> -->
            <el-button
              v-hasPermi="['quotation:profit:append']"
              type="primary"
              @click="
                () => {
                  router.push({ path: 'appendProfit' })
                }
              "
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['quotation:profit:batchDelete']"
              style="margin-left: 8px"
              type="danger"
              :disabled="selection.length === 0"
              @click="deleteList"
            >
              批量删除
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div>
        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="tableData"
          height="600px"
          row-key="strategyTypeCode"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="profitSheetCode"
            align="center"
            label="编码"
            show-overflow-tooltip
            ><template #default="{ row }">
              <span
                class="text-blue-600 underline detail cursor-pointer"
                v-hasPermi="['quotation:profit:detail']"
                @click="details(row)"
              >
                {{ row.profitSheetCode }}
              </span></template
            ></el-table-column
          >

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
          <cols />
        </el-table>
        <pagination
          v-show="total > 0"
          v-model:page="queryForm.page"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getpolicyType"
        />
      </div>
    </el-main>
    <!-- <SelectStaff
        v-if="dialogOpen"
        :open="dialogOpen"
        :defaultCodes="editData.userIdList"
        @close="dialogOpen = false"
        @add="saveUser"
      ></SelectStaff> -->
    <SelectStaff
      v-if="dialogOpen2"
      :open="dialogOpen2"
      @close="dialogOpen2 = false"
      @add="saveUser2"
    ></SelectStaff>
    <SelectStrategyTree
      v-if="dialogOpen3"
      :open="dialogOpen3"
      :defaultCodes="editData.treeList"
      :flag="false"
      @close="dialogOpen3 = false"
      @submit="saveOrg"
    ></SelectStrategyTree>
    <selectUser
      v-if="dialogOpen"
      :open="dialogOpen"
      @close="dialogOpen = false"
      :code="editData?.profitSheetCode"
      :type="type"
      :selection="selection"
    >
    </selectUser>
    <SelectPolicyGroupAndProfitForm
      v-model:visible="SelectPolicyGroupAndProfitFormFlag"
      :policy-type-multi-select="false"
      :profit-form-multi-select="false"
      :select-types="selectProfitTags"
      :default-policy-type-codes="null"
      :default-profit-form-codes="null"
      :profitFormData="editData"
      @confirm="handleConfirm"
      @cancel="() => (SelectPolicyGroupAndProfitFormFlag = false)"
    />
    <copy
      v-if="dialogOpen4"
      :open="dialogOpen4"
      @close="dialogOpen4 = false"
      @save="saveCopy"
    >
    </copy>
  </el-container>
</template>

<script setup name="PermissionPolicyList">
import Category from '@/components/Category'
import ProfitAPI from '@/api/__generated__/Profit.ts'
import ProfitCategoryAPI from '@/api/__generated__/ProfitCategory.ts'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import to from 'await-to-js'
import { ElMessage, ElMessageBox } from 'element-plus'
import SelectStaff from '@qiyin/components/SelectStaff'
import { useHeight, useCol } from '@qiyin/hooks'
import selectpolicy from './components/selectpolicy.vue'
import { nextTick, provide } from 'vue'
import ListTable from '@/components/ListTable'
import selectUser from './components/selectUser/index.vue'
import SelectStrategyTree from '@/components/SelectStrategyTree'
import SelectPolicyGroupAndProfitForm from '@/components/SelectPolicyGroupAndProfitForm'
import copy from './components/copy.vue'
import { useRoute, useRouter } from 'vue-router'

const updateTabel = function (value) {
  queryForm.category = []
  getpolicyType({ page: 1 })
}

provide('updateTabel', updateTabel)
const config = ref([])
const isEdit = ref(true)
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const dialogOpen = ref(false)
const dialogOpen2 = ref(false)
const dialogOpen3 = ref(false)
const dialogOpen4 = ref(false)
const type = ref(false)
const editData = ref({})
const SelectPolicyGroupAndProfitFormFlag = ref(false)
const dialogEidtOpen = ref(false)
const userType = ref(false)
const selection = ref([])
const selectProfitTags = ref([])
const categoryComp = ref(null)
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: ''
})

const router = useRouter()
const route = useRoute()

function handleSelect(select) {
  selection.value = select
}

async function handleConfirm(val) {}

async function handleNodeClick(node) {
  queryForm.category = node
  loading.value = true
  await getpolicyType()
  loading.value = false
}

async function getpolicyType(pagination) {
  queryForm.page = pagination?.page || queryForm.page

  const queryFormCategory = (() => {
    if (Array.isArray(queryForm.category) && queryForm.category.length > 0) {
      return queryForm.category
    }

    const routeCategory = route?.query?.category
    if (Array.isArray(routeCategory) && routeCategory.length > 0) {
      return routeCategory
    }

    if (typeof routeCategory === 'string') {
      return routeCategory.split(',')
    }
    return null
  })()

  const body = {
    ...queryForm,
    category: queryFormCategory
  }
  const res = await ProfitAPI.getSheetPage(body)

  await nextTick(() => {
    if (queryFormCategory?.length) {
      categoryComp.value.categoryRef.setCurrentKey(queryFormCategory.join(','))
    }

    // console.log('tableData.value')
  })
  tableData.value = res.data.records
  total.value = res.data.total
}

// async function getAttrValue() {
//   const { data: configRes } = await GlobalAPI.getConfig(1)
//   config.value = configRes
// }

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的利润表吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await ProfitAPI.delSheet(
      selection.value.map((i) => i.profitSheetCode)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getpolicyType()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

function deleteCraftHandler({ profitSheetCode }) {
  ElMessageBox({
    title: '删除利润表',
    message: '确认要删除该利润表吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await ProfitAPI.delSheet([profitSheetCode])
        instance.confirmButtonLoading = false
        ElMessage.success('删除成功')
        getpolicyType()
        done()
      } else {
        done()
      }
    }
  })
}

function edit(row) {
  router.push({
    path: 'editProfit',
    query: {
      code: row.profitSheetCode,
      category: queryForm.category
    }
  })
}

const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:profit:edit'],
          label: '编辑',
          function({ row }) {
            edit(row)
          }
        },
        {
          permission: ['quotation:profit:append'],
          label: '复制',
          function({ row }) {
            dialogOpen4.value = true
            editData.value = row
          }
        },
        // {
        //   permission: ['quotation:profit:boundUser'],
        //   label: '绑定用户',
        //   function({ row }) {
        //     dialogOpen.value = true
        //     editData.value = row
        //   }
        // },
        {
          permission: ['quotation:profit:boundUser'],
          label: '关联策略组',
          function({ row }) {
            SelectPolicyGroupAndProfitFormFlag.value = true
            editData.value = row
          }
        },
        // {
        //   permission: ['quotation:profit:boundUser'],
        //   label: '绑定策略树',
        //   function({ row }) {
        //     editData.value = row
        //     let arr = []
        //     Object.keys(row.relTreeMap).map((item) => {
        //       let obj = {
        //         strategyTreeCode: item,
        //         strategyTreeName: row.relTreeMap[item]
        //       }
        //       arr.push(obj)
        //     })
        //     editData.value.treeList = arr
        //     dialogOpen3.value = true
        //   }
        // },
        {
          type: 'danger',
          permission: ['quotation:profit:delete'],
          label: '删除',
          function({ row }) {
            deleteCraftHandler(row)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationMaterials'
  }
)
const details = (row) => {
  router.push({
    path: 'detailProfit',
    query: {
      code: row.profitSheetCode
    }
  })
}

const freshCache = async () => {
  const selectedRows = tableRef.value.getSelectionRows() || []

  loading.value = true
  const body = selectedRows.map((item) => item.profitSheetCode)
  const [err, res] = await to(RefreshCacheAPI.profitSynRegister(body))
  if (!err) {
    ElMessage.success('更新缓存成功')
    tableRef.value.clearSelection()
  }
  loading.value = false
}
// const saveUser = async (arr) => {
//   dialogOpen.value = false
//   const body = {
//     profitFormCode: editData.value.profitFormCode,
//     userIds: arr.map((i) => i.userId)
//   }
//   const res = await ProfitAPI.userRel(body)
//   if (res.code === 200) {
//     ElMessage.success('绑定用户成功')
//     getpolicyType()
//   }
// }
const saveUser2 = async (arr) => {
  dialogOpen2.value = false
  const arr2 = arr.map((i) => i.userId)
  const array = arr2
  const body = {
    profitFormCode: selection.value.map((i) => i.profitSheetCode),
    userIds: array
  }
  if (userType.value) {
    const res = await ProfitAPI.userRel(body)
    if (res.code === 200) {
      ElMessage.success('绑定用户成功')
      getpolicyType()
      tableRef.value.clearSelection()
    }
  } else {
    const res = await ProfitAPI.userUnbind(body)
    if (res.code === 200) {
      ElMessage.success('解绑用户成功')
      getpolicyType()
      tableRef.value.clearSelection()
    }
  }
}
const saveOrg = async ({ selection }) => {
  dialogOpen3.value = false
  const body = {
    treeCodeList: selection.map((i) => i.strategyTreeCode),
    profitFormCode: editData.value.profitSheetCode
  }
  const res = await ProfitAPI.treeRel(body)
  if (res.code == 200) {
    ElMessage.success('绑定策略树成功')
    getpolicyType()
  }
}
const batchUser = (flag) => {
  userType.value = flag
  dialogOpen2.value = true
}
const saveCopy = async (val) => {
  const res = await ProfitAPI.copyProfitSheet({
    profitSheetCode: 'PO-' + val.profitFormCode,
    profitSheetName: val.profitFormName,
    sourceProfitSheetCode: editData.value.profitSheetCode
  })
  if (res.code == 200) {
    ElMessage.success('复制成功')
    dialogOpen4.value = false
    getpolicyType()
  }
}
getpolicyType()
// getAttrValue()
</script>
<style scoped>
.table-controls .el-form-item {
  margin-right: 10px;
}
.tree-wrapper {
  margin-top: 12px;
  max-height: 570px;
  /* height: 70%; */
  overflow: auto;
}
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}
.table-op span {
  font-size: 12px;
  margin-right: 6px;
  cursor: pointer;
  user-select: none;
}
.node-icon-wrapper > * {
  margin-left: 4px;
}
.node-icon-wrapper > *:hover {
  color: var(--el-color-primary);
}
</style>
<style>
.attribute-wrapper .el-tree-node__label {
  width: 100%;
}
.attribute-wrapper .el-tree-node__content {
  margin-top: 4px;
}
</style>
