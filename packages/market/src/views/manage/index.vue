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
                @click="router.push({ name: 'ManageVisible' })"
              >
                新增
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
          >
            <template #default="{ row }">
              <router-link
                class="text-blue-600 underline"
                :to="{
                  name: 'ManageDetail',
                  query: {
                    visibleId: row?.visibleId
                  }
                }"
                >{{ row?.visibleName }}
              </router-link>
            </template>
          </el-table-column>
          <el-table-column
            key="createUserName"
            label="创建人"
            align="center"
            prop="createUserName"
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
          <el-table-column key="curStatus" label="状态" align="center">
            <template #default="scope">
              {{ scope.row.curStatus === 0 ? '启用' : '禁用' }}
            </template>
          </el-table-column>
          <el-table-column key="isDefault" label="当前使用" align="center">
            <template #default="{ row }">
              <div :class="row.isDefault === 1 ? '' : 'text-red-500'">
                {{ row.isDefault === 1 ? '是' : '否' }}
              </div>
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
          <el-table-column
            label="操作"
            align="center"
            width="150"
            class-name="small-padding fixed-width"
          >
            <template #default="{ row }">
              <el-button
                v-hasPermi="['market:user:edit']"
                link
                size="small"
                type="primary"
                @click="
                  router.push({
                    name: 'ManageDetail',
                    query: {
                      visibleId: row.visibleId
                    }
                  })
                "
                >详情</el-button
              >
              <el-button
                v-hasPermi="['market:user:edit']"
                link
                size="small"
                type="primary"
                @click="
                  router.push({
                    name: 'ManageEdit',
                    query: {
                      visibleId: row.visibleId
                    }
                  })
                "
                >编辑</el-button
              >
              <el-button
                v-hasPermi="['market:user:remove']"
                link
                size="small"
                type="danger"
                @click="handleDelete(row)"
                >删除</el-button
              >
            </template>
          </el-table-column>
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

<script setup name="Manage">
import { AdminAPI } from '@api/index'
import { useHeight } from '@qiyin/hooks'
import Pagination from '@qiyin/components/Pagination'
const router = useRouter()
const { proxy } = getCurrentInstance()

const userList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)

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

const isFetching = ref(false)
/** 查询用户列表 */
async function getList() {
  if (isFetching.value) return
  isFetching.value = true
  loading.value = true
  try {
    const body = {
      ...queryParams.value,
      conditions: queryParams.value.visibleName.trim()
    }
    const res = await AdminAPI.getUserVisibleWares(body)
    userList.value = res.data.records
    total.value = res.data.total
  } finally {
    loading.value = false
    isFetching.value = false
  }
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
      return AdminAPI.updateUserVisibleWares({
        visibleId: row.visibleId,
        isDel: -1
      })
    })
    .then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
    .catch(() => {})
}

onMounted(() => {
  getList()
})

onActivated(() => {
  getList()
})
</script>
