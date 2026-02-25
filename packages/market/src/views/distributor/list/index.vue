<template>
  <el-container class="attribute-wrapper">
    <el-main>
      <div>
        <div class="text-3xl">分销商列表</div>
      </div>
      <div class="table-controls mt-2">
        <el-form inline>
          <el-form-item>
            <el-input
              v-model="queryForm.conditions"
              clearable
              placeholder="请输入名称或编码"
              @keydown.enter.prevent="getpolicyType({ page: 1 })"
              @clear="getpolicyType({ page: 1 })"
            />
          </el-form-item>
          <el-form-item>
            <el-button @click="getpolicyType({ page: 1 })"> 查询 </el-button>
          </el-form-item>
          <el-form-item style="float: right">
            <el-button
              v-hasPermi="['market:distributor:append']"
              type="primary"
              @click="
                () => {
                  router.push({ path: 'appendDistributor' })
                }
              "
            >
              新增
            </el-button>
            <el-button
              v-hasPermi="['market:distributor:delete']"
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
      <wrapper>
        <el-table
          ref="tableRef"
          v-loading="loading"
          :data="tableData"
          height="100%"
          row-key="userId"
          border
          style="width: 100%"
          @selection-change="handleSelect"
        >
          <el-table-column type="selection" reserve-selection width="35" />

          <el-table-column
            prop="distributorCode"
            label="编码"
            show-overflow-tooltip
            align="center"
            ><template #default="{ row }">
              <span
                class="text-blue-600 underline cursor-pointer"
                v-hasPermi="['market:distributor:detail']"
                @click="details(row)"
              >
                {{ row.distributorCode }}
              </span>
            </template></el-table-column
          >
          <el-table-column
            prop="distributorName"
            label="名称"
            show-overflow-tooltip
            align="center"
          />
          <el-table-column label="是否启用" show-overflow-tooltip align="center"
            ><template #default="{ row }">
              <div>{{ row.curStatus === 0 ? '启用' : '禁用' }}</div>
            </template></el-table-column
          >
          <cols />
        </el-table>
      </wrapper>
      <pagination
        v-compute
        v-show="total > 0"
        v-model:page="queryForm.page"
        v-model:limit="queryForm.pageSize"
        :total="total"
        @pagination="getpolicyType"
      />
    </el-main>

    <SelectStaff
      v-if="dialogOpen"
      :open="dialogOpen"
      :defaultCodes="userList"
      @close="dialogOpen = false"
      @add="saveUser"
    ></SelectStaff>
  </el-container>
</template>

<script setup name="PolicyType">
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { provide } from 'vue'
import { useHeight, useCol } from '@qiyin/hooks'
import { AdminAPI } from '@api/index'
import { YYYYMMDD, YYYYMM, amountFormatter } from '@qiyin/utils'

import SelectStaff from '@qiyin/components/SelectStaff'
const updateTabel = function (value) {
  queryForm.category = []
  getpolicyType({ page: 1 })
}
const { wrapper, vCompute } = useHeight({
  defaultHeight: '260px'
})
provide('updateTabel', updateTabel)
const config = ref([])
const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)
const dialogOpen = ref(false)
const dialogOpen2 = ref(false)
const deptList = ref([])
const editData = ref({})
const title = ref('')
const selection = ref([])
const userList = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  conditions: ''
})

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
  const res = await AdminAPI.getDistributorPage(body)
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
  ElMessageBox.confirm('确定批量删除选中的用户吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await AdminAPI.delDistributor(
      selection.value.map((i) => i.distributorCode)
    )
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getpolicyType()
    tableRef.value.clearSelection()
    loading.value = false
  })
}

function deleteCraftHandler({ distributorCode }) {
  ElMessageBox({
    title: '删除用户',
    message: '确认要删除该用户吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const res = await AdminAPI.delDistributor([distributorCode])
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
    path: 'editDistributor',
    query: {
      code: row.distributorCode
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
          permission: ['market:distributor:edit'],
          label: '编辑',
          function({ row }) {
            edit(row)
          }
        },
        {
          permission: ['market:distributor:edit'],
          label: '关联用户',
          async function({ row }) {
            const res = await AdminAPI.getDistributorRelList({
              code: row.distributorCode
            })
            editData.value = row
            userList.value = Object.keys(res.data)

            dialogOpen.value = true
          }
        },

        {
          type: 'danger',
          permission: ['market:distributor:delete'],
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
const saveUser = async (val) => {
  const body = {
    ...editData.value,
    userIdList: val.map((i) => i.userId)
  }
  const res = await AdminAPI.updateDistributorRel(body)
  if (res.code === 200) {
    ElMessage.success('关联成功')
  }
  dialogOpen.value = false
}

const init = () => {
  getpolicyType()
}
init()
const details = (row) => {
  router.push({
    path: 'detailDistributor',
    query: {
      code: row.distributorCode
    }
  })
}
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
