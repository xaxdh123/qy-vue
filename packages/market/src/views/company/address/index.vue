<template>
  <div class="app-container flex !p-0 flex-col">
    <div v-compute>
      <div class="text-3xl">地址列表</div>
    </div>
    <el-main class="p-1 pl-5">
      <el-row justify="end" class="mb-5">
        <el-button class="ml-4" icon="Plus" type="primary" @click="handleAdd">
          新增
        </el-button>
        <el-button
          type="danger"
          :disabled="!selection.length"
          @click="deleteList"
        >
          批量删除
        </el-button>
      </el-row>
      <!-- <el-form
        v-show="showSearch"
        ref="queryRef"
        :model="queryForm"
        :inline="true"
        label-width="68px"
      > -->
      <!-- <el-form-item style="width: 258px">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            placeholder="请选择时间"
            class="mr-5"
            clearable
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD"
            @change="handleQuery({ page: 1 })"
          />
        </el-form-item> -->
      <!-- <el-form-item prop="userName">
          <el-input
            v-model="queryForm.conditions"
            placeholder="请输入关键词搜索"
            clearable
            style="width: 150px"
            @keyup.enter="handleQuery"
            @clear="handleQuery({ page: 1 })"
          />
        </el-form-item> -->
      <!-- <el-form-item prop="userPhone">
          <el-input
            v-model="queryForm.content"
            placeholder="请输入新闻内容"
            clearable
            style="width: 150px"
            @keyup.enter="handleQuery"
            @clear="handleQuery({ page: 1 })"
          />
        </el-form-item> -->
      <!-- <el-form-item prop="curStatus">
          <el-select
            v-model="queryParams.curStatus"
            placeholder="用户状态"
            clearable
            style="width: 240px"
            @change="handleQuery"
          >
            <el-option
              v-for="dict in sysNormalDisable"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item> -->
      <!-- <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">
            搜索
          </el-button>
          <el-button icon="Refresh" @click="resetQuery"> 重置 </el-button>
        </el-form-item> -->
      <!-- <el-form-item>
          <el-button class="ml-4" icon="Plus" type="primary">
            <router-link
              v-hasPermi="['market:img:detail']"
              :to="{
                name: ROUTE_NAME_ENUM.NEWS_APPEND_ROUTE
              }"
              >新增</router-link
            >
          </el-button>
          <el-button
            v-hasPermi="['market:img:batchDelete']"
            type="danger"
            :disabled="!selection.length"
            @click="deleteList"
          >
            批量删除
          </el-button>
        </el-form-item> -->
      <!-- </el-form> -->

      <el-table
        border
        height="700px"
        v-loading="loading"
        :data="dataList"
        ref="tableRef"
        row-key="companyNewsId"
        @selection-change="handleSelect"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column
          key="id"
          label="编号"
          align="center"
          prop="id"
          width="100"
        />
        <el-table-column
          key="companyTitle"
          label="公司标题"
          align="center"
          prop="companyTitle"
        />
        <el-table-column
          key="companyIcon"
          label="公司Logo"
          align="center"
          prop="companyIcon"
        >
          <template #default="scope">
            <el-image class="w-14 h-14" :src="scope.row.companyIcon">
            </el-image>
          </template>
        </el-table-column>
        <el-table-column
          key="companyAddr"
          label="地址"
          align="center"
          prop="companyAddr"
        />
        <el-table-column
          key="companyPhone"
          label="联系电话"
          align="center"
          prop="companyPhone"
        />
        <!-- <el-table-column
          key="detailContent"
          label="详情"
          align="center"
          prop="detailContent"
          width="280"
          :show-overflow-tooltip="true"
        >
          <template #default="{ row }">
            {{ row?.detailContent }}
          </template>
        </el-table-column> -->
        <!-- <el-table-column
          width="100"
          key="curStatus"
          label="状态"
          align="center"
        >
          <template #default="scope">
            <el-switch
              v-model="scope.row.curStatus"
              :active-value="0"
              :inactive-value="-1"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column> -->
        <!-- <el-table-column
          label="创建时间"
          align="center"
          prop="createTime"
          width="160"
        >
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
          </template>
        </el-table-column> -->
        <el-table-column
          label="操作"
          align="center"
          width="150"
          show-overflow-tooltip
          class-name="small-padding fixed-width"
        >
          <template #default="{ row }">
            <div class="table-op">
              <!-- <router-link
                v-hasPermi="['market:img:detail']"
                :to="{
                  name: ROUTE_NAME_ENUM.ADDRESS_DETAIL_ROUTE,
                  query: { newId: row.id }
                }"
              >
                <span class="text-primary">详情</span>
              </router-link> -->
              <router-link
                :to="{
                  name: ROUTE_NAME_ENUM.ADDRESS_EDIT_ROUTE,
                  query: { address: JSON.stringify(row) }
                }"
              >
                <span class="text-primary">编辑</span>
              </router-link>
              <span class="text-red-500" @click="handleDelete(row)">删除</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <!-- <div class="flex justify-end">
        <pagination
          v-show="total > 0"
          v-model:page="queryForm.pageNum"
          v-model:limit="queryForm.pageSize"
          :total="total"
          @pagination="getList"
        />
      </div> -->
    </el-main>
  </div>
