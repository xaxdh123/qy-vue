<template>
  <div v-compute>
    <div class="text-3xl">商品可见列表</div>
  </div>
  <div class="app-container">
    <div>
      <div v-compute>
        <el-form
          class="flex justify-between flex-wrap"
          v-show="showSearch"
          ref="queryRef"
          :model="queryParams"
          :inline="true"
          label-width="68px"
        >
          <div>
            <el-form-item prop="visibleName">
              <el-input
                v-model="queryParams.visibleName"
                placeholder="可见名称"
                clearable
                style="width: 240px"
                @keydown.enter.prevent="handleQuery({ page: 1 })"
              >
              </el-input>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleQuery">
                搜索
              </el-button>
            </el-form-item>
          </div>
          <div>
            <el-form-item>
              <el-button
                type="primary"
                v-hasPermi="['foundation:manage:append']"
                @click="router.push({ name: 'ManageVisible' })"
              >
                新增
              </el-button>
              <el-button
                type="danger"
                :disabled="selection.length === 0"
                v-hasPermi="['foundation:manage:delete']"
                @click="handleDeleteList"
              >
                批量删除
              </el-button>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <wrapper>
        <el-table
          v-loading="loading"
          :data="userList"
          row-key="visibleName"
          @selection-change="handleSelectionChange"
          border
          height="100%"
        >
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column
            key="visibleId"
            label="id"
            align="center"
            prop="visibleId"
          >
            <template #default="{ row }">
              <router-link
                class="text-blue-600 underline"
                v-hasPermi="['foundation:manage:detail']"
                :to="{
                  name: 'ManageDetail',
                  query: {
                    visibleId: row?.visibleId
                  }
                }"
                >{{ row?.visibleId }}
              </router-link>
            </template>
          </el-table-column>
          <el-table-column
            key="visibleName"
            label="可见名称"
            align="center"
            prop="visibleName"
          />

          <el-table-column
            key="wareNameList"
            label="商品列表"
            align="center"
            prop="wareNameList"
            width="480px"
            showOverflowTooltip
          />
          <el-table-column
            key="visibleDesc"
            label="备注"
            align="center"
            prop="visibleDesc"
          />
          <el-table-column key="isDefault" label="默认" align="center">
            <template #default="scope">
              {{ scope.row.isDefault === 0 ? '否' : '是' }}
            </template>
          </el-table-column>
          <el-table-column key="curStatus" label="状态" align="center">
            <template #default="scope">
              {{ scope.row.curStatus === 0 ? '启用' : '禁用' }}
            </template>
          </el-table-column>

          <el-table-column
            label="创建时间"
            align="center"
            prop="createTime"
            width="160"
          >
            <template #default="scope">
              <span>{{ parseTime(scope.row.createTime) }}</span>
            </template>
          </el-table-column>
          <cols />
        </el-table>
      </wrapper>

      <div v-compute class="flex justify-end">
        <Pagination
          v-show="total > 0"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          :total="total"
          @pagination="getList"
        />
      </div>
    </div>
  </div>
</template>

<script setup name="ManageList">
import { WareAPI } from '@api/index'
import { useHeight, useCol, useAfterSubmit } from '@qiyin/hooks'
import Pagination from '@qiyin/components/Pagination'
const router = useRouter()
const { proxy } = getCurrentInstance()
useAfterSubmit(getList)
const userList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)
const dialogOpen = ref(false)
const selection = ref([])
const data = reactive({
  form: {},
  queryParams: {
    page: 1,
    pageSize: 20,
    code: '',
    conditions: '',
    visibleName: ''
  }
})
const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})

const { queryParams } = toRefs(data)

/** 查询用户列表 */
function getList() {
  loading.value = true
  const body = {
    ...queryParams.value,
    conditions: queryParams.value.visibleName.trim()
  }
  WareAPI.getVisibleWaresPage(body).then((res) => {
    userList.value = res.data.records
    total.value = res.data.total
    loading.value = false
  })
}
/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}

/** 删除按钮操作 */
function handleDelete(row) {
  proxy.$modal
    .confirm('是否确认删除可见名称为"' + row.visibleName + '"的数据项？')
    .then(function () {
      return WareAPI.deleteVisibleWares([row.visibleId])
    })
    .then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
    .catch(() => {})
}
function handleDeleteList() {
  proxy.$modal
    .confirm(
      '是否确认删除可见名称为"' +
        selection.value.map((item) => item.visibleName).join(',') +
        '"的数据项？'
    )
    .then(function () {
      return WareAPI.deleteVisibleWares(
        selection.value.map((item) => item.visibleId)
      )
    })
    .then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
    .catch(() => {})
}

const handleSelectionChange = (val) => {
  selection.value = val
}
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['foundation:manage:edit'],
          label: '编辑',
          function({ row }) {
            router.push({
              name: 'ManageEdit',
              query: {
                visibleId: row.visibleId
              }
            })
          }
        },

        {
          type: 'danger',
          permission: ['foundation:manage:delete'],
          label: '删除',
          function({ row }) {
            console.log(row, 666)
            handleDelete(row)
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
// onMounted(() => {
//   getList()
// })
getList()
</script>
