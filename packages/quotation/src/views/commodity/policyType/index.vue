<template>
  <el-container class="attribute-wrapper">
    <!-- <el-aside class="override-aside">
      <Category
        :get-api="RoleStrategyAPI.getCategory"
        :delete-api="RoleStrategyAPI.deleteCraftCategory"
        :create-api="RoleStrategyAPI.saveCraftCategory"
        :update-api="RoleStrategyAPI.updateCategory"
        :search-api="RoleStrategyAPI.getChildCategory"
        code="cateCraftCode"
        prefix="CC"
        @change="handleCategoryChange"
      />
    </el-aside> -->
    <el-main>
      <div>
        <div class="text-3xl">策略类型</div>
      </div>
      <div class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              clearable
              placeholder="权限名称"
              @keydown.enter.prevent="getpolicyType({ page: 1 })"
              @clear="getpolicyType({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getpolicyType({ page: 1 })"> 查询 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              v-hasPermi="['quotation:policyType:append']"
              type="primary"
              @click="
                () => {
                  editData = null
                  dialogOpen = true
                }
              "
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['quotation:policyType:batchDelete']"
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
          height="660px"
          row-key="strategyTypeCode"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column type="selection" reserve-selection width="35" />
          <el-table-column
            prop="strategyTypeCode"
            label="编码"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column
            prop="strategyTypeName"
            label="策略类型"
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
        <associated-role
          v-if="dialogOpen"
          :open="dialogOpen"
          :editData="editData"
          @close="
            () => {
              dialogOpen = false
              getpolicyType()
            }
          "
        ></associated-role>
      </div>
    </el-main>
  </el-container>
  <selectUser
    v-if="dialogOpen2"
    :open="dialogOpen2"
    @close="dialogOpen2 = false"
    :code="editData?.strategyTypeCode"
    :type="type"
    :selection="selection"
  >
  </selectUser>
</template>

<script setup name="PolicyType">
import { RoleStrategyAPI, GlobalAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import selectUser from './selectUser'

import Category from '@/components/Category'
import associatedRole from './associatedRole'
import { useRouter } from 'vue-router'
import { provide } from 'vue'
import { useHeight, useCol } from '@qiyin/hooks'
const updateTabel = function (value) {
  queryForm.category = []
  getpolicyType({ page: 1 })
}

provide('updateTabel', updateTabel)
const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const dialogOpen = ref(false)

const editData = ref({})

const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: ''
})

const dialogOpen2 = ref(false)

const router = useRouter()

function handleSelect(select) {
  selection.value = select
}

function handleAppendCraft() {
  router.push({
    name: 'AppendCraft',
    query: { craftCateCode: queryForm.category[0] }
  })
}

async function getpolicyType(pagination) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm
  }
  const res = await RoleStrategyAPI.getStrategyPage(body)
  tableData.value = res.data.records
  total.value = res.data.total
  return res
}

async function handleCategoryChange(node) {
  queryForm.category = node
  loading.value = true
  await getpolicyType()
  loading.value = false
}

// async function getAttrValue() {
//   const { data: configRes } = await GlobalAPI.getConfig(1)
//   config.value = configRes
// }

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的策略类型吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await RoleStrategyAPI.delStrategy(
      selection.value.map((i) => i.strategyTypeCode)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getpolicyType()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

function deleteCraftHandler({ strategyTypeCode }) {
  ElMessageBox({
    title: '删除策略类型',
    message: '确认要删除该策略类型吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await RoleStrategyAPI.delStrategy([strategyTypeCode])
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
  editData.value = JSON.parse(JSON.stringify(row))
  dialogOpen.value = true
}
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:policyType:edit'],
          label: '编辑',
          function({ row }) {
            edit(row)
          }
        },
        {
          permission: ['quotation:profit:boundUser'],
          label: '绑定用户',
          function({ row }) {
            dialogOpen2.value = true
            editData.value = row
          }
        },
        {
          type: 'danger',
          permission: ['quotation:policyType:delete'],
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
getpolicyType()
// getAttrValue()
</script>
<style scoped>
:deep(.el-main) {
  padding: 0;
}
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