</template>

<script setup name="Address">
import { getToken } from '@/utils/auth'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import { AdminAPI, CategoryAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTime } from '@/utils'
import { Search } from '@element-plus/icons-vue'
import { onMounted } from 'vue'
import Category from '@/components/Category'
import { useRouter } from 'vue-router'
const router = useRouter()

const queryForm = ref({
  page: 0,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: '',
  required: '',
  startTime: '',
  endTime: ''
})

const { proxy } = getCurrentInstance()
const updateTabel = function (value) {
  getList()
}
provide('updateTabel', updateTabel)

const sysNormalDisable = ref([
  { value: 0, label: '启用' },
  { value: -1, label: '禁用' }
])

const dataList = ref([])
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref('')
const dateRange = ref([])
const selection = ref([])
const tableRef = ref(null)

const data = reactive({
  form: {},
  queryParams: {
    page: 1,
    pageSize: 20,
    code: '',
    conditions: '',
    distributorCode: '',
    category: [],
    type: '',
    required: '',
    userName: '',
    userPhone: ''
  },
  rules: {
    userName: [
      { required: true, message: '用户名称不能为空', trigger: 'blur' },
      {
        min: 2,
        max: 20,
        message: '用户名称长度必须介于 2 和 20 之间',
        trigger: 'blur'
      }
    ],
    userPassword: [
      { required: true, message: '用户密码不能为空', trigger: 'blur' },
      {
        min: 5,
        max: 20,
        message: '用户密码长度必须介于 5 和 20 之间',
        trigger: 'blur'
      }
    ],
    userEmail: [
      {
        type: 'email',
        message: '请输入正确的邮箱地址',
        trigger: ['blur', 'change']
      }
    ],
    userPhone: [
      {
        pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
        message: '请输入正确的手机号码',
        trigger: 'blur'
      }
    ]
  }
})

/** 查询用户列表 */
function getList() {
  loading.value = true
  AdminAPI.getAddrList().then((res) => {
    dataList.value = res.data
    // total.value = res.data.total
    loading.value = false
  })
}

function handleNodeClick(node) {
  queryForm.value.category = node

  console.log(queryForm.value)
  getList()
}

/** 搜索按钮操作 */
function handleQuery() {
  queryForm.value.pageNum = 1
  if (dateRange.value && dateRange.value.length) {
    queryForm.value.startTime = dateRange.value[0]
    queryForm.value.endTime = dateRange.value[1]
  }
  getList()
}
/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = []
  proxy.resetForm('queryRef')
  handleQuery()
}
/** 删除按钮操作 */
function handleDelete(row) {
  proxy.$modal
    .confirm('是否确认删除地址编号为"' + row.id + '"的数据项？')
    .then(function () {
      return AdminAPI.delAddr([row.id])
    })
    .then(() => {
      getList()
      proxy.$modal.msgSuccess('删除成功')
    })
    .catch(() => {})
}

async function deleteList() {
  ElMessageBox.confirm('确定批量删除选中的图片吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const res = await AdminAPI.delAddr(selection.value.map((i) => i.id))
    ElMessage.success('批量删除成功')
    queryForm.page = 1
    getList()
    tableRef.value.clearSelection()
    loading.value = false
  })
}
function handleAdd() {
  router.push({ name: ROUTE_NAME_ENUM.ADDRESS_APPEND_ROUTE })
}
// /** 用户状态修改  */
// const handleStatusChange = (row) => {
//   // const text = row.curStatus === 0 ? '启用' : '停用'
//   // proxy.$modal
//   //   .confirm('确认要"' + text + '""' + row.userName + '"用户吗?')
//   //   .then(function () {
//   //     return AdminAPI.updateUserInfo({
//   //       userId: row.userId,
//   //       curStatus: row.curStatus
//   //     })
//   //   })
//   //   .then(() => {
//   //     proxy.$modal.msgSuccess(text + '成功')
//   //   })
//   //   .catch(function () {
//   //     row.curStatus = row.curStatus === '0' ? '-1' : '0'
//   //   })
// }
function handleSelect(select) {
  selection.value = select
}

onMounted(() => {
  getList()
  // getType()
})
</script>
